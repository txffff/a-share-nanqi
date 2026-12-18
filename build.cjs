const fs=require('fs');process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8'),daily=JSON.parse(fs.readFileSync('daily.json')).slice(1),last=daily.at(-1),data={};
const safe=s=>String(s??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function panel(local){return `<style>.fresh{border:1px solid #c6d7d3;background:#f7faf9;color:#193e3a;padding:18px;border-radius:16px;margin:16px 0}.fresh h2{margin:0 0 8px;font-size:20px;color:#184d47}.fresh p{font-size:13px;line-height:1.7;margin:8px 0}.fresh table{width:100%;min-width:670px;white-space:nowrap;border-collapse:collapse}.fresh td,.fresh th{padding:7px 10px;text-align:right;color:#224840;background:transparent;font-size:13px;border-bottom:1px solid #dae5e2}.fresh tr:first-child td{font-weight:700;background:#e0eeea}.fresh button{background:#205a53;color:white;padding:7px 12px;border-radius:8px;cursor:pointer}.fresh summary{cursor:pointer}.fresh select{color:#184d47;background:white;padding:5px}</style>
<section class="fresh"><h2>沪深行情 · ${safe(last.date)}</h2><p>上证指数 ${last.sh.toFixed(2)}　深证成指 ${last.sz.toFixed(2)}　沪深成交额 ${last.amount.toLocaleString('zh-CN')} 亿元</p>
<div class="cyclebar"><button id="writeCycle">填写情绪周期</button><strong id="latestCycle"></strong></div><details><summary>收盘明细 · ${daily.length} 个交易日</summary><div style="overflow:auto;max-height:315px"><table><thead><tr>${['日期','上证指数','深证成指','成交额（亿）','涨停','跌停','最高板','最高板个股','情绪周期'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${[...daily].reverse().map(x=>'<tr>'+[x.date,x.sh.toFixed(2),x.sz.toFixed(2),x.amount.toFixed(2),x.up,x.down,x.height,x.leaders].map(y=>'<td>'+safe(y)+'</td>').join('')+'<td><button class="dayCycle" data-day="'+safe(x.date)+'">填写</button></td></tr>').join('')}</tbody></table></div></details>
<p>东方财富日线及涨跌停池，上证收盘点位经腾讯行情核对。涨跌停按代码去重并排除 ST，统计范围与原版有差异。缺失值以 — 表示。</p>
${local?'<p>本地编辑 · 点击下方「情绪周期」填写记录，核心股名单可在「核心股风向标」中管理。仅保存在当前浏览器和文件路径下。</p><button id="exportLocal">导出手工记录</button>':''}
</section><h2 style="font-size:18px">历史指标 · 截至 2026-12-09</h2><p style="font-size:13px">以下温度、强度、矩阵和图表为历史快照。</p>`}
let base=read('template.html').replace(/<footer>.*?<\/footer>/,'<footer>收盘行情和原版复盘分别标注日期。</footer>').replace('数据日期','历史指标日期');
if(process.argv.includes('--public')){for(let p of ['index.html','dashboard.html'])fs.writeFileSync(p,base.replace('</header>',()=>'</header>'+panel(false)));process.exit()}

