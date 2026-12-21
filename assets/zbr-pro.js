(()=>{
const $=(s,r=document)=>r.querySelector(s),TG='https://t.me/JOBAYAR_AHMED';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=n=>`<i class="fa-solid fa-${n}"></i>`;
const say=(m,t='info')=>typeof toast==='function'&&toast(m,t);
const get=async u=>(await fetch(u)).json();
const saved=()=>{try{return JSON.parse(localStorage.getItem('zbrGuilds'))||[]}catch{return[]}};
const store=v=>{try{localStorage.setItem('zbrGuilds',JSON.stringify(v))}catch{}};
let teams=[],last=null;
$('.zbr-foot')?.remove();
function sheet(title,html){
  $('.zx-sheet')?.remove();
  const d=document.createElement('div');d.className='zx-sheet';
  d.innerHTML=`<div role="dialog" aria-modal="true"><header><h3>${title}</h3><button type="button" data-x aria-label="Close">${ic('xmark')}</button></header>${html}</div>`;
  d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]'))d.remove()};
  document.body.append(d);return d;
}
const goForm=(id,region)=>{
  $('.nav-btn[data-tab="home"]').click();
  if(id)$('#g-clan').value=id;
  if(region)$('#g-region').value=region;
  $('#g-region').dispatchEvent(new Event('change'));
  $('#g-clan').scrollIntoView({behavior:'smooth',block:'center'});
};
const acts={
  launch:()=>goForm(),
  lookup(){
    const d=sheet('Find guild',`<input id="zx-id" inputmode="numeric" placeholder="Guild ID" value="${esc($('#g-clan').value)}"><button type="button" class="zx-main" id="zx-go">${ic('magnifying-glass')} Search</button><div id="zx-out"></div>`);
    $('#zx-go',d).onclick=async()=>{
      const id=$('#zx-id',d).value.trim(),out=$('#zx-out',d),reg=$('#g-region').value;
      if(!/^\d{5,20}$/.test(id))return void(out.textContent='Enter a valid Guild ID.');
      out.textContent='Searching...';
      try{
        const r=await get(`/api/clan/info?clan_id=${id}&region=${encodeURIComponent(reg)}`),c=r.data||r.clan||r;
        if(r.ok===false||!c.clan_name)return void(out.textContent=r.error||'Guild not found.');
        out.innerHTML=`<p><b>${esc(c.clan_name)}</b><br>Level ${esc(c.level)} · Member ${esc(c.member_count)}/${esc(c.capacity)}<br>Total glory ${esc(c.total_glory??'—')}</p><button type="button" class="zx-main" id="zx-use">Use this guild</button><button type="button" id="zx-save">${ic('star')} Save guild</button>`;
        $('#zx-use',d).onclick=()=>{d.remove();goForm(id,reg)};
        $('#zx-save',d).onclick=()=>{store([{id,reg,name:c.clan_name},...saved().filter(g=>g.id!==id)].slice(0,20));say('Guild saved','success')};
      }catch{out.textContent='No response from the server.'}
    };
  },
  saved(){
    const l=saved();
    const d=sheet('Saved guilds',l.length?l.map((g,i)=>`<div class="zx-row"><button type="button" data-use="${i}"><b>${esc(g.name)}</b><small>${esc(g.id)} · ${esc(g.reg)}</small></button><button type="button" data-del="${i}" aria-label="Delete">${ic('trash')}</button></div>`).join(''):'<p>No saved guilds yet. Save one from “Find guild”.</p>');
    d.addEventListener('click',e=>{
      const u=e.target.closest('[data-use]'),x=e.target.closest('[data-del]');
      if(u){const g=l[u.dataset.use];d.remove();goForm(g.id,g.reg)}
      if(x){l.splice(x.dataset.del,1);store(l);acts.saved()}
    });
  },
  async csv(){
    try{
      const h=(await get('/api/user/history')).history||[];
      if(!h.length)return say('History is empty');
      const keys=[...new Set(h.flatMap(Object.keys))].filter(k=>!/pass|token/i.test(k));
      const q=v=>{let s=typeof v==='object'?JSON.stringify(v):String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[keys,...h.map(r=>keys.map(k=>r[k]))].map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));
      a.download='zbr-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }catch{say('Export failed','error')}
  },
  async copy(){
    const t=teams.map(t=>`${t.clan_name} (${t.clan_id}): weekly ${t.weekly_glory||0}, total ${t.total_glory||0}`).join('\n');
    if(!t)return say('No active guilds');
    try{await navigator.clipboard.writeText('ZBR GLORY\n'+t);say('Report copied','success')}
    catch{sheet('Report',`<textarea rows="6">${esc(t)}</textarea>`)}
  },
  help:()=>sheet('How it works',`<ol><li>Redeem a coupon to add credits.</li><li>Find your guild and confirm the ID.</li><li>Choose the bot count and tap Launch (1 bot = 1 credit).</li></ol>`),
  support:()=>sheet('Support',`<a class="zx-main" href="${TG}" target="_blank" rel="noopener"><i class="fa-brands fa-telegram"></i> @JOBAYAR_AHMED</a><button type="button" data-a="help">${ic('circle-question')} Help</button><button type="button" data-a="refresh">${ic('rotate')} Refresh</button>`),
  refresh(){$('.zx-sheet')?.remove();manualRefresh();stats()},
  coupon:()=>$('.nav-btn[data-tab="coupons"]').click()
};
document.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a)acts[a.dataset.a]()});

