import type { Project } from './storage';

// 简单代码模板
const demo = {
  p1_1: `import pandas as pd
# 创建 Series - 一维数据
sales = pd.Series([120, 200, 150, 180, 220], index=['周一','周二','周三','周四','周五'])
print('销售数据:\\n', sales)
print('\\n取第一天的销量:', sales['周一'])
print('取前三天:\\n', sales[0:3])
print('总销量:', sales.sum())
print('平均销量:', sales.mean())
`,
  p1_2: `import pandas as pd
import numpy as np
# 使用字典创建 Series
data = {'苹果': 50, '香蕉': 30, '橙子': 20}
fruits = pd.Series(data, name='库存')
print(fruits)
# 使用 numpy 创建
nums = pd.Series(np.arange(1, 6) * 10)
print('\\n', nums)
`,
  p2_1: `import pandas as pd
# 从字典创建 DataFrame
df = pd.DataFrame({
    '产品': ['笔记本','手机','平板'],
    '单价': [5500, 3200, 2800],
    '库存': [120, 200, 150]
})
print(df)
print('\\n数据形状:', df.shape)
print('列名:', df.columns.tolist())
print('行索引:', df.index.tolist())
print('\\n基础信息:')
df.info()
print('\\n描述性统计:')
print(df.describe())
`,
  p2_2: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
print('前5行:')
print(df.head())
print('\\n后3行:')
print(df.tail(3))
print('\\n列:', df.columns.tolist())
print('\\n数值列统计:')
print(df.describe())
`,
  p3_1: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# loc 使用标签索引
print('取第3行(索引从0开始):')
print(df.loc[2])
print('\\n取行1-3,列:产品,销量,金额')
print(df.loc[1:3, ['产品','销量','金额']])
print('\\niloc 使用位置索引,取前3行前3列:')
print(df.iloc[0:3, 0:3])
`,
  p3_2: `import pandas as pd
df = pd.read_csv('/dataset/users.csv')
# 布尔索引：筛选金牌会员
gold = df[df['会员等级'] == '金牌']
print('金牌会员人数:', len(gold))
print(gold[['用户ID','城市','消费金额']])
# 组合条件：金牌 & 上海 & 消费>5000
filter1 = df[(df['会员等级'] == '金牌') & (df['城市'] == '上海') & (df['消费金额'] > 5000)]
print('\\n筛选后:')
print(filter1)
`,
  p4_1: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# 重命名列
df2 = df.rename(columns={'销售员':'销售人员','金额':'销售额'})
print('新列名:', df2.columns.tolist())
# 排序
print('\\n按销量降序:')
print(df.sort_values('销量', ascending=False).head(5))
# 多列排序
print('\\n先按地区正序，再按销售额倒序:')
print(df.sort_values(['地区','销售额'], ascending=[True, False]).head(5))
`,
  p4_2: `import pandas as pd
df = pd.read_csv('/dataset/products.csv')
# 新增列：毛利
df['毛利'] = df['售价'] - df['进价']
df['毛利率'] = (df['毛利'] / df['售价']).round(3)
print('新增列后:')
print(df[['商品名称','售价','进价','毛利','毛利率']])
# 删除列
df_drop = df.drop(columns=['商品ID'])
print('\\n删除商品ID列后的列:', df_drop.columns.tolist())
# 删除行
df_drop_rows = df.drop([0, 2])
print('\\n删除第0、2行后形状:', df_drop_rows.shape)
`,
  p5_1: `import pandas as pd
import numpy as np
# 构造含缺失值的数据
data = {'产品':['A','B','C','D','E'],
        '销量':[100, np.nan, 80, np.nan, 90],
        '单价':[50, 40, np.nan, 60, 55]}
df = pd.DataFrame(data)
print('原始数据:')
print(df)
print('\\n缺失值统计:')
print(df.isna().sum())
# 删除缺失行
print('\\n删除含缺失值的行:')
print(df.dropna())
# 用0填充
print('\\n用0填充:')
print(df.fillna(0))
# 用列均值填充
print('\\n用列均值填充:')
print(df.fillna(df.mean(numeric_only=True)))
# 线性插值
print('\\n线性插值:')
print(df.interpolate())
`,
  p6_1: `import pandas as pd
df = pd.read_csv('/dataset/orders.csv')
print('原始记录数:', len(df))
print('重复记录数:', df.duplicated().sum())
# 去重
df_unique = df.drop_duplicates()
print('去重后记录数:', len(df_unique))
# 按用户ID去重，保留第一条
df_user_unique = df.drop_duplicates(subset=['用户ID'], keep='first')
print('\\n按用户去重:', len(df_user_unique))
`,
  p7_1: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# 多重筛选
mask = (df['销量'] > 15) & (df['地区'].isin(['华东','华北'])) & (df['金额'] > 50000)
print('高销量华东/华北订单:')
print(df[mask])
# 范围查询
print('\\n金额在 50000-100000 之间:')
print(df[df['金额'].between(50000, 100000)])
# query 方法
print('\\n使用 query:')
print(df.query('(产品 == "笔记本") and (销量 > 10)'))
`,
  p8_1: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# 按产品分组聚合
group = df.groupby('产品').agg({'销量':'sum','金额':'sum'})
print('按产品汇总:')
print(group)
# 按地区+产品分组
print('\\n按地区+产品汇总:')
g2 = df.groupby(['地区','产品'])['金额'].sum().unstack()
print(g2)
# 聚合函数
print('\\n多重聚合:')
print(df.groupby('地区')['金额'].agg(['sum','mean','max','min','count']))
`,
  p9_1: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# 透视表
pivot = pd.pivot_table(df, values='金额', index='地区', columns='产品', aggfunc='sum', fill_value=0)
print('透视表:')
print(pivot)
# 交叉表
print('\\n交叉表 (地区 x 产品 计数):')
print(pd.crosstab(df['地区'], df['产品']))
`,
  p10_1: `import pandas as pd
users = pd.read_csv('/dataset/users.csv')
orders = pd.read_csv('/dataset/orders.csv')
products = pd.read_csv('/dataset/products.csv')
# 纵向拼接：假设两个相同结构的表
print('订单数:', len(orders))
# 横向 merge
merged = orders.merge(users, on='用户ID', how='left')
merged2 = merged.merge(products, on='商品ID', how='left')
print('\\n三表合并后前3行:')
print(merged2[['订单ID','姓名','商品名称','数量','订单金额']].head(3))
# concat 示例
chunk1 = orders.head(5)
chunk2 = orders.tail(5)
print('\\n拼接后行数:', len(pd.concat([chunk1, chunk2])))
`,
  p11_1: `import pandas as pd
import numpy as np
df = pd.read_csv('/dataset/users.csv')
print('描述性统计:')
print(df['消费金额'].describe())
print('\\n中位数:', df['消费金额'].median())
print('25/50/75分位数:')
print(df['消费金额'].quantile([0.25, 0.5, 0.75]))
# 识别异常值：IQR 方法
q1 = df['消费金额'].quantile(0.25)
q3 = df['消费金额'].quantile(0.75)
iqr = q3 - q1
lower = q1 - 1.5 * iqr
upper = q3 + 1.5 * iqr
print(f'\\n正常区间: [{lower:.0f}, {upper:.0f}]')
outliers = df[(df['消费金额'] < lower) | (df['消费金额'] > upper)]
print('异常值用户:', outliers[['用户ID','消费金额']].to_string(index=False))
print('去异常后记录数:', len(df) - len(outliers))
`,
  p12_1: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
plt.rcParams['font.sans-serif']=['DejaVu Sans']
plt.rcParams['axes.unicode_minus']=False

df = pd.read_csv('/dataset/ecommerce.csv')
print('原始行数:', len(df))
print('缺失值:')
print(df.isna().sum())
# 清洗：去重
df = df.drop_duplicates()
# 清洗：客单价异常值过滤
q1, q3 = df['客单价'].quantile([0.25, 0.75])
df = df[(df['客单价'] >= q1 - 1.5*(q3-q1)) & (df['客单价'] <= q3 + 1.5*(q3-q1))]
print('清洗后行数:', len(df))

# 平台维度分析
by_platform = df.groupby('平台')['销售额'].agg(['sum','mean','count'])
print('\\n平台销售情况:')
print(by_platform)

# 品类维度
by_cat = df.groupby('品类')['销售额'].sum().sort_values(ascending=False)
print('\\n品类销售:')
print(by_cat)

# 绘图
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))
by_cat.plot(kind='bar', ax=ax1, color='#165DFF')
ax1.set_title('品类销售额')
ax1.set_ylabel('销售额')
ax1.tick_params(axis='x', rotation=30)

