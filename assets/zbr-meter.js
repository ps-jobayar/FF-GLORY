(()=>{
const page=document.getElementById('page-meter');if(!page)return;
const fmt=n=>Number(n||0).toLocaleString('en-US');
const cmp=n=>{n=Number(n)||0;const a=Math.abs(n);return a>=1e9?(n/1e9).toFixed(2)+'B':a>=1e6?(n/1e6).toFixed(2)+'M':a>=1e5?(n/1e3).toFixed(1)+'K':fmt(n)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sgn=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n));
const cls=n=>n>0?'up':n<0?'dn':'fl';
const api=async(u,b)=>{try{const r=await fetch(u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{});return await r.json()}catch(e){return{ok:false,error:'Network error'}}};
const toast=(m,t)=>typeof window.toast==='function'&&window.toast(m,t);
const S={list:[],sel:null,range:'6h',metric:'w',type:'area',data:null,hover:-1,items:[],xs:[],busy:false,shown:0};
const RANGES={'1h':3600,'6h':21600,'24h':86400,'all':Infinity},BUCKET={'1h':60,'6h':300,'24h':900,'all':3600};

page.innerHTML=`<div class="mt">
<div class="mt-hero"><div><div class="mt-kicker"><span class="mt-live"></span>GLORY METER</div><h2>Live guild glory tracker</h2><p><span>Free</span><span>Unlimited guilds</span><span>No credits</span></p></div>
<form class="mt-add" autocomplete="off"><input name="id" inputmode="numeric" placeholder="Guild ID" maxlength="14" required><select name="rg"><option>BD</option><option>IND</option><option>ID</option><option>ME</option><option>PK</option><option>VN</option><option>TH</option><option>BR</option><option>NA</option></select><button type="submit"><i class="fa-solid fa-plus"></i>Track</button></form></div>
<div class="mt-watch"></div>
<section class="mt-panel" hidden>
<div class="mt-head"><div class="mt-title"><img src="/assets/guild-emblem.png" alt=""><div><h3></h3><small></small></div></div><div class="mt-price"><b>0</b><span></span></div></div>
<div class="mt-bar"><div class="mt-seg" data-k="range"><button data-v="1h">1H</button><button data-v="6h">6H</button><button data-v="24h">24H</button><button data-v="all">ALL</button></div>
<div class="mt-seg" data-k="metric"><button data-v="w">Weekly</button><button data-v="g">Total</button></div>
<div class="mt-seg" data-k="type"><button data-v="area"><i class="fa-solid fa-chart-area"></i> Line</button><button data-v="candle"><i class="fa-solid fa-chart-simple"></i> Candles</button></div></div>
<div class="mt-chart"><canvas></canvas><div class="mt-tip"></div><div class="mt-empty"><div><i class="fa-solid fa-chart-line"></i>Collecting live data…<br>The chart fills in as glory changes.</div></div></div>
<div class="mt-stats"></div><div class="mt-foot"><span class="mt-upd"></span><span>Auto-refresh every 12s</span></div>
</section><div class="mt-blank" hidden><i class="fa-solid fa-gauge-high"></i><b>Track any guild, free</b>Enter a Guild ID above to watch its glory move like a live market chart.</div></div>`;

const $=(s,r=page)=>r.querySelector(s),$$=(s,r=page)=>[...r.querySelectorAll(s)];
const cv=$('canvas'),ctx=cv.getContext('2d'),tip=$('.mt-tip'),panel=$('.mt-panel'),blank=$('.mt-blank');

function spark(a,up){if(!a||a.length<2)return'<svg viewBox="0 0 100 30" preserveAspectRatio="none"><line x1="0" y1="15" x2="100" y2="15" stroke="#2a3560" stroke-dasharray="3 3"/></svg>';
 const lo=Math.min(...a),sp=(Math.max(...a)-lo)||1,pts=a.map((y,i)=>`${i/(a.length-1)*100},${27-(y-lo)/sp*24}`).join(' ');
 const c=up>=0?'#22c55e':'#ef4444';return`<svg viewBox="0 0 100 30" preserveAspectRatio="none"><polygon points="0,30 ${pts} 100,30" fill="${c}" opacity=".12"/><polyline points="${pts}" fill="none" stroke="${c}" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>`}

function renderWatch(){
 const w=$('.mt-watch');
 w.innerHTML=S.list.map(i=>`<div class="mt-card${i.clan_id===S.sel?' on':''}" role="button" tabindex="0" data-id="${esc(i.clan_id)}"><b class="n">${esc(i.name)}</b><small>${esc(i.clan_id)} · ${esc(i.region)}</small><div class="v">${cmp(i.weekly)}</div><div class="c ${cls(i.d24)}">${i.d24>0?'▲':i.d24<0?'▼':'●'} ${sgn(i.d24)} <span class="fl">24h</span></div>${spark(i.spark,i.d24)}<button class="x" type="button" data-rm="${esc(i.clan_id)}" aria-label="Remove"><i class="fa-solid fa-xmark"></i></button></div>`).join('');
 panel.hidden=!S.list.length;blank.hidden=!!S.list.length;
}
$('.mt-watch').addEventListener('click',async e=>{
 const rm=e.target.closest('[data-rm]');
 if(rm){e.stopPropagation();const id=rm.dataset.rm;const r=await api('/api/meter/remove',{clan_id:id});if(r.ok){S.list=S.list.filter(x=>x.clan_id!==id);if(S.sel===id){S.sel=S.list[0]?.clan_id||null;S.data=null}renderWatch();if(S.sel)load();else draw()}return}
 const c=e.target.closest('.mt-card');if(c){S.sel=c.dataset.id;S.data=null;S.hover=-1;renderWatch();load();}
});
$('.mt-add').addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,btn=$('button',f),id=f.id.value.trim();if(!id)return;
 btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>Adding';
 const r=await api('/api/meter/add',{clan_id:id,region:f.rg.value});
 btn.disabled=false;btn.innerHTML='<i class="fa-solid fa-plus"></i>Track';
 if(!r.ok){toast(r.error||'Could not add guild','error');return}
 S.list.unshift(r.item);S.sel=r.item.clan_id;S.data=null;f.id.value='';renderWatch();toast('Guild added to meter','success');load();
});
$$('.mt-seg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S[g.dataset.k]=b.dataset.v;syncSeg();draw();paintHead()}));
function syncSeg(){$$('.mt-seg').forEach(g=>$$('button',g).forEach(b=>b.classList.toggle('on',b.dataset.v===S[g.dataset.k])))}

async function loadList(){const r=await api('/api/meter/list');if(!r.ok){if(r.error==='Not logged in')return;return}
 S.list=r.items;if(!S.sel||!S.list.some(x=>x.clan_id===S.sel))S.sel=S.list[0]?.clan_id||null;renderWatch()}
async function load(){
 if(!S.sel||S.busy)return;S.busy=true;const id=S.sel,it=S.list.find(x=>x.clan_id===id);
 const r=await api(`/api/meter/series?clan_id=${encodeURIComponent(id)}&region=${encodeURIComponent(it?.region||'BD')}`);S.busy=false;
 if(!r.ok||id!==S.sel)return;S.data=r;
 if(it){it.name=r.info.clan_name;it.weekly=r.info.weekly_glory||it.weekly;it.total=r.info.total_glory||it.total;renderWatch()}
 draw();paintHead();
}
const metricIdx=()=>S.metric==='w'?1:2;
function seriesPts(){const d=S.data;if(!d)return[];const now=d.now||Date.now()/1000,sp=RANGES[S.range],i=metricIdx();
 return d.points.filter(p=>now-p[0]<=sp&&p[i]>0).map(p=>({t:p[0],v:p[i]}))}
function buildItems(){const p=seriesPts();
 if(S.type!=='candle')return p.map(x=>({t:x.t,o:x.v,h:x.v,l:x.v,c:x.v}));
 const bk=BUCKET[S.range],m=new Map();
 p.forEach(x=>{const k=Math.floor(x.t/bk);const c=m.get(k);if(!c)m.set(k,{t:k*bk,o:x.v,h:x.v,l:x.v,c:x.v});else{c.h=Math.max(c.h,x.v);c.l=Math.min(c.l,x.v);c.c=x.v}});
 return[...m.values()]}
function paintHead(){const d=S.data;if(!d)return;const p=seriesPts(),i=d.info;
 $('.mt-title h3').textContent=i.clan_name;$('.mt-title small').textContent=`ID ${i.clan_id} · ${i.region}${i.level?' · Lv '+i.level:''}`;
 const cur=p.length?p[p.length-1].v:(S.metric==='w'?i.weekly_glory:i.total_glory),first=p.length?p[0].v:cur,ch=cur-first,pc=first?ch/first*100:0;
 const pb=$('.mt-price b');animateNum(pb,cur);
 const sp=$('.mt-price span');sp.className=cls(ch);sp.textContent=`${ch>0?'▲':ch<0?'▼':'●'} ${sgn(ch)} (${pc.toFixed(2)}%) · ${S.range.toUpperCase()}`;
 const v=p.map(x=>x.v),hi=v.length?Math.max(...v):cur,lo=v.length?Math.min(...v):cur,hrs=p.length>1?(p[p.length-1].t-p[0].t)/3600:0,rate=hrs>=0.01?ch/hrs:0;
 $('.mt-stats').innerHTML=[['Weekly glory',fmt(i.weekly_glory)],['Total glory',fmt(i.total_glory)],[`Gain (${S.range.toUpperCase()})`,`<span class="${cls(ch)}">${sgn(ch)}</span>`],['Rate / hour',`<span class="${cls(rate)}">${sgn(Math.round(rate))}</span>`],['High',fmt(hi)],['Low',fmt(lo)],['Members',i.member_count?`${i.member_count}/${i.capacity||'—'}`:'—'],['Samples',fmt(p.length)]].map(([a,b])=>`<div class="mt-stat"><small>${a}</small><b>${b}</b></div>`).join('');
 $('.mt-upd').textContent=i.updated_at?'Last sync '+new Date(i.updated_at*1000).toLocaleTimeString():'Waiting for first sync';
}
let raf;function animateNum(el,to){cancelAnimationFrame(raf);const from=S.shown,t0=performance.now();const st=n=>{const k=Math.min(1,(n-t0)/700);S.shown=Math.round(from+(to-from)*k);el.textContent=fmt(S.shown);if(k<1)raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)}

const tfmt=(t,all)=>{const d=new Date(t*1000),p=n=>String(n).padStart(2,'0');return(all?`${p(d.getDate())}/${p(d.getMonth()+1)} `:'')+`${p(d.getHours())}:${p(d.getMinutes())}`};
function draw(){
 const W=cv.clientWidth,H=cv.clientHeight,dpr=window.devicePixelRatio||1;if(!W||!H)return;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const empty=$('.mt-empty');const items=S.data?buildItems():[];S.items=items;S.xs=[];
 empty.style.display=items.length?'none':'grid';if(!items.length)return;
 const pl=10,pr=70,pt=16,pb=28,cw=W-pl-pr,chh=H-pt-pb,candle=S.type==='candle';
 let lo=Math.min(...items.map(i=>i.l)),hi=Math.max(...items.map(i=>i.h));if(hi===lo){hi+=Math.max(1,hi*.001);lo-=Math.max(1,lo*.001)}
 const pad=(hi-lo)*.14;lo-=pad;hi+=pad;const Y=v=>pt+(1-(v-lo)/(hi-lo))*chh;
 const t0=items[0].t,t1=items[items.length-1].t,n=items.length;
 const X=(it,i)=>candle?pl+(i+.5)*(cw/n):(t1===t0?pl+cw/2:pl+(it.t-t0)/(t1-t0)*cw*.97+cw*.015);
 items.forEach((it,i)=>S.xs.push(X(it,i)));
 ctx.font='11px Inter,sans-serif';ctx.textBaseline='middle';
 for(let g=0;g<=5;g++){const v=lo+(hi-lo)*g/5,y=Y(v);ctx.strokeStyle='rgba(120,140,200,.10)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pl,y);ctx.lineTo(W-pr,y);ctx.stroke();ctx.fillStyle='#6f7ba3';ctx.textAlign='left';ctx.fillText(cmp(Math.round(v)),W-pr+8,y)}
 const all=S.range==='all'||S.range==='24h';ctx.textAlign='center';ctx.textBaseline='alphabetic';
 for(let g=0;g<=4;g++){const x=pl+cw*(g/4)*.97+cw*.015,tt=t0+(t1-t0)*(g/4);ctx.strokeStyle='rgba(120,140,200,.06)';ctx.beginPath();ctx.moveTo(x,pt);ctx.lineTo(x,pt+chh);ctx.stroke();
  const idx=candle?Math.min(n-1,Math.round(g/4*(n-1))):null;const lt=candle?items[idx].t:tt;ctx.fillStyle='#6f7ba3';ctx.fillText(tfmt(lt,all),Math.min(W-pr-24,Math.max(pl+24,candle?S.xs[idx]:x)),H-8)}
 const up=items[items.length-1].c>=items[0].o,col=up?'#22c55e':'#ef4444';
 if(!candle){
  if(n>1){const g=ctx.createLinearGradient(0,pt,0,pt+chh);g.addColorStop(0,up?'rgba(34,197,94,.32)':'rgba(239,68,68,.32)');g.addColorStop(1,'rgba(10,14,26,0)');
   ctx.beginPath();items.forEach((it,i)=>{const x=S.xs[i],y=Y(it.c);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.lineTo(S.xs[n-1],pt+chh);ctx.lineTo(S.xs[0],pt+chh);ctx.closePath();ctx.fillStyle=g;ctx.fill();
   ctx.beginPath();items.forEach((it,i)=>{const x=S.xs[i],y=Y(it.c);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.shadowColor=col;ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0}
  const lx=S.xs[n-1],ly=Y(items[n-1].c);ctx.fillStyle=col;ctx.beginPath();ctx.arc(lx,ly,4,0,7);ctx.fill();ctx.strokeStyle=col+'55';ctx.lineWidth=6;ctx.beginPath();ctx.arc(lx,ly,7,0,7);ctx.stroke();
 }else{
  const bw=Math.max(2,Math.min(22,cw/n*.66));
  items.forEach((it,i)=>{const x=S.xs[i],u=it.c>=it.o,c=u?'#22c55e':'#ef4444',yo=Y(it.o),yc=Y(it.c);ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,Y(it.h));ctx.lineTo(x,Y(it.l));ctx.stroke();ctx.fillRect(x-bw/2,Math.min(yo,yc),bw,Math.max(2,Math.abs(yc-yo)))});
 }
 const last=items[n-1].c,ly=Y(last);ctx.setLineDash([4,4]);ctx.strokeStyle=col+'aa';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pl,ly);ctx.lineTo(W-pr,ly);ctx.stroke();ctx.setLineDash([]);
 tag(W-pr+2,ly,cmp(last),col,W);
 if(S.hover>=0&&S.hover<n){const it=items[S.hover],x=S.xs[S.hover],y=Y(it.c);ctx.strokeStyle='rgba(165,180,252,.45)';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(x,pt);ctx.lineTo(x,pt+chh);ctx.moveTo(pl,y);ctx.lineTo(W-pr,y);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill();tag(W-pr+2,y,cmp(it.c),'#4f46e5',W);
  const L=candle?`<i>O</i> ${fmt(it.o)}  <i>H</i> ${fmt(it.h)}<br><i>L</i> ${fmt(it.l)}  <i>C</i> ${fmt(it.c)}`:'';
  tip.innerHTML=`<i>${tfmt(it.t,true)}</i><b>${fmt(it.c)}</b>${L}`;tip.style.display='block';
  const tw=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(W-tw-6,x+14>W-tw-6?x-tw-14:x+14))+'px';tip.style.top=Math.max(6,Math.min(H-tip.offsetHeight-6,y-30))+'px';
 }else tip.style.display='none';
}
function tag(x,y,t,c,W){ctx.font='700 11px Inter,sans-serif';const w=Math.min(66,ctx.measureText(t).width+12);ctx.fillStyle=c;ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y-10,w,20,5):ctx.rect(x,y-10,w,20);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,x+6,y+.5)}
const pick=e=>{if(!S.xs.length)return;const r=cv.getBoundingClientRect(),x=(e.touches?e.touches[0].clientX:e.clientX)-r.left;let b=0,bd=1e9;S.xs.forEach((v,i)=>{const d=Math.abs(v-x);if(d<bd){bd=d;b=i}});if(b!==S.hover){S.hover=b;draw()}};
cv.addEventListener('pointermove',pick);cv.addEventListener('pointerdown',pick);
cv.addEventListener('pointerleave',()=>{S.hover=-1;draw()});
new ResizeObserver(()=>draw()).observe(cv);

let tm1,tm2;
function open(){syncSeg();loadList().then(()=>{if(S.sel)load()});clearInterval(tm1);clearInterval(tm2);tm1=setInterval(()=>{if(page.classList.contains('active')&&!document.hidden)load()},12000);tm2=setInterval(()=>{if(page.classList.contains('active')&&!document.hidden)loadList()},45000)}
let was=false;new MutationObserver(()=>{const a=page.classList.contains('active');if(a&&!was)open();if(!a&&was){clearInterval(tm1);clearInterval(tm2)}was=a}).observe(page,{attributes:true,attributeFilter:['class']});
syncSeg();renderWatch();
})();