const home=$('#g-clan').closest('.tab-page')||$('.shell');
const hero=document.createElement('section');hero.className='zx-hero';
const tile=(a,i,t)=>`<button type="button" data-a="${a}"><span>${ic(i)}</span>${t}</button>`;
hero.innerHTML=`<div class="zx-bal"><p>Hi, <b id="zx-name">…</b></p><small>Available credits</small><strong id="zx-cr">—</strong><div><button type="button" class="zx-main" data-a="launch">${ic('bolt')} New guild</button><button type="button" data-a="coupon">${ic('plus')} Add credits</button></div></div>
<div class="zx-stats">${['Guild','Bot','Weekly glory','Total gained'].map((t,i)=>`<div><b id="zx-s${i}">—</b><small>${t}</small></div>`).join('')}</div>
<div class="zx-grid">${tile('lookup','magnifying-glass','Find guild')+tile('saved','star','Saved')+tile('csv','file-csv','History CSV')+tile('copy','copy','Copy report')+tile('help','circle-question','Help')+tile('support','headset','Support')}</div>`;
home.prepend(hero);

async function stats(){
  try{
    const[m,t]=await Promise.all([get('/api/auth/me'),get('/api/teams')]);
    if(m.ok){$('#zx-name').textContent=m.username;$('#zx-cr').textContent=m.credits}
    if(!t.ok)return;
    teams=t.teams||[];
    dispatchEvent(new CustomEvent('zbr:teams',{detail:teams}));
    const sum=f=>teams.reduce((n,x)=>n+(Number(f(x))||0),0),gain=sum(x=>x.total_gained);
    [teams.length,sum(x=>x.bots?.length),sum(x=>x.weekly_glory),gain].forEach((v,i)=>$('#zx-s'+i).textContent=v.toLocaleString());
    if(last!==null&&gain>last)say(`+${gain-last} glory added`,'success');
    last=gain;
  }catch{}
}
setTimeout(stats);setInterval(()=>document.hidden||stats(),8000);

let ok=false;
document.addEventListener('click',e=>{
  const b=e.target.closest('#launch-btn');
  if(!b||ok||b.disabled||b.classList.contains('insufficient'))return;
  const id=$('#g-clan').value.trim();if(!id)return;
  e.stopPropagation();e.preventDefault();
  const n=$('#g-count').value,d=sheet('Confirm launch',`<p>Guild ID: <b>${esc(id)}</b><br>Region: <b>${esc($('#g-region').value)}</b><br>Bot: <b>${esc(n)}</b> · Cost <b>${esc(n)} credit</b></p><button type="button" class="zx-main" id="zx-ok">${ic('bolt')} Launch now</button><button type="button" data-x>Cancel</button>`);
  $('#zx-ok',d).onclick=()=>{d.remove();ok=true;b.click();ok=false};
},true);

const nav=$('.nav'),mid=document.createElement('button');
mid.type='button';mid.className='zx-mid';mid.dataset.a='launch';mid.setAttribute('aria-label','New guild');mid.innerHTML=ic('bolt');
nav.insertBefore(mid,nav.children[2]);
const fab=document.createElement('button');fab.type='button';fab.className='zx-fab';fab.dataset.a='support';fab.setAttribute('aria-label','Support');fab.innerHTML=ic('headset');
document.body.append(fab);
})();
