# Pandas 学习中心 · 零基础数据分析实战

一个 100% 免费、纯前端运行的 Pandas 交互式学习网站。无需任何后端服务器，所有 Python 代码、学习进度、打卡记录、自测成绩、错题数据均在浏览器本地处理，清除浏览器数据前永久保存。

- **技术栈**：React 18 + TypeScript + Vite 6 + TailwindCSS 3 + shadcn/ui 风格组件
- **核心引擎**：Pyodide v0.29.3（WebAssembly），从官方 CDN 加载，不将 wasm 打包进项目
- **内置数据集**：10 套销售 / 营收 / 用户 / 考勤 / 零售行业 CSV
- **部署方式**：GitHub Pages / Cloudflare Pages 一键部署

## 功能概览

1. **12 个递进式项目课程**（每小节标配）：
   - 通俗知识点讲解 + 重点语法高亮 + 易错点提示
   - 3 套可一键切换的代码：示例代码 / 空白实操 / 参考答案
   - 章节自测：5 道单选 / 判断题 + 2 道代码实操题
   - 小节打卡机制：必须完成自测正确率 ≥ 60% 才能解锁
   - 细粒度学习进度：未学习 → 已浏览 → 自测通过 → 打卡完成
2. **学习仪表盘**：总体进度、已打卡小节、自测平均分、错题总数、薄弱知识点、最近学习时间线、内置数据集一览、本地数据导入/导出与重置
3. **在线代码编辑器**：Python 语法高亮、行号显示、一键格式化、一键清空、草稿本地自动保存、多标签页管理、暗色 / 亮色主题切换、适配 PC 与移动端
4. **Pyodide 运行环境**：固定 v0.29.3，单例缓存，环境预加载 pandas / numpy / matplotlib / micropip，支持 15 秒执行超时保护，离线继续使用，支持 DataFrame 表格渲染 / matplotlib 绘图预览
5. **自动错题本**：汇总所有章节自测的错题，绑定对应学习小节，点击跳转回看知识点
6. **结业综合测试**：完成 60% 小节打卡后解锁，包含 20 道综合客观题 + 5 道高阶综合代码大题，限时 90 分钟，生成个人能力测评报告
7. **响应式 UI**：主色调 `#165DFF` 科技浅蓝，搭配中性灰，支持亮色/暗色主题切换

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器（http://localhost:5173）
npm run dev

# 生产构建（输出到 dist/）
npm run build

# 本地预览生产构建
npm run preview
```

## 项目结构

```
src/
├── main.tsx                 # 应用入口
├── App.tsx                  # 路由 + 导航 + Pyodide 加载提示
├── index.css                # Tailwind + 自定义样式
├── lib/
│   ├── pyodide.ts           # Pyodide 单例 + 代码执行引擎
│   ├── pyodide-hook.ts      # React Hook 封装
│   ├── datasets.ts          # 10 套内置数据集 (CSV)
│   ├── storage.ts           # LocalStorage + IndexedDB 抽象
│   ├── curriculum.ts        # 12 个项目课程 + 小节内容
│   ├── code-editor.tsx      # 代码编辑器（语法高亮、行号）
│   ├── result-panel.tsx     # 运行结果 / DataFrame / 图表 渲染
│   ├── theme-context.tsx    # 主题上下文
│   ├── ui.tsx               # 通用 UI 组件（Card/Button/Tabs/Alert...）
│   └── utils.ts             # 工具函数
└── pages/
    ├── dashboard.tsx        # 首页 - 学习仪表盘
    ├── learning.tsx         # 学习中心 - 项目列表
    ├── lesson.tsx           # 小节学习 - 知识点 + 代码 + 自测
    ├── playground.tsx       # 独立全屏代码编辑器
    ├── wrongbook.tsx        # 错题本
    └── final-exam.tsx       # 综合测试
```

## 技术要点

### Pyodide 配置与缓存

- 固定版本 v0.29.3，强制通过 `https://cdn.jsdelivr.net/pyodide/v0.29.3/full/` 加载，不将 wasm 打包进本地项目
- 模块级 Promise 单例，首次进入页面加载一次；页面切换、重复打开编辑器、多组件调用不会重复下载
- 初始化完成后自动后台加载 `pandas / numpy / matplotlib / micropip` 四个核心库
- 代码执行时重定向 Python stdout/stderr，区分普通日志、语法错误、库缺失错误、运行时异常，并给出中文解释
- 15 秒超时保护，避免死循环阻塞 UI

### Vite 构建配置

- `optimizeDeps.exclude: ['pyodide']` — 排除预打包
- `resolve.dedupe: ['pyodide']` — 去重依赖
- 输出目录固定为 `dist/`
- `public/_redirects`：Cloudflare Pages SPA 路由回退规则，解决刷新 404 问题

### 内置数据集

代码内通过 `pd.read_csv('/dataset/xxx.csv')` 访问：

| 文件名 | 用途 |
| :-- | :-- |
| `sales.csv` | 销售订单（产品、地区、销售员、金额） |
| `revenue.csv` | 部门营收（营业收入、成本、利润、利润率） |
| `users.csv` | 用户画像（城市、会员等级、消费、订单数） |
| `attendance.csv` | 员工考勤（应出勤 / 实出勤 / 请假 / 迟到 / 旷工） |
| `retail.csv` | 门店零售（下单时间、商品类别、支付方式、客户类型） |
| `products.csv` | 商品目录（进价/售价/库存/上架日期） |
| `orders.csv` | 订单明细（用户-商品-数量-价格） |
| `employees.csv` | 员工信息（部门、职位、入职日期、月薪、绩效） |
| `weather.csv` | 天气数据（城市、最高温、最低温、湿度、风速） |
| `ecommerce.csv` | 电商综合（平台、品类、客单价、销售额、退款） |

## 部署到 Cloudflare Pages

### 方式一：从 Git 仓库构建（推荐）

1. 把本项目提交到 GitHub 仓库
2. 登录 Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git
3. 选择你的仓库，配置：
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables**：通常不需要额外配置
4. 点击 Save and Deploy 完成部署

项目已内置 `public/_redirects`：

```
/*    /index.html   200
```

该文件会自动复制到 `dist/`，让 Cloudflare Pages 对所有路径回退到 `index.html`，解决 SPA 单页应用刷新 404 问题。

### 方式二：直接上传 dist 目录

```bash
npm run build
# 然后在 Cloudflare Pages 选择 "Upload assets" 上传 dist 目录即可
```

## 部署到 GitHub Pages

```bash
npm run build
# 把 dist 目录内容推送到 gh-pages 分支（或使用官方 actions/deploy-pages Action）
```

如果部署在子路径（`https://<user>.github.io/<repo>/`），请在 `vite.config.ts` 中设置 `base: '/<repo>/'`。

## 隐私与数据

- **100% 本地运行**：Python 代码完全在你的浏览器中执行，不上传任何内容
- **本地存储**：学习进度保存在浏览器 LocalStorage（键名 `pandas_learning_hub_v1`）
- **代码草稿**：大文本存储在 IndexedDB
- **一键导出/重置**：仪表盘底部可导出 JSON 备份或清空所有数据

## License

MIT — 永久免费、无广告、无付费内容。