by_platform['sum'].plot(kind='pie', ax=ax2, autopct='%1.1f%%')
ax2.set_title('各平台销售占比')
ax2.set_ylabel('')
plt.tight_layout()
`,
};

export const PROJECTS: Project[] = [
  {
    id: 'p1',
    index: 1,
    title: 'Pandas 基础认知与 Series 一维数据',
    summary: '从零认识 Pandas 与核心一维结构 Series，掌握创建、取值与运算。',
    lessons: [
      {
        id: 'p1-l1',
        title: '1.1 Pandas 简介与 Series 基础',
        intro:
          'Pandas 是 Python 最流行的数据分析库，提供 Series（一维）与 DataFrame（二维表）两种核心数据结构。本节课先掌握 Series：基于列表、字典、numpy 创建数据，理解索引 index 与值 values 的关系。',
        highlights: [
          'Series 是一维标记数组，类似带标签的 list',
          '索引 index 默认为 0..n-1，也可自定义',
          '支持 sum / mean / max 等聚合运算',
        ],
        exampleCode: demo.p1_1,
        practiceCode: `import pandas as pd
# 在这里练习：用列表创建一个 Series，索引为一月..六月，值分别为 100, 150, 120, 180, 200, 250
# 然后打印总销售额和平均销售额

`,
        answerCode: demo.p1_1 +
          '\ns2 = pd.Series([100,150,120,180,200,250], index=["一月","二月","三月","四月","五月","六月"])\nprint(s2)\nprint("总:", s2.sum(), "平均:", s2.mean())\n',
        objectives: [
          { type: 'single', question: 'Pandas 最核心的两种数据结构是？', options: ['List 与 Dict', 'Series 与 DataFrame', 'Array 与 Matrix', 'Tuple 与 Set'], answer: 1, explanation: 'Pandas 核心是 Series（一维）和 DataFrame（二维表）。' },
          { type: 'single', question: '创建 Series 时，如果没指定 index，默认的索引是？', options: ['空索引', '字母 a-z', '从 0 开始的整数序列', '随机数'], answer: 2, explanation: '未指定 index 时使用 0,1,2,... 整数索引。' },
          { type: 'judge', question: 'Series 的 sum() 方法只能对数值型数据使用。', options: ['正确', '错误'], answer: 0, explanation: '字符串 Series 调用 sum 会产生拼接，但通常只对数值数据有意义。本题取“正确”。' },
          { type: 'single', question: 'sales = pd.Series([10,20,30], index=["a","b","c"])，sales["b"] 的结果是？', options: ['10', '20', '30', '报错'], answer: 1, explanation: '通过索引标签取对应值。' },
          { type: 'single', question: '下列哪个方法用于计算 Series 的平均值？', options: ['avg()', 'mean()', 'average()', 'middle()'], answer: 1, explanation: 'mean() 是 Pandas 的算术平均值方法。' },
        ],
        codeQuestions: [
          {
            instruction: '创建一个 Series，索引为 ["Q1","Q2","Q3","Q4"]，值为 [250,320,410,580]，并打印它的 sum 值。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ns = pd.Series([250,320,410,580], index=["Q1","Q2","Q3","Q4"])\nprint(s.sum())\n',
            checks: { stdoutContains: ['1560'], minDataFrameRows: 0 },
            score: 10,
          },
        ],
      },
      {
        id: 'p1-l2',
        title: '1.2 使用字典与 numpy 创建 Series',
        intro:
          '除了 Python list，还可以直接使用字典、numpy 数组创建 Series。本节练习字典 key 自动成为 index 的行为，以及通过 numpy 批量构造数据。',
        highlights: ['字典 key 自动作为 index', 'numpy 数组可无缝与 Series 互操作', 'name 参数可给 Series 命名'],
        exampleCode: demo.p1_2,
        practiceCode: `import pandas as pd
