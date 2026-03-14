import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

const REVIEW_DATA_PATH = process.env.REVIEW_DATA_PATH || '/Users/mitsugutakahashi/ホテル口コミ/データ/分析結果JSON'

interface PortfolioHotel {
  key: string
  name: string
  avg: number
  total: number
  high_rate: number
  priority: string
}

async function main() {
  console.log('Seeding database...')

  // 1. Load portfolio analysis for hotel data
  const portfolioPath = path.join(REVIEW_DATA_PATH, 'primechange_portfolio_analysis.json')
  const portfolio = JSON.parse(fs.readFileSync(portfolioPath, 'utf-8'))
  const hotelsRanked: PortfolioHotel[] = portfolio.portfolio_overview?.hotels_ranked || []

  // Load revenue data
  const revenuePath = path.join(REVIEW_DATA_PATH, 'hotel_revenue_data.json')
  let revenueData: Record<string, any> = {}
  try {
    revenueData = JSON.parse(fs.readFileSync(revenuePath, 'utf-8'))
  } catch { /* ignore */ }

  // Key mapping for mismatches between quality and revenue data
  const keyMap: Record<string, string> = {
    keisei_kinshicho: 'keisei_richmond',
    comfort_yokohama_kannai: 'comfort_yokohama',
  }

  // 2. Create hotels
  console.log(`Creating ${hotelsRanked.length} hotels...`)
  const hotelMap: Record<string, string> = {}

  for (const h of hotelsRanked) {
    const tier = h.avg >= 8.8 ? '優秀' : h.avg >= 8.4 ? '良好' : h.avg >= 8.0 ? '概ね良好' : '要改善'
    const revKey = keyMap[h.key] || h.key
    const rev = revenueData[revKey] || revenueData[h.key]
    const phase = rev?.phase || 'P1'
    const roomCount = rev?.rooms || 0

    const hotel = await prisma.hotel.upsert({
      where: { key: h.key },
      update: { name: h.name, tier, phase, roomCount },
      create: { key: h.key, name: h.name, tier, phase, roomCount },
    })
    hotelMap[h.key] = hotel.id

    // Create hotel metrics
    await prisma.hotelMetrics.upsert({
      where: { hotelId_month: { hotelId: hotel.id, month: '2026-03' } },
      update: {
        reviewScore: h.avg,
        reviewCount: h.total,
        occupancyRate: rev?.occupancy_rate || 0,
        revenue: rev?.actual_revenue || 0,
        cleaningIssueRate: 0,
      },
      create: {
        hotelId: hotel.id,
        month: '2026-03',
        reviewScore: h.avg,
        reviewCount: h.total,
        occupancyRate: rev?.occupancy_rate || 0,
        revenue: rev?.actual_revenue || 0,
        cleaningIssueRate: 0,
      },
    })
  }

  // 3. Create test users (admin + one staff per hotel + executive)
  const defaultPassword = await hash('password123', 10)
  const hotelKeys = Object.keys(hotelMap)

  // Executive user
  const firstHotelId = hotelMap[hotelKeys[0]]
  await prisma.staff.upsert({
    where: { email: 'admin@primechange.co.jp' },
    update: {},
    create: {
      hotelId: firstHotelId,
      name: '管理者',
      email: 'admin@primechange.co.jp',
      passwordHash: defaultPassword,
      position: 'SUPERVISOR',
      role: 'EXECUTIVE',
    },
  })
  console.log('  Created executive: admin@primechange.co.jp')

  // Manager and staff for each hotel
  for (const key of hotelKeys) {
    const hotelId = hotelMap[key]

    // Manager
    await prisma.staff.upsert({
      where: { email: `manager.${key}@primechange.co.jp` },
      update: {},
      create: {
        hotelId,
        name: `${key} マネージャー`,
        email: `manager.${key}@primechange.co.jp`,
        passwordHash: defaultPassword,
        position: 'MANAGER',
        role: 'MANAGER',
      },
    })

    // Sample staff (3 per hotel)
    for (let i = 1; i <= 3; i++) {
      await prisma.staff.upsert({
        where: { email: `staff${i}.${key}@primechange.co.jp` },
        update: {},
        create: {
          hotelId,
          name: `${key} スタッフ${i}`,
          email: `staff${i}.${key}@primechange.co.jp`,
          passwordHash: defaultPassword,
          position: i <= 2 ? 'MAID' : 'CHECKER',
          role: 'STAFF',
        },
      })
    }
  }

  const staffCount = await prisma.staff.count()
  console.log(`  Created ${staffCount} staff members`)

  // 4. Create sample survey
  const executive = await prisma.staff.findUnique({ where: { email: 'admin@primechange.co.jp' } })
  if (executive) {
    const survey = await prisma.survey.create({
      data: {
        title: '2026年3月度 ES調査',
        description: '月次の従業員エンゲージメント調査です。Gallup Q12フレームワークに基づき、組織の健全性を多角的に測定します。',
        targetMonth: '2026-03',
        status: 'ACTIVE',
        createdById: executive.id,
        questions: {
          create: [
            { questionText: '自分の仕事で何を期待されているか、明確に理解している', category: 'エンゲージメント', questionType: 'RATING_5', sortOrder: 0 },
            { questionText: '毎日、自分の強みを活かして仕事ができている', category: 'エンゲージメント', questionType: 'RATING_5', sortOrder: 1 },
            { questionText: '自分の仕事が会社やお客様に貢献していると実感できる', category: 'エンゲージメント', questionType: 'RATING_5', sortOrder: 2 },
            { questionText: '上司や管理者は、自分の良い仕事を認めてくれる', category: 'マネジメント', questionType: 'RATING_5', sortOrder: 3 },
            { questionText: '職場に、自分の成長を応援してくれる人がいる', category: 'マネジメント', questionType: 'RATING_5', sortOrder: 4 },
            { questionText: '自分の意見や提案が、尊重されていると感じる', category: 'マネジメント', questionType: 'RATING_5', sortOrder: 5 },
            { questionText: 'この1年間で、仕事を通じて成長する機会があった', category: '成長・キャリア', questionType: 'RATING_5', sortOrder: 6 },
            { questionText: '研修や学びの機会は十分に提供されている', category: '成長・キャリア', questionType: 'RATING_5', sortOrder: 7 },
            { questionText: '今後のキャリアパス（昇格・スキルアップ）が見えている', category: '成長・キャリア', questionType: 'RATING_5', sortOrder: 8 },
            { questionText: '業務に必要な備品・設備が十分に揃っている', category: '職場環境・安全', questionType: 'RATING_5', sortOrder: 9 },
            { questionText: '安全に配慮された職場環境で働けている', category: '職場環境・安全', questionType: 'RATING_5', sortOrder: 10 },
            { questionText: '1日の業務量（清掃室数）は適切だと感じる', category: '職場環境・安全', questionType: 'RATING_5', sortOrder: 11 },
            { questionText: '仕事の内容に対して、報酬は公正だと感じる', category: '報酬・処遇', questionType: 'RATING_5', sortOrder: 12 },
            { questionText: '休暇が取りやすく、ワークライフバランスが保てている', category: '報酬・処遇', questionType: 'RATING_5', sortOrder: 13 },
            { questionText: '会社の福利厚生や制度に満足している', category: '報酬・処遇', questionType: 'RATING_5', sortOrder: 14 },
            { questionText: 'この会社を、友人や知人に働く場所として薦めたいと思うか', category: 'エンゲージメント', questionType: 'RATING_5', sortOrder: 15 },
            { questionText: '職場をより良くするために、改善してほしいことや提案があれば自由にお書きください', category: 'エンゲージメント', questionType: 'FREE_TEXT', sortOrder: 16 },
          ],
        },
      },
    })
    console.log(`  Created sample survey: ${survey.title}`)
  }

  console.log('\nSeed complete!')
  console.log('Login credentials:')
  console.log('  Executive: admin@primechange.co.jp / password123')
  console.log('  Manager:   manager.daiwa_osaki@primechange.co.jp / password123')
  console.log('  Staff:     staff1.daiwa_osaki@primechange.co.jp / password123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
