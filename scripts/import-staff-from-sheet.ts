import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'
import * as openpyxl from 'fs'
import { execSync } from 'child_process'

const prisma = new PrismaClient()

// ホテル略名 → hotel_key マッピング
const HOTEL_KEY_MAP: Record<string, string> = {
  '橋本': 'apa_sagamihara',
  '品川': 'hearton',
  '町田': '', // 口コミポータル対象外
  '目白': 'richmond_mejiro',
  '蒲田': 'apa_kamata',
  '府中': 'keyakigate',
  '新横浜': 'court_shinyokohama',
  '池袋': 'daiichi_ikebukuro',
  '六本木': 'comfort_roppongi',
  '東京ベイ': 'comfort_suites_tokyobay',
  '東神田': 'comfort_era_higashikanda',
  '浜松町': 'chisan',
  '関内': 'comfort_yokohama_kannai',
  'コメント関内': 'comment_yokohama',
  '錦糸町': 'keisei_kinshicho',
  '成田': 'comfort_narita',
  '大崎': 'daiwa_osaki',
  '川崎': 'kawasaki_nikko',
  '博多': 'comfort_hakata',
  '羽田': 'henn_na_haneda',
}

// 役職マッピング
const POSITION_MAP: Record<string, string> = {
  'CS': 'CHECKER',    // チーフスタッフ → チェッカー
  'ST': 'CHECKER',    // スタッフ（上位）
  'SS': 'MAID',       // セミスタッフ
  'AS': 'MAID',       // アシスタントスタッフ
  'JS': 'MAID',       // ジュニアスタッフ
}

// 役割マッピング
const ROLE_FROM_FUNCTION: Record<string, string> = {
  'マネージャー': 'MANAGER',
  '統括責任者': 'MANAGER',
  '責任者': 'STAFF',
}

interface StaffData {
  empNo: number
  shortName: string
  fullName: string
  status: string  // 在籍, 退職, 休職, ー, 入社前
  joinDate: string
  position: string  // CS, ST, SS, AS, JS
  functionRole: string  // マネージャー, 統括責任者, 責任者, ー
  hotelKey: string
}