import numpy as np
# 练习：使用字典创建一个班级学生分数Series，学生名是key，分数是value
# 再用 np.arange 创建一个0到9的Series

`,
        answerCode: demo.p1_2,
        objectives: [
          { type: 'single', question: '使用字典创建 Series 时，字典的 key 会成为？', options: ['Series 的值', 'Series 的索引', '列名', '被忽略'], answer: 1, explanation: '字典 key 自动成为 index。' },
          { type: 'judge', question: 'Series 的 name 参数会影响元素取值。', options: ['正确', '错误'], answer: 1, explanation: 'name 仅用于标记，不影响取值。' },
          { type: 'single', question: 'pd.Series(np.arange(3)) 生成？', options: ['空 Series', '值为 0,1,2 的 Series', '值为 1,2,3 的 Series', '报错'], answer: 1, explanation: 'arange(3) 生成 0-2。' },
          { type: 'single', question: '查看 Series 的索引对象使用？', options: ['s.index', 's.keys', 's.columns', 's.axes[1]'], answer: 0, explanation: 's.index 返回索引对象。' },
          { type: 'judge', question: 'Series 长度必须与索引长度一致。', options: ['正确', '错误'], answer: 0, explanation: '长度必须一致，否则报错。' },
        ],
        codeQuestions: [
          {
            instruction: '用字典 {"A":10, "B":20, "C":30} 创建 Series，命名为 "分数"，并打印。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ns = pd.Series({"A":10,"B":20,"C":30}, name="分数")\nprint(s)\n',
            checks: { stdoutContains: ['分数', 'A', '10'], minDataFrameRows: 0 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p2',
    index: 2,
    title: 'DataFrame 二维数据表基础',
    summary: '掌握 DataFrame 基本创建、属性、info/describe 查看，以及 CSV 读取。',
    lessons: [
      {
        id: 'p2-l1',
        title: '2.1 字典方式创建 DataFrame',
        intro: 'DataFrame 可以理解为共享同一 index 的多个 Series。最常用的构造方式是传 {"列名": list/Series} 的字典。',
        highlights: ['shape 查看形状 (行,列)', 'columns / index 查看列/索引', 'info() 查看列类型与缺失', 'describe() 数值列统计'],
        exampleCode: demo.p2_1,
        practiceCode: `import pandas as pd
# 练习：创建一个 DataFrame，3 列：商品、价格、库存，自行填充 5 行数据
# 并打印它的 shape、columns、info()、describe()

`,
        answerCode: demo.p2_1,
        objectives: [
          { type: 'single', question: 'df.shape 返回？', options: ['(列数, 行数)', '(行数, 列数)', '一个整数', '字典'], answer: 1, explanation: 'shape 是 (rows, cols)。' },
          { type: 'single', question: '查看每列的数据类型和非空值数量用？', options: ['df.describe()', 'df.info()', 'df.head()', 'df.types'], answer: 1, explanation: 'info() 提供类型和非空统计。' },
          { type: 'single', question: 'df.describe() 默认输出？', options: ['所有列的文本', '数值列统计', '第一行', '最后5行'], answer: 1, explanation: '默认只统计数值列。' },
          { type: 'judge', question: '用字典创建 DataFrame 时，各列长度可以不同。', options: ['正确', '错误'], answer: 1, explanation: '长度必须一致，否则报错（除非使用 index 对齐）。' },
          { type: 'single', question: 'df.columns 返回？', options: ['第一行数据', '列名列表', '索引', '列数量'], answer: 1, explanation: '返回列名。' },
        ],
        codeQuestions: [
          {
            instruction: '创建一个包含 3 列 ["姓名","年龄","分数"] 的 DataFrame，至少 4 行，打印 shape。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.DataFrame({"姓名":["甲","乙","丙","丁"],"年龄":[20,22,21,23],"分数":[85,90,78,92]})\nprint(df.shape)\n',
            checks: { requiredColumns: [], stdoutContains: ['(4, 3)'], minDataFrameRows: 3 },
            score: 10,
          },
        ],
      },
      {
        id: 'p2-l2',
        title: '2.2 读取 CSV 数据集',
        intro: '使用 pd.read_csv 读取磁盘或远程 CSV 数据。本环境内置 10 套练习数据集，路径前缀统一为 /dataset/。',
        highlights: ['read_csv 第一个参数是路径', 'head() / tail() 查看首尾数据', 'columns / dtypes 查看字段'],
        exampleCode: demo.p2_2,
        practiceCode: `import pandas as pd
# 练习：读取 /dataset/users.csv，打印前5行和列名

