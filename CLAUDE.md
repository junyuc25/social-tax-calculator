# CLAUDE.md — 五险一金计算器 项目上下文

## 一、项目目标

构建一个迷你的"五险一金"计算器 Web 应用。
- 根据预设的员工工资数据和城市社保标准，计算公司应为每位员工缴纳的社保公积金费用。
- 将计算结果存入数据库，并在前端清晰展示。

---

## 二、技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Next.js (App Router) |
| UI / 样式 | Tailwind CSS |
| 后端 / 数据库 | Supabase (PostgreSQL + JS Client) |
| Excel 解析 | xlsx (SheetJS) |

---

## 三、数据库设计（Supabase）

### 3.1 `cities` 表（城市社保标准）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int (主键) | 自增主键 |
| city_name | text | 城市名，如"佛山" |
| year | text | 年份，如"2024" |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 综合缴纳比例，如 0.15 |

### 3.2 `salaries` 表（员工工资）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int (主键) | 自增主键 |
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| month | text | 年月 YYYYMM，如"202401" |
| salary_amount | int | 该月工资金额 |

### 3.3 `results` 表（计算结果）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int (主键) | 自增主键 |
| employee_name | text | 员工姓名 |
| avg_salary | float | 年度月平均工资 |
| contribution_base | float | 最终缴费基数 |
| company_contribution | float | 公司缴纳金额 |

---

## 四、核心业务逻辑

### 计算函数执行步骤：

1. 从 `salaries` 表读取所有数据。
2. 从月份字段 (YYYYMM) 提取年份（取前4位），确定计算年份。
3. 从 `cities` 表查询 `year` 匹配该年份的记录，获取 `base_min`、`base_max`、`rate`。
4. 按 `employee_name` 分组，仅取该年份所有月份的工资，计算**年度月平均工资** (`avg_salary`)。
5. 对每位员工，按以下规则确定**最终缴费基数** (`contribution_base`)：
   - `avg_salary < base_min` → `contribution_base = base_min`
   - `avg_salary > base_max` → `contribution_base = base_max`
   - 否则 → `contribution_base = avg_salary`
6. 计算**公司应缴纳金额**：`company_contribution = contribution_base × rate`
7. **清空** `results` 表，然后将所有员工结果批量插入。

---

## 五、前端页面设计

### 5.1 `/`（主页 — 导航中枢）

- 页面展示两个可点击的功能卡片（Card）。
- **卡片一："数据上传"** — 说明文字 + 点击跳转 `/upload`。
- **卡片二："结果查询"** — 说明文字 + 点击跳转 `/results`。

### 5.2 `/upload`（数据上传与操作页）

- **按钮一："上传 cities 数据"**
  - 点击后弹出文件选择器（仅接受 `.xlsx`/`.xls`）。
  - 解析 Excel，列名与 `cities` 表字段一致。
  - **清空** `cities` 表，批量插入新数据。
- **按钮二："上传 salaries 数据"**
  - 点击后弹出文件选择器（仅接受 `.xlsx`/`.xls`）。
  - 解析 Excel，列名与 `salaries` 表字段一致。
  - **清空** `salaries` 表，批量插入新数据。
- **按钮三："执行计算并存储结果"**
  - 点击后调用后端 API，触发【四、核心业务逻辑】中所有计算步骤。
  - 显示执行状态（加载中 / 成功 / 失败）。

### 5.3 `/results`（结果查询与展示页）

- 页面加载时自动从 `results` 表获取所有数据。
- 使用 Tailwind CSS 渲染清晰的表格，表头字段：
  - 员工姓名 (`employee_name`)
  - 年度月均工资 (`avg_salary`)
  - 缴费基数 (`contribution_base`)
  - 公司缴纳金额 (`company_contribution`)
- 空数据时展示友好提示。

---

## 六、项目目录结构（规划）

```
she-bao-ji-suan/
├── app/
│   ├── page.tsx                  # 主页（导航卡片）
│   ├── upload/
│   │   └── page.tsx              # 上传与操作页
│   ├── results/
│   │   └── page.tsx              # 结果展示页
│   └── api/
│       ├── upload-cities/
│       │   └── route.ts          # POST: 上传 cities 数据
│       ├── upload-salaries/
│       │   └── route.ts          # POST: 上传 salaries 数据
│       └── calculate/
│           └── route.ts          # POST: 执行计算并存储结果
├── lib/
│   ├── supabase.ts               # Supabase 客户端初始化
│   └── calculate.ts              # 核心计算逻辑（纯函数）
├── .env.local                    # Supabase URL & ANON KEY（不提交）
├── CLAUDE.md                     # 本文件
└── ...（Next.js 标准配置文件）
```

---

## 七、开发 Todo List

### 阶段一：环境搭建
- [x] 1.1 在当前目录初始化 Next.js 项目（App Router，TypeScript）
- [x] 1.2 安装依赖：`tailwindcss`、`@supabase/supabase-js`、`xlsx`
- [x] 1.3 配置 Tailwind CSS（create-next-app 自动完成）
- [x] 1.4 创建 `.env.local`，填入 Supabase `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 阶段二：Supabase 数据库初始化
- [x] 2.1 在 Supabase 控制台创建 `cities` 表
- [x] 2.2 在 Supabase 控制台创建 `salaries` 表
- [x] 2.3 在 Supabase 控制台创建 `results` 表
- [x] 2.4 创建 `lib/supabase.ts`，初始化并导出 Supabase 客户端

### 阶段三：后端 API 路由
- [x] 3.1 实现 `POST /api/upload-cities`：接收 JSON 数据，清空 cities 表后批量插入
- [x] 3.2 实现 `POST /api/upload-salaries`：接收 JSON 数据，清空 salaries 表后批量插入
- [x] 3.3 在 `lib/calculate.ts` 中实现核心计算纯函数
- [x] 3.4 实现 `POST /api/calculate`：调用计算函数，清空 results 表后批量插入结果

### 阶段四：前端页面
- [x] 4.1 实现 `/`（主页）：两个导航卡片，分别链接到 `/upload` 和 `/results`
- [x] 4.2 实现 `/upload`：三个功能按钮（上传 cities、上传 salaries、执行计算），含 Excel 解析逻辑和状态反馈
- [x] 4.3 实现 `/results`：自动加载 results 表数据并渲染表格，空数据友好提示

### 阶段五：测试与验证
- [ ] 5.1 在 Supabase 控制台建表（见阶段二 2.1-2.3）
- [ ] 5.2 准备测试用 Excel 文件（cities 和 salaries）
- [ ] 5.3 完整流程测试：上传数据 → 执行计算 → 查看结果
- [ ] 5.4 边界情况验证：工资低于下限、高于上限、恰好等于基数
