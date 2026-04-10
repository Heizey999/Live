# 莱屋岛 Live 演出指南 - 项目规范

## 项目概览
全国 LiveHouse 演出信息查询平台，提供演出排期、场馆信息、艺人信息等。

## 技术栈
- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (基于 Radix UI)
- **Database**: Supabase (PostgreSQL)
- **Map**: 高德地图 API
- **Search**: coze-coding-dev-sdk
- **Validation**: Zod

## 构建和测试命令
```bash
pnpm dev      # 开发环境
pnpm build    # 生产构建
pnpm start    # 生产环境
pnpm lint     # 代码检查
```

## 项目结构
```
src/
├── app/                    # Next.js App Router 页面
│   ├── about/              # 关于页面
│   ├── admin/              # 管理后台
│   ├── artist/[id]/        # 艺人详情页
│   ├── api/                # API 路由
│   │   ├── shows/          # 演出相关 API
│   │   ├── venues/         # 场馆相关 API
│   │   ├── cities/         # 城市相关 API
│   │   ├── artists/        # 艺人相关 API
│   │   ├── banners/         # Banner 相关 API
│   │   ├── lotteries/       # 抽奖相关 API
│   │   ├── analytics/        # 统计相关 API
│   │   ├── sync-shows/      # 演出同步 API
│   │   └── search/          # 搜索 API
│   ├── search/              # 搜索页面
│   ├── show/[id]/           # 演出详情页
│   └── venues/              # 场馆列表页
├── components/              # React 组件
│   ├── ui/                 # shadcn/ui 组件
│   ├── Banner.tsx           # Banner 轮播
│   ├── ShowCard.tsx         # 演出卡片
│   ├── ShowFilter.tsx       # 演出筛选
│   └── ...
└── lib/                     # 工具库
    ├── cache.ts              # 内存缓存
    ├── query-optimizer.ts     # 查询优化
    ├── db-index-manager.ts    # 数据库索引管理
    ├── rate-limit.ts          # 速率限制
    ├── validation.ts          # 输入验证
    ├── security.ts            # 安全中间件
    ├── anti-crawler.ts        # 反爬虫防护
    └── api-middleware.ts      # API 中间件
```

## 核心功能

### 演出管理
- 演出列表：按城市、日期、类型筛选
- 演出详情：包含场馆信息、阵容介绍
- 演出同步：从票星球等平台自动抓取

### 场馆管理
- 场馆列表：按城市分组展示
- 场馆详情：位置地图、联系方式

### 抽奖功能
- 分享参与：分享页面后填写微信号
- 开奖结果：脱敏显示保护隐私
- 手动开奖：管理员可手动选择中奖者

### 统计功能
- 访问统计：按日期查看数据
- 热门演出：近30天访问最多的演出

## 安全特性

### 速率限制
- **内存存储**：基于 IP 的滑动窗口算法
- **分层限制**：
  - 公开读取接口：60次/分钟
  - 写入接口：10次/分钟
  - 管理接口：3次/分钟
  - 统计接口：30次/分钟

### 输入验证
- **XSS 防护**：自动清理 HTML 标签和脚本
- **SQL 注入检测**：模式匹配检测危险 SQL
- **Schema 验证**：使用 Zod 进行严格类型验证

### 安全响应头
- Content-Security-Policy (CSP)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection
- Referrer-Policy
- HSTS (HTTPS)

### 请求安全
- 请求体大小限制
- 恶意路径拦截（.env, .git, wp-admin 等）
- 可疑参数检测

### 反爬虫防护
- **User-Agent 检测**：屏蔽 50+ 种已知爬虫/机器人
- **IP 行为分析**：追踪访问模式，检测异常行为
- **蜜罐机制**：隐藏链接/表单字段诱捕爬虫
- **人类验证**：Cookie 令牌验证用户身份
- **频率限制**：基于 IP 的滑动窗口算法
- **访问令牌**：`_hv` Cookie 标记已验证用户

#### 反爬虫检测规则
- 空 User-Agent → 封禁
- 已知爬虫关键词 → 封禁（搜索引擎爬虫除外）
- 短时间内大量请求 → 加分可疑
- 多个 User-Agent → 加分可疑
- 访问大量不同页面 → 加分可疑（扫描行为）
- 按顺序访问页面 → 加分可疑
- 无 Referer 头 → 加分可疑
- 未验证人类令牌 → 加分可疑

#### 可疑评分阈值
- 15分以下：正常访问
- 15-30分：需要验证码
- 30-50分：临时封禁（5分钟）
- 50分以上：封禁（1小时）

## 性能优化

### 缓存策略
- **内存缓存 (MemoryCache)**：LRU 策略，自动过期
- **API 缓存头**：静态资源 1 年，动态内容按需缓存
- **ISR**：场馆页面 5 分钟自动重新生成

### 数据库优化
- 关键字段索引（见 `database/indexes.sql`）
- 关联查询优化，减少 N+1 问题
- 分页查询，默认 20 条

### 前端优化
- 图片懒加载
- 骨架屏加载
- 预连接关键资源

## 数据库表结构

### shows（演出表）
- `id`, `title`, `venue_id`, `date`, `time`
- `lineup`, `description`, `poster`
- `organizer`, `status`, `is_recommended`
- `show_type`, `ticket_url`

### venues（场馆表）
- `id`, `name`, `city_id`, `address`
- `latitude`, `longitude`, `capacity`
- `contact`, `description`

### cities（城市表）
- `id`, `name`, `province`

### artists（艺人表）
- `id`, `name`, `region`, `style`
- `description`, `poster`

### banners（Banner 表）
- `id`, `title`, `show_id`, `image_url`
- `sort_order`, `is_active`, `status`

### lotteries（抽奖表）
- `id`, `title`, `show_id`, `prize`
- `winner_count`, `status`, `draw_at`

## 代码规范
- 使用 ESLint + Airbnb 规则
- TypeScript strict 模式
- 提交前必须通过 `pnpm lint`

## 注意事项
- 管理后台使用 localStorage 存储登录状态
- 删除场馆/城市时需检查关联数据
- 抽奖使用 Cookie visitor_id 作为用户唯一标识
- 所有用户输入必须经过 sanitizeString 处理
- API 路由已集成速率限制和输入验证