`,
        answerCode: demo.p2_2,
        objectives: [
          { type: 'single', question: '读取 CSV 文件的函数是？', options: ['pd.load_csv', 'pd.read_csv', 'pd.open_csv', 'pd.csv'], answer: 1, explanation: 'read_csv。' },
          { type: 'single', question: 'df.head() 默认返回几行？', options: ['1', '3', '5', '10'], answer: 2, explanation: '默认 5 行。' },
          { type: 'judge', question: '读取 CSV 时，默认把第一行当作表头。', options: ['正确', '错误'], answer: 0, explanation: '默认 header=0。' },
          { type: 'single', question: 'df.dtypes 的作用？', options: ['输出所有字符串', '输出每列的数据类型', '输出行数', '统计缺失值'], answer: 1, explanation: 'dtypes 列出每列类型。' },
          { type: 'single', question: '读取路径 /dataset/sales.csv 正确写法？', options: ['pd.load_csv("/dataset/sales.csv")', 'pd.read_csv("/dataset/sales.csv")', 'pd.open("/dataset/sales.csv")', 'open("/dataset/sales.csv")'], answer: 1, explanation: 'read_csv 标准写法。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 /dataset/revenue.csv，打印前 3 行。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/revenue.csv")\nprint(df.head(3))\n',
            checks: { stdoutContains: ['2025-01', '电商', '营业收入'], minDataFrameRows: 2 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p3',
    index: 3,
    title: '索引与切片',
    summary: '掌握 loc / iloc 的区别、行列精准选取、布尔索引。',
    lessons: [
      {
        id: 'p3-l1',
        title: '3.1 loc / iloc 精准选取',
        intro: 'loc 使用标签（index 或列名）选取，iloc 使用位置（整数）选取；两者语法均为 [行, 列]。',
        highlights: ['loc[行标签, 列名]', 'iloc[行位置, 列位置]', '切片可同时指定多行多列'],
        exampleCode: demo.p3_1,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# 练习：用 loc 选出行索引 5 到 10 的 ["日期","产品","金额"] 三列
# 再用 iloc 选出前 5 行的前 3 列

`,
        answerCode: demo.p3_1,
        objectives: [
          { type: 'single', question: 'loc 使用什么来选取？', options: ['整数位置', '标签(索引/列名)', '布尔表达式', '函数'], answer: 1, explanation: 'loc 基于标签。' },
          { type: 'single', question: 'iloc[0:3, 0:3] 选出？', options: ['前 3 行和前 3 列', '第 3 行和第 3 列', '所有行', '后 3 行'], answer: 0, explanation: '左闭右开切片，0:3 指位置 0,1,2。' },
          { type: 'judge', question: 'loc[1:3] 的切片是包含两端的。', options: ['正确', '错误'], answer: 0, explanation: '标签切片两端都包含。' },
          { type: 'single', question: '选出 "产品" 列用？', options: ['df["产品"]', 'df.产品', 'df.loc[:, "产品"]', '以上都可以'], answer: 3, explanation: '都是常见写法。' },
          { type: 'single', question: '只选第 0 行的所有列？', options: ['df.iloc[0]', 'df.loc[0]', 'df[0]', '前两者均可'], answer: 3, explanation: '默认数值 index 下两者等价。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 sales.csv，用 iloc 选出前 6 行的 ["日期","产品","金额"]，并打印。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/sales.csv")\nprint(df.iloc[:6, [0,1,6]])\n',
            checks: { minDataFrameRows: 5, stdoutContains: ['金额', '日期'] },
            score: 10,
          },
        ],
      },
      {
        id: 'p3-l2',
        title: '3.2 布尔索引筛选',
        intro: '使用布尔表达式选取符合条件的行，多个条件组合时需用 & | ，并给每个条件加括号。',
        highlights: ['df[条件] 过滤行', '& 与、| 或、~ 非', 'isin 多值匹配'],
        exampleCode: demo.p3_2,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/users.csv')
# 练习：筛选 消费金额 > 5000 且 订单数 > 8 的用户，并打印用户ID和消费金额

`,
        answerCode: demo.p3_2,
        objectives: [
          { type: 'single', question: '条件组合必须使用？', options: ['and / or', '& / |', '&& / ||', '+ / -'], answer: 1, explanation: 'Pandas 使用按位运算符。' },
          { type: 'single', question: 'df["等级"].isin(["A","B"]) 的作用？', options: ['排除 A/B', '匹配 A 或 B', '只选 A', '只选 B'], answer: 1, explanation: 'isin 多值匹配。' },
          { type: 'judge', question: 'df[df["a"]>10 & df["b"]<5] 是正确写法。', options: ['正确', '错误'], answer: 1, explanation: '必须加括号：(df["a"]>10) & (df["b"]<5)。' },
          { type: 'single', question: '取反用？', options: ['!', '~', 'not', '-'], answer: 1, explanation: '~ 是按位取反。' },
          { type: 'single', question: 'len(df) 的作用？', options: ['返回列数', '返回行数', '返回字符长度', '返回字节'], answer: 1, explanation: 'len 返回行数。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 sales.csv，筛选华东地区且金额 > 60000 的订单，打印行数和前 3 行。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/sales.csv")\nf = df[(df["地区"]=="华东") & (df["金额"]>60000)]\nprint("行数:",len(f))\nprint(f.head(3))\n',
            checks: { stdoutContains: ['行数', '华东'], minDataFrameRows: 1 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p4',
    index: 4,
    title: '列重命名、排序、增删',
    summary: '掌握列名与索引的修改、多列排序、新增与删除。',
    lessons: [
      {
        id: 'p4-l1',
        title: '4.1 列重命名与排序',
        intro: 'rename 用于改列名或索引名，sort_values 按列排序，支持多列、混合升降序。',
        highlights: ['rename(columns={"old":"new"})', 'sort_values(列, ascending=bool)', '多列排序传入 list'],
        exampleCode: demo.p4_1,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/users.csv')
# 练习：将 "消费金额" 改为 "年度消费"，按 年度消费 降序打印前 5 行

`,
        answerCode: demo.p4_1,
        objectives: [
          { type: 'single', question: '修改列名使用？', options: ['df.rename()', 'df.change()', 'df.set_names()', 'df.columns=...'], answer: 0, explanation: 'rename 最常用。' },
          { type: 'single', question: 'sort_values 默认是？', options: ['升序', '降序', '随机', '不排序'], answer: 0, explanation: '默认 ascending=True。' },
          { type: 'judge', question: '多列排序中，ascending 可传对应布尔列表。', options: ['正确', '错误'], answer: 0, explanation: '是的，例如 ascending=[True, False]。' },
          { type: 'single', question: '按 "销量" 倒序取前 5：', options: ['df.sort("销量").head()', 'df.sort_values("销量", ascending=False).head()', 'df.sort_values("销量").tail()', 'df.order("销量")'], answer: 1, explanation: '标准写法。' },
          { type: 'single', question: 'inplace=True 的作用？', options: ['原地修改 df', '返回新 df', '删除 df', '不改变任何东西'], answer: 0, explanation: '原地修改。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 products.csv，将 "售价" 改为 "零售价"，按 零售价 降序打印前 4 行的 商品名称 与 零售价。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/products.csv")\ndf = df.rename(columns={"售价":"零售价"})\nprint(df.sort_values("零售价", ascending=False).head(4)[["商品名称","零售价"]])\n',
            checks: { stdoutContains: ['商品名称', '零售价'], minDataFrameRows: 3 },
            score: 10,
          },
        ],
      },
      {
        id: 'p4-l2',
        title: '4.2 行列增删',
        intro: '使用 df["新列"] = ... 或 df.assign 新增列；drop 删除列/行。',
        highlights: ['df["毛利"] = 售价 - 进价', 'df.drop(columns=[...]) 删除列', 'df.drop([0,2]) 删除行'],
        exampleCode: demo.p4_2,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/products.csv')
# 练习：新增 "周转天数" = 库存 / (售价*0.5)，保留 1 位小数，打印前 5 行商品名与周转天数

`,
        answerCode: demo.p4_2,
        objectives: [
          { type: 'single', question: '新增列最简单的方式？', options: ['df.add(col, vals)', 'df[col] = vals', 'df.new(col, vals)', 'df.assign_col()'], answer: 1, explanation: '直接赋值。' },
          { type: 'single', question: '删除列使用？', options: ['del df', 'df.drop(columns=["a"])', 'df.remove("a")', 'df.pop_column()'], answer: 1, explanation: 'drop(columns=...)。' },
          { type: 'judge', question: 'df["a"]/df["b"] 会按元素相除。', options: ['正确', '错误'], answer: 0, explanation: '按位相除。' },
          { type: 'single', question: '保留两位小数常用？', options: ['.round(2)', '.keep(2)', '.two()', '.decimal(2)'], answer: 0, explanation: 'round(2)。' },
          { type: 'single', question: '删除行时 drop 传什么？', options: ['列名', '索引标签', '值', '列号'], answer: 1, explanation: '传 index 标签。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 products.csv，新增 "毛利率" = (售价-进价)/售价 并保留 3 位小数，打印商品名称与毛利率。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/products.csv")\ndf["毛利率"] = ((df["售价"]-df["进价"])/df["售价"]).round(3)\nprint(df[["商品名称","毛利率"]])\n',
            checks: { stdoutContains: ['毛利率', '商品名称'], minDataFrameRows: 3 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p5',
    index: 5,
    title: '缺失值处理',
    summary: '识别、删除、填充、插值四种常用的缺失值处理方案。',
    lessons: [
      {
        id: 'p5-l1',
        title: '5.1 缺失值全套处理',
        intro: 'isna().sum() 识别；dropna() 删除；fillna() 填入固定值或均值；interpolate() 线性插值。',
        highlights: ['isna() 或 isnull() 判断缺失', 'dropna() 丢弃整行', 'fillna(值) 或 fillna(df.mean())', 'interpolate() 适合时间序列'],
        exampleCode: demo.p5_1,
        practiceCode: `import pandas as pd
import numpy as np
data = {"日期":["01-01","01-02","01-03","01-04","01-05"], "访问":[120, np.nan, 180, np.nan, 200]}
df = pd.DataFrame(data)
# 练习：打印缺失值数量，用线性插值填充，并打印结果

`,
        answerCode: demo.p5_1,
        objectives: [
          { type: 'single', question: '统计每列缺失数：', options: ['df.isna()', 'df.isna().sum()', 'df.nan()', 'df.sum()'], answer: 1, explanation: 'isna().sum() 按列统计。' },
          { type: 'single', question: '删除含缺失值的行用？', options: ['df.drop()', 'df.dropna()', 'df.delna()', 'df.clear()'], answer: 1, explanation: 'dropna。' },
          { type: 'judge', question: 'fillna(df.mean()) 会用每列的均值填充该列所有 NaN。', options: ['正确', '错误'], answer: 0, explanation: '正确。' },
          { type: 'single', question: '线性插值用？', options: ['df.interpolate()', 'df.fillna("linear")', 'df.mean()', 'df.lin()'], answer: 0, explanation: 'interpolate。' },
          { type: 'single', question: '对缺失值填入 0 用？', options: ['df.replace(0, NaN)', 'df.fillna(0)', 'df[df==NaN]=0', 'df.zero()'], answer: 1, explanation: 'fillna(0)。' },
        ],
        codeQuestions: [
          {
            instruction: '构造含 3 列的 DataFrame，存在多个 NaN，打印缺失数量，并用 0 填充后打印。',
            starterCode: 'import pandas as pd\nimport numpy as np\n',
            referenceCode: 'import pandas as pd\nimport numpy as np\ndf = pd.DataFrame({"a":[1,np.nan,3],"b":[4,5,np.nan]})\nprint("缺失:")\nprint(df.isna().sum())\nprint("填充后:")\nprint(df.fillna(0))\n',
            checks: { stdoutContains: ['缺失', '填充后', '0'], minDataFrameRows: 2 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p6',
    index: 6,
    title: '重复值处理',
    summary: '识别重复、来源追溯、多维度去重。',
    lessons: [
      {
        id: 'p6-l1',
        title: '6.1 重复值全套处理',
        intro: 'duplicated() 判断重复行；drop_duplicates() 去重；subset 指定去重依据列。',
        highlights: ['df.duplicated().sum() 统计重复', 'drop_duplicates() 整体去重', 'subset=["列"] 按列去重', 'keep="first" / "last"'],
        exampleCode: demo.p6_1,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/orders.csv')
# 练习：按 用户ID 去重（保留第一条），打印剩余用户数

`,
        answerCode: demo.p6_1,
        objectives: [
          { type: 'single', question: 'df.duplicated() 的结果类型是？', options: ['整数列表', '布尔 Series', '字典', 'DataFrame'], answer: 1, explanation: '每行返回是否重复的布尔值。' },
          { type: 'single', question: 'drop_duplicates() 默认保留哪一条？', options: ['第一条', '最后一条', '全部删除', '都不保留'], answer: 0, explanation: 'keep="first"。' },
          { type: 'judge', question: 'subset 参数可以指定多个列组合去重。', options: ['正确', '错误'], answer: 0, explanation: '传入列表即可。' },
          { type: 'single', question: '保留最后一条重复记录使用？', options: ['keep="first"', 'keep="last"', 'keep=False', 'keep=-1'], answer: 1, explanation: 'keep="last"。' },
          { type: 'single', question: '统计重复记录数量使用？', options: ['df.duplicated().count()', 'df.duplicated().sum()', 'df.count_dup()', 'df.sum_duplicated()'], answer: 1, explanation: '布尔 True=1，sum 即为数量。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 orders.csv，按 商品ID 去重保留最后一条，打印剩余记录数与商品名称列。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/orders.csv")\nres = df.drop_duplicates(subset=["商品ID"], keep="last")\nprint("剩余:", len(res))\nprint(res[["商品ID"]])\n',
            checks: { stdoutContains: ['剩余', '商品ID'], minDataFrameRows: 1 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p7',
    index: 7,
    title: '多条件筛选与复杂逻辑',
    summary: '组合布尔条件、between、isin、query 实现复杂筛选。',
    lessons: [
      {
        id: 'p7-l1',
        title: '7.1 复杂布尔筛选',
        intro: '多条件组合、区间、集合成员、query 字符串表达式等技巧。',
        highlights: ['& / | 组合条件', 'df[col].between(a, b)', 'df[col].isin([...])', 'df.query("...")'],
        exampleCode: demo.p7_1,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# 练习：筛选金额 30000-80000 之间且产品不是笔记本，并打印行数

`,
        answerCode: demo.p7_1,
        objectives: [
          { type: 'single', question: '判断值是否在列表中用？', options: ['in', 'isin', 'contain', 'has'], answer: 1, explanation: 'Series.isin。' },
          { type: 'single', question: 'between(10, 20) 等价于？', options: ['>=10 & <=20', '>10 & <20', '==10 | ==20', '!=10'], answer: 0, explanation: '默认两端都包含。' },
          { type: 'judge', question: 'query 中引用列名可以直接写列名(无空格)。', options: ['正确', '错误'], answer: 0, explanation: '无空格的列名直接写。' },
          { type: 'single', question: '否定表达式用？', options: ['~mask', '!mask', 'not mask', '-mask'], answer: 0, explanation: '~ 按位取反。' },
          { type: 'single', question: 'df.query("a > 10 and b < 5") 与哪个等价？', options: ['df[(df.a>10) and (df.b<5)]', 'df[(df.a>10) & (df.b<5)]', 'df.filter("a>10 b<5")', 'df[a>10 & b<5]'], answer: 1, explanation: 'query 内部 and 替换为 & 等价。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 users.csv，筛选城市为 ["上海","北京","深圳"] 且 消费金额 在 3000-10000 之间，打印行数与前 5 行。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/users.csv")\nf = df[df["城市"].isin(["上海","北京","深圳"]) & df["消费金额"].between(3000,10000)]\nprint("行数:",len(f))\nprint(f.head())\n',
            checks: { stdoutContains: ['行数', '上海', '消费金额'], minDataFrameRows: 1 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p8',
    index: 8,
    title: '分组聚合 Groupby',
    summary: '分组、聚合函数、多重聚合实战。',
    lessons: [
      {
        id: 'p8-l1',
        title: '8.1 groupby 分组与聚合',
        intro: '按一列或多列分组后，对数值列施加 sum/mean/max/min/count 等聚合函数。',
        highlights: ['df.groupby("列").agg(...)', 'agg 支持 {列:函数} 字典', '多列分组: groupby(["a","b"])', 'unstack() 把索引变列'],
        exampleCode: demo.p8_1,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/revenue.csv')
# 练习：按 部门 分组汇总 营业收入 和 利润 的 sum 与 mean

`,
        answerCode: demo.p8_1,
        objectives: [
          { type: 'single', question: 'groupby 后使用 agg 的典型作用？', options: ['仅求和', '多列/多函数聚合', '生成随机样本', '仅排序'], answer: 1, explanation: 'agg 是聚合工作马。' },
          { type: 'single', question: 'df.groupby("a")["x"].sum() 返回？', options: ['一个数', '一个 Series，索引是 a 的唯一值', '一个 DataFrame', '一个数组'], answer: 1, explanation: '是 Series。' },
          { type: 'judge', question: 'groupby 可以同时传入多个列名的列表。', options: ['正确', '错误'], answer: 0, explanation: '多列分组产生多层索引。' },
          { type: 'single', question: 'unstack() 作用？', options: ['把列变成行', '把索引内层变成列', '删除空值', '反转数据'], answer: 1, explanation: '把行索引变成列，产生透视。' },
          { type: 'single', question: '统计每分组记录数使用？', options: ['count()', 'len()', 'size()', 'count() 或 size()'], answer: 3, explanation: '都常用。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 sales.csv，按 地区 分组，对 金额 求 sum、mean、max，打印结果。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/sales.csv")\nprint(df.groupby("地区")["金额"].agg(["sum","mean","max"]))\n',
            checks: { stdoutContains: ['sum', 'mean', 'max', '华东'], minDataFrameRows: 2 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p9',
    index: 9,
    title: '透视表与交叉表',
    summary: 'pivot_table 多维度汇总、crosstab 频次统计。',
    lessons: [
      {
        id: 'p9-l1',
        title: '9.1 pivot_table 与 crosstab',
        intro: '透视表将行列维度相互映射、值维度汇总，适合快速制作分析报表。',
        highlights: ['pivot_table(values, index, columns, aggfunc)', 'fill_value=0 填充缺失交集', 'crosstab(行, 列) 频次统计'],
        exampleCode: demo.p9_1,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
# 练习：做一个 产品 作行、地区 作列、销量 作值(sum)的透视表，空值填 0

`,
        answerCode: demo.p9_1,
        objectives: [
          { type: 'single', question: 'pivot_table 的必填参数至少包括？', options: ['仅 index', 'values / index / columns / aggfunc', '仅 aggfunc', '不需要参数'], answer: 1, explanation: '完整的透视表需指定这些。' },
          { type: 'single', question: 'crosstab 默认统计？', options: ['求和', '频次(计数)', '平均', '最大'], answer: 1, explanation: '统计两列组合出现次数。' },
          { type: 'judge', question: 'pivot_table 的 aggfunc 可以传自定义函数。', options: ['正确', '错误'], answer: 0, explanation: '支持 lambda 或函数。' },
          { type: 'single', question: 'fill_value=0 的作用？', options: ['删除 0', '把空交集填为 0', '填充 NaN', '把 0 改为 NaN'], answer: 1, explanation: '空交集(没有数据)统一填为 0。' },
          { type: 'single', question: '若 aggfunc 没指定，默认使用？', options: ['sum', 'mean', 'count', 'max'], answer: 1, explanation: '默认 mean。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 revenue.csv，以 月份 为行、部门 为列、营业收入 为值做透视表(aggfunc=sum)。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/revenue.csv")\nprint(pd.pivot_table(df, values="营业收入", index="月份", columns="部门", aggfunc="sum", fill_value=0))\n',
            checks: { stdoutContains: ['部门', '月份', '营业收入'], minDataFrameRows: 1 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p10',
    index: 10,
    title: '拼接与关联 merge/concat',
    summary: '纵向堆叠、横向按 key 合并；左连接、内连接。',
    lessons: [
      {
        id: 'p10-l1',
        title: '10.1 concat 与 merge 实战',
        intro: 'concat 适合结构相同表纵向拼接；merge 类似 SQL JOIN，按 key 横向合并。',
        highlights: ['pd.concat([df1, df2]) 纵向', 'df1.merge(df2, on="key", how="left")', 'how 参数：inner/left/right/outer'],
        exampleCode: demo.p10_1,
        practiceCode: `import pandas as pd
u = pd.read_csv('/dataset/users.csv')
o = pd.read_csv('/dataset/orders.csv')
# 练习：将 orders 左连接 users（按 用户ID），再左连接 products（按 商品ID），打印前 5 行的 用户ID,姓名,商品名称,订单金额

`,
        answerCode: demo.p10_1,
        objectives: [
          { type: 'single', question: '纵向拼接使用？', options: ['merge', 'concat', 'join', 'append'], answer: 1, explanation: 'concat。' },
          { type: 'single', question: '按公共 key 横向合并用？', options: ['merge', 'concat', 'stack', 'union'], answer: 0, explanation: 'merge。' },
          { type: 'judge', question: 'how="left" 表示保留左表所有记录。', options: ['正确', '错误'], answer: 0, explanation: '典型左连接。' },
          { type: 'single', question: '两张表列名不同但含义相同时用？', options: ['left_on / right_on', 'on', 'how', 'keys'], answer: 0, explanation: '分别指定左右连接键。' },
          { type: 'single', question: 'pd.concat([a, b], axis=1) 的含义？', options: ['纵向拼接', '横向拼接', '相加', '相减'], answer: 1, explanation: 'axis=1 按列拼接。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 orders.csv 和 products.csv，按 商品ID 做左连接，打印 商品名称、数量、订单金额 的前 5 行。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\norders = pd.read_csv("/dataset/orders.csv")\nproducts = pd.read_csv("/dataset/products.csv")\nm = orders.merge(products, on="商品ID", how="left")\nprint(m[["商品名称","数量","订单金额"]].head())\n',
            checks: { stdoutContains: ['商品名称', '订单金额'], minDataFrameRows: 3 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p11',
    index: 11,
    title: '描述性统计、分位数与异常值',
    summary: 'describe、quantile、IQR 法识别异常值。',
    lessons: [
      {
        id: 'p11-l1',
        title: '11.1 统计分析与异常值剔除',
        intro: '基于 describe、quantile 查看数值分布，使用四分位距 (IQR) 检测并剔除异常值。',
        highlights: ['describe() 给出均值/分位数/标准差', 'quantile([0.25,0.5,0.75])', 'IQR = Q3-Q1', '正常区间 [Q1-1.5*IQR, Q3+1.5*IQR]'],
        exampleCode: demo.p11_1,
        practiceCode: `import pandas as pd
df = pd.read_csv('/dataset/users.csv')
# 练习：对 订单数 做 IQR 方法识别异常值，打印异常值行数和正常区间

`,
        answerCode: demo.p11_1,
        objectives: [
          { type: 'single', question: 'describe() 默认输出的分位数是？', options: ['0.1/0.5/0.9', '0.25/0.5/0.75', '0/0.5/1', '0.33/0.66'], answer: 1, explanation: '默认 25/50/75。' },
          { type: 'single', question: '中位数等于哪个分位数？', options: ['0.25', '0.5', '0.75', '1.0'], answer: 1, explanation: 'median = 0.5 quantile。' },
          { type: 'judge', question: 'IQR 是 Q3 与 Q1 的差值。', options: ['正确', '错误'], answer: 0, explanation: 'IQR = Q3 - Q1。' },
          { type: 'single', question: '异常值常用判断区间？', options: ['[均值-标准差, 均值+标准差]', '[Q1-1.5*IQR, Q3+1.5*IQR]', '[最小值, 最大值]', '[0, 1]'], answer: 1, explanation: '经典箱线图判别。' },
          { type: 'single', question: '筛选 df["x"] 在 [a,b] 内最简便？', options: ['df[(df.x>=a)&(df.x<=b)]', 'df.x.between(a, b)', '前面两者均可', 'df.in(a,b)'], answer: 2, explanation: '两种写法都常用。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 employees.csv，对 月薪 做 IQR 分析，打印正常区间和异常值员工姓名。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/employees.csv")\nq1, q3 = df["月薪"].quantile([0.25,0.75])\niqr = q3 - q1\nprint("正常区间:", q1-1.5*iqr, "~", q3+1.5*iqr)\no = df[(df["月薪"]<q1-1.5*iqr) | (df["月薪"]>q3+1.5*iqr)]\nprint("异常值员工:")\nprint(o["姓名"].to_string(index=False))\n',
            checks: { stdoutContains: ['正常区间', '员工'], minDataFrameRows: 0 },
            score: 10,
          },
        ],
      },
    ],
  },
  {
    id: 'p12',
    index: 12,
    title: '电商销售综合实战',
    summary: '完整分析流程：读入 → 清洗 → 多维分组 → 可视化。',
    lessons: [
      {
        id: 'p12-l1',
        title: '12.1 电商销售全流程',
        intro: '综合练习：读入 ecommerce.csv，去重、缺失检查、异常值过滤，再按平台、品类分析销售额，使用 matplotlib 出图。',
        highlights: ['完整分析流程：数据 → 清洗 → 分组 → 出图', 'matplotlib 支持中文绘图', '使用子图 subplots 组合展示'],
        exampleCode: demo.p12_1,
        practiceCode: `import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv('/dataset/ecommerce.csv')
# 练习：
# 1. 去重
# 2. 计算各平台退款金额占销售额比例
# 3. 绘制柱状图展示各平台退款比例

`,
        answerCode: demo.p12_1,
        objectives: [
          { type: 'single', question: '综合分析中第一步通常是？', options: ['绘图', '建模', '数据读取与质量检查', '输出报告'], answer: 2, explanation: '数据质量决定分析可信度。' },
          { type: 'single', question: 'plt.subplots(1,2) 产生？', options: ['一张图', '1 行 2 列的子图网格', '2 行 1 列', '空白'], answer: 1, explanation: '参数顺序是 (rows, cols)。' },
          { type: 'judge', question: 'drop_duplicates() 去重后得到的结果行数一定小于原表。', options: ['正确', '错误'], answer: 1, explanation: '若无重复则行数不变。' },
          { type: 'single', question: '在电商数据中，“退款金额/销售额” 通常用来衡量？', options: ['毛利率', '退款比例(退款率)', '复购率', '客单价'], answer: 1, explanation: '退款比例。' },
          { type: 'single', question: '绘制柱状图使用？', options: ['plot(kind="bar")', 'plot(kind="line")', 'plot(kind="scatter")', 'plot(kind="pie")'], answer: 0, explanation: '柱状图 kind="bar"。' },
        ],
        codeQuestions: [
          {
            instruction: '读取 ecommerce.csv，去重后，按 平台 分组统计 销售额 sum、退款金额 sum、退款比例 (退款金额/销售额)，并打印。',
            starterCode: 'import pandas as pd\n\n',
            referenceCode: 'import pandas as pd\ndf = pd.read_csv("/dataset/ecommerce.csv").drop_duplicates()\ns = df.groupby("平台")[["销售额","退款金额"]].sum()\ns["退款比例"] = (s["退款金额"]/s["销售额"]).round(3)\nprint(s)\n',
            checks: { stdoutContains: ['销售额', '退款金额', '退款比例', '平台'], minDataFrameRows: 2 },
            score: 10,
          },
        ],
      },
    ],
  },
];

export function findProjectByLessonId(lessonId: string): Project | undefined {
  for (const p of PROJECTS) {
    if (p.lessons.some((l) => l.id === lessonId)) return p;
  }
  return undefined;
}

export function findLesson(lessonId: string) {
  for (const p of PROJECTS) {
    for (const l of p.lessons) if (l.id === lessonId) return { project: p, lesson: l };
  }
  return undefined;
}

export function totalLessons(): number {
  return PROJECTS.reduce((s, p) => s + p.lessons.length, 0);
}
