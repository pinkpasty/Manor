// Checks loyalty and the things on your desk, for four kinds of boss. Run: node tests/firm.js
process.chdir(__dirname);
for(const f of 'engine tales breakins story cabinet premises drama lines play battle arms firm'.split(' '))require('../'+f+'.js');const A=G.A,P=G.PLAY,bad={},c={};const B=x=>bad[x]=(bad[x]||0)+1;
for(const style of ['kind','mean','ignore','random']){const L=[],left=[];for(let g=0;g<60;g++){const s=P.setup(G.fresh());s.ch=3;s.rank=2;s.b.hq=6;s.cash=4e5;s.reps=[];s.night=20;Object.keys(G.LT).slice(0,6).forEach(i=>s.lt[i]={lv:5,xp:0,kit:0,st:0});[22,18,17,19].forEach(i=>{s.d[i].o='me';s.d[i].biz=2});s.choice={orig:'out'};const n0=Object.keys(s.lt).length;
 if(style=='kind')['right|dougie','books|finch','muscle|stan','plan|nell'].forEach(x=>A.post(s,x));
 for(let n=0;n<60;n++){s.cash=Math.max(s.cash,2e5);const f=G.firm(s);for(const m of f.desk.slice()){c[m.k]=(c[m.k]||0)+1;const M=G.MATTERS[m.k],tx=[M.h(s,m),M.t(s,m)].concat(G.matterO(s,m).map(o=>o.l));if(tx.some(t=>!t||/undefined|NaN|null|\[object/.test(t)))B('text '+m.k+' '+tx.join('|'));if(style=='ignore')continue;const o=G.matterO(s,m).filter(o=>o.ok);const q=style=='kind'?o[0]:style=='mean'?o[o.length-1]:o[Math.floor(Math.random()*o.length)];const e=A.matter(s,m.id+'|'+q.i);if(e)B(e);if(!f.last.t||/undefined|NaN/.test(f.last.t))B('res '+m.k+f.last.t)}
  s.inc=[];s.ev=null;s.sc=null;s.reps=[];if(s.scn){while(G.speak(s)){const o=G.picks(s);G.reply?G.reply(s,0):0;s.scn=null}}s.scq=[];s.scn=null;s.heat=10;P.end(s);G.firmStats(s).forEach(q=>{if(!(q[1]>=0&&q[1]<=100)||/undefined|NaN/.test(q[2]))B('stat '+q)});Object.values(G.firm(s).loy).forEach(v=>{if(!(v>=0&&v<=100))B('loy'+v)})}
 L.push(...Object.values(s.firm.loy));left.push(n0-Object.keys(s.lt).length)}
 console.log(style.padEnd(7),'average loyalty',Math.round(L.reduce((a,b)=>a+b,0)/L.length),'left',left.reduce((a,b)=>a+b,0)/60,'lowest',Math.round(Math.min(...L)))}
console.log(c,'bad',bad);
