const fs=require('node:fs'),path=require('node:path');process.chdir(__dirname);
function complete(row) {
  return row && [row.up,row.down,row.height].every(Number.isFinite) && !!row.leaders;
}
async function get(url){for(let i=0;i<4;i++)try{const r=await fetch(url,{signal:AbortSignal.timeout(12000)});if(r.ok)return await r.json()}catch{}throw Error('行情连接失败 '+url.split('?')[0])}
const old=JSON.parse(fs.readFileSync('daily.json')), start=old.find(row=>!complete(row))?.date||old.at(-2).date, startNum=start.replaceAll('-','');
const today=new Date(Date.now()+28800000).toISOString().slice(0,10),end=today.replaceAll('-','');
async function index(code){let r=await get('https://push2his.eastmoney.com/api/qt/stock/kline/get?secid='+code+'&klt=101&fqt=0&beg='+startNum+'&end='+end+'&fields1=f1,f2&fields2=f51,f52,f53,f54,f55,f56,f57');return r.data.klines.map(x=>x.split(','))}
async function pool(d,k){let a=(await get('https://push2ex.eastmoney.com/getTopic'+k+'Pool?ut=7eea3edcaed734bea9cbfc24409ed989&dpt=wz.ztzt&Pageindex=0&pagesize=1000&sort='+(k==='ZT'?'fbt:asc':'fund:asc')+'&date='+d.replaceAll('-',''))).data;if(!a||!a.pool?.length||a.tc!==a.pool.length)throw Error('样本不完整');return [...new Map(a.pool.map(i=>[i.c,i])).values()].filter(i=>!/^S?\*?ST/i.test(i.n))}
async function main(){let [sh,sz,tx]=await Promise.all([index('1.000001'),index('0.399001'),get('https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param=sh000001,day,'+start+','+today+',320,qfq')]);let rows=new Map(old.map(x=>[x.date,x]));
const clock=new Date(Date.now()+28800000).toISOString().slice(11,16);
if(clock<'15:15')sh=sh.filter(a=>a[0]<today);
if(!sh.length || sh.at(-1)[0]<old.at(-1).date || sh.at(-1)[0]>today)throw Error('数据源日期异常，保留原有行情');
for(let [i,a] of sh.entries()){let date=a[0],b=sz.find(x=>x[0]===date),t=tx.data.sh000001.day.find(x=>x[0]===date);if(!b||!t||!(+a[2]>0&&+b[2]>0)||+a[2]!==+t[2]||!(+a[6]>0&&+b[6]>0))throw Error('指数核验失败 '+date);if(rows.has(date)&&date<old.at(-1).date&&complete(rows.get(date)))continue;
if(rows.get(date)?.source)continue;
let x={date,sh:+a[2],sz:+b[2],amount:+((+a[6]+ +b[6])/1e8).toFixed(2)};try{let [u,v]=await Promise.all([pool(date,'ZT'),pool(date,'DT')]);let height=Math.max(...u.map(i=>i.lbc));if(height>0&&u.every(i=>i.zdp>0)&&v.every(i=>i.zdp<0))Object.assign(x,{up:u.length,down:v.length,height,leaders:u.filter(i=>i.lbc===height).map(i=>i.n).join('、')})}catch(e){console.warn(date,e.message)}if(!complete(x)){console.warn(date,"涨跌停池校验失败，后续将回查");if(complete(rows.get(date)))continue;}rows.set(date,x);console.log(x)}
let result=[...rows.values()].sort((a,b)=>a.date.localeCompare(b.date));if(result.length<2||result.at(-1).date!==sh.at(-1)[0])throw Error('行情未通过检查');fs.writeFileSync('daily.tmp',JSON.stringify(result));fs.renameSync('daily.tmp','daily.json')}
main().catch(e=>{console.error(e);process.exitCode=1})

