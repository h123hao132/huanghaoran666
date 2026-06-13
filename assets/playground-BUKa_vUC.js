import{l as _,n as S,v as T,j as s,A as k,C as x,a as f,T as R,B as p,w as g,d as h,b as w,o as A}from"./index-C7YvJCsO.js";import{b as t}from"./router-BRmiUzQr.js";import{C as z,R as B}from"./result-panel-DWhOmlsv.js";const l={pandas:`import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
print("销售数据总金额：", df['金额'].sum())
print(df.head())
`,group:`import pandas as pd
df = pd.read_csv('/dataset/sales.csv')
by_prod = df.groupby('产品')['金额'].sum().sort_values(ascending=False)
print("各产品总金额：")
print(by_prod)
`,plot:`import pandas as pd
import matplotlib.pyplot as plt
plt.rcParams['font.sans-serif'] = ['DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False

df = pd.read_csv('/dataset/sales.csv')
by = df.groupby('产品')['销量'].sum()
fig, ax = plt.subplots(figsize=(7, 4))
by.plot(kind='bar', ax=ax, color='#165DFF')
ax.set_title('各产品销量汇总')
ax.set_ylabel('销量')
plt.tight_layout()
`,blank:`# 你可以在这里自由编写 Pandas 代码
# 内置数据集路径：/dataset/sales.csv, /dataset/users.csv 等
import pandas as pd
print("Hello Pandas!")
`},b=[{id:"t1",name:"示例 1 - 读取数据",code:l.pandas},{id:"t2",name:"示例 2 - 分组聚合",code:l.group},{id:"t3",name:"示例 3 - 绘图",code:l.plot},{id:"t4",name:"自由编辑",code:l.blank}];function O(){const{theme:j}=_(),m=S(),r=m.stage==="ready",[d,y]=t.useState("t1"),[v,D]=t.useState(b),[n,o]=t.useState(()=>{const a={};for(const e of b)a[e.id]=e.code;return a}),[N,i]=t.useState(null),[c,u]=t.useState(!1);t.useEffect(()=>{(async()=>{const a=await T("playground-all");if(a)try{const e=JSON.parse(a);e&&typeof e=="object"&&o(P=>({...P,...e}))}catch{}})()},[]);const C=async()=>{if(r){u(!0),i(null);try{const a=await A(n[d]);i(a)}catch(a){i({success:!1,logs:[],errors:["执行失败："+(a?.message||String(a))],dataframes:[],images:[],textResults:[],duration:0,timedOut:!1})}finally{u(!1),g("playground-all",JSON.stringify(n))}}};return s.jsxs("div",{className:"flex flex-col gap-4",children:[s.jsxs("section",{children:[s.jsx("h1",{className:"text-2xl sm:text-3xl font-bold",children:"🧪 代码编辑器"}),s.jsx("p",{className:"mt-2 text-sm text-muted-foreground",children:"浏览器内运行完整 Python + Pandas + NumPy + Matplotlib；代码草稿在浏览器本地自动保存，离线可继续使用。"})]}),!r&&s.jsxs(k,{variant:"warning",children:["Pyodide 运行环境加载中：",m.message," · 首次进入需要下载约 10MB + 的运行时，之后会缓存到本地，离线也能使用。"]}),s.jsxs(x,{children:[s.jsx(f,{children:s.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[s.jsx(R,{value:d,onChange:y,tabs:v.map(a=>({value:a.id,label:a.name}))}),s.jsxs("div",{className:"ml-auto flex flex-wrap gap-2",children:[s.jsx(p,{size:"sm",variant:"outline",onClick:()=>o(a=>({...a,[d]:""})),children:"清空"}),s.jsx(p,{size:"sm",variant:"outline",onClick:()=>g("playground-all",JSON.stringify(n)),children:"保存草稿"}),s.jsx(p,{size:"sm",variant:"primary",disabled:!r||c,onClick:C,children:c?"运行中...":"▶ 运行代码"})]})]})}),s.jsxs(h,{className:"flex flex-col gap-4",children:[s.jsx(z,{value:n[d]||"",onChange:a=>o(e=>({...e,[d]:a})),minHeight:320,theme:j==="dark"?"dark":"light",placeholder:"编写 Python 代码，可直接 import pandas as pd，并使用 /dataset/xxx.csv 读取内置数据集"}),s.jsx(B,{result:N,running:c})]})]}),s.jsxs(x,{children:[s.jsx(f,{children:s.jsx(w,{className:"text-base",children:"💡 使用提示"})}),s.jsxs(h,{className:"text-sm text-muted-foreground space-y-2",children:[s.jsxs("p",{children:["• 运行环境已内置 ",s.jsx("code",{className:"bg-muted px-1 rounded",children:"pandas"}),"、",s.jsx("code",{className:"bg-muted px-1 rounded",children:"numpy"}),"、",s.jsx("code",{className:"bg-muted px-1 rounded",children:"matplotlib"}),"，无需 ",s.jsx("code",{className:"bg-muted px-1 rounded",children:"pip install"}),"。"]}),s.jsxs("p",{children:["• 所有内置数据集均可直接读取：",s.jsx("code",{className:"bg-muted px-1 rounded",children:'pd.read_csv("/dataset/sales.csv")'}),"。"]}),s.jsx("p",{children:"• 单个代码块设置了 15 秒超时保护，避免死循环卡死页面。"}),s.jsx("p",{children:"• 在课程学习页的示例代码，会自动填充到对应课程的代码区；这里的 Playground 不影响课程进度。"})]})]})]})}export{O as default};