async function main() {
  console.log('Importing staff from spreadsheet data...\n')

  // Parse the Python-extracted data
  const staffDataRaw = execSync(`python3 -c "
import openpyxl, json

wb = openpyxl.load_workbook('/tmp/staff_full.xlsx', data_only=True)

# 1. Get master data
ws_master = wb['👪 マスタ']
staff = {}
for row in ws_master.iter_rows(min_row=4, max_row=100, values_only=False):
    no = row[1].value
    if no and isinstance(no, (int, float)):
        no = int(no)
        staff[no] = {
            'empNo': no,
            'shortName': str(row[2].value or '').strip(),
            'fullName': str(row[4].value or '').strip().replace('\\n', ' '),
            'status': str(row[3].value or '').strip(),
            'joinDate': str(row[5].value or '')[:10],
            'position': '',
            'functionRole': '',
            'hotelKey': '',
        }

# 2. Get PR data for positions
ws_pr = wb['⭐ PR']
for row in ws_pr.iter_rows(min_row=5, max_row=90, values_only=False):
    no = row[1].value
    if no and isinstance(no, (int, float)):
        no = int(no)
        if no in staff:
            staff[no]['position'] = str(row[6].value or '').strip()
            staff[no]['functionRole'] = str(row[8].value or '').strip()

# 3. Get hotel assignments from 現場
ws_genba = wb['🏨 現場']
hotel_staff = {}
for row in ws_genba.iter_rows(min_row=8, max_row=29, values_only=False):
    hotel = str(row[1].value or '').strip()
    if not hotel:
        continue
    hotel_staff[hotel] = []
    # Manager
    mgr_no = row[7].value
    if mgr_no and isinstance(mgr_no, (int, float)):
        hotel_staff[hotel].append(int(mgr_no))
    # Staff in subsequent columns
    for i in range(9, min(35, len(row))):
        v = row[i].value
        if v and isinstance(v, (int, float)):
            hotel_staff[hotel].append(int(v))

# Map staff to hotels
hotel_key_map = {
    '橋本': 'apa_sagamihara', '品川': 'hearton', '目白': 'richmond_mejiro',
    '蒲田': 'apa_kamata', '府中': 'keyakigate', '新横浜': 'court_shinyokohama',
    '池袋': 'daiichi_ikebukuro', '六本木': 'comfort_roppongi',
    '東京ベイ': 'comfort_suites_tokyobay', '東神田': 'comfort_era_higashikanda',
    '浜松町': 'chisan', '関内': 'comfort_yokohama_kannai',
    'コメント関内': 'comment_yokohama', '錦糸町': 'keisei_kinshicho',
    '成田': 'comfort_narita', '大崎': 'daiwa_osaki', '川崎': 'kawasaki_nikko',
    '博多': 'comfort_hakata', '羽田': 'henn_na_haneda',
}

for hotel, members in hotel_staff.items():
    hk = hotel_key_map.get(hotel, '')
    if not hk:
        continue
    for emp_no in members:
        if emp_no in staff:
            staff[emp_no]['hotelKey'] = hk

wb.close()
print(json.dumps(list(staff.values()), ensure_ascii=False))
"`, { encoding: 'utf-8' })

  const staffList: StaffData[] = JSON.parse(staffDataRaw)
  console.log(`Parsed ${staffList.length} staff from spreadsheet`)

  // Filter: only 在籍 (active) staff with hotel assignment
  const activeStaff = staffList.filter(s => s.status === '在籍' || s.status === '休職')
  console.log(`Active staff: ${activeStaff.length}`)

  const defaultPassword = await hash('password123', 10)
  let created = 0
  let updated = 0
  let skipped = 0

  for (const s of activeStaff) {
    // Find hotel
    let hotelId: string | null = null
    if (s.hotelKey) {
      const hotel = await prisma.hotel.findUnique({ where: { key: s.hotelKey } })
      if (hotel) hotelId = hotel.id
    }

    if (!hotelId) {
      // Assign to first hotel as fallback
      const fallback = await prisma.hotel.findFirst()
      if (!fallback) { skipped++; continue }
      hotelId = fallback.id
    }

    // Determine position
    const position = POSITION_MAP[s.position] || 'MAID'

    // Determine role
    let role = 'STAFF'
    if (s.functionRole === 'マネージャー' || s.functionRole === '統括責任者') {
      role = 'MANAGER'
    }

    // Generate email from employee number
    const email = `emp${String(s.empNo).padStart(4, '0')}@primechange.co.jp`
    const name = s.fullName || s.shortName

    try {
      const existing = await prisma.staff.findUnique({ where: { email } })
      if (existing) {
        await prisma.staff.update({
          where: { email },
          data: {
            name,
            hotelId,
            position,
            role,
            employmentStatus: s.status === '休職' ? 'INACTIVE' : 'ACTIVE',
          },
        })
        updated++
      } else {
        await prisma.staff.create({
          data: {
            hotelId,
            name,
            email,
            passwordHash: defaultPassword,
            position,
            role,
            employmentStatus: s.status === '休職' ? 'INACTIVE' : 'ACTIVE',
            joinDate: s.joinDate ? new Date(s.joinDate) : new Date(),
          },
        })
        created++
      }
    } catch (e: any) {
      console.error(`  Error for ${name}: ${e.message}`)
      skipped++
    }
  }

  const totalStaff = await prisma.staff.count()
  console.log(`\nImport complete:`)
  console.log(`  Created: ${created}`)
  console.log(`  Updated: ${updated}`)
  console.log(`  Skipped: ${skipped}`)
  console.log(`  Total staff in DB: ${totalStaff}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
