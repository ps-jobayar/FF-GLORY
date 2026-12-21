(()=>{
document.querySelectorAll('[data-for]').forEach(box=>{
  const sel=document.getElementById(box.dataset.for),squad=box.dataset.for==='g-count';
  [...sel.options].forEach(o=>{
    const b=document.createElement('button');b.type='button';b.dataset.v=o.value;
    b.innerHTML=squad?`<b>${o.value}</b><small>${o.value==='1'?'Bot':'Bots'}</small>`:o.value;
    b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}))};
    box.append(b);
  });
  const sync=()=>[...box.children].forEach(b=>b.classList.toggle('on',b.dataset.v===sel.value));
  sel.addEventListener('change',sync);sync();
});
const $=id=>document.getElementById(id),bar=$('lm-bar-fill'),count=$('lm-gen-count');
const scene=document.createElement('div');scene.className='sc';
scene.innerHTML='<div class="sc-space"><u></u><u></u><img src="/assets/guild-emblem.png" alt=""><div class="sc-orbit"></div></div><b class="sc-pct">0%</b>';
document.querySelector('.lm-steps-box').prepend(scene);
const orbit=scene.querySelector('.sc-orbit');
const paint=()=>{
  const [done,total]=count.textContent.split('/').map(n=>parseInt(n)||0),n=Math.min(total||4,8);
  if(orbit.children.length!==n)orbit.innerHTML=Array.from({length:n},(_,i)=>`<span style="--a:${i*360/n}deg">${i+1}</span>`).join('');
  [...orbit.children].forEach((c,i)=>c.classList.toggle('ok',i<done));
  scene.lastChild.textContent=Math.round(parseFloat(bar.style.width)||0)+'%';
};
new MutationObserver(paint).observe(bar,{attributes:true,attributeFilter:['style']});
new MutationObserver(paint).observe(count,{childList:true,characterData:true,subtree:true});
paint();

const stats=document.querySelector('.zx-stats');
const m=document.createElement('section');m.className='gm';
m.innerHTML='<header><h3>Glory meter</h3><select aria-label="Guild"></select></header><div class="gm-body"><div class="gm-tube"><i></i></div><div class="gm-info"><b>0</b><small>Weekly glory</small><em></em><svg viewBox="0 0 200 60" preserveAspectRatio="none"><polyline/></svg></div></div><p></p>';
stats.after(m);
const q=x=>m.querySelector(x),pick=q('select'),seen={};let teams=[],shown=0,raf;
function draw(){
  const t=teams.find(x=>String(x.clan_id)===pick.value);
  if(!t){q('p').textContent='Launch a guild to see its glory rise here.';return}
  const v=Number(t.weekly_glory)||0,h=seen[t.clan_id],goal=Math.max(1000,10**Math.floor(Math.log10(v||1)))*Math.max(1,Math.ceil((v+1)/Math.max(1000,10**Math.floor(Math.log10(v||1)))));
  q('.gm-tube i').style.height=Math.min(100,v/goal*100)+'%';
  q('p').textContent=`Next mark: ${goal.toLocaleString()}`;
  const d=v-h[0];q('em').textContent=d>0?`▲ +${d.toLocaleString()} since you opened this page`:'Waiting for new glory';
  const lo=Math.min(...h),span=Math.max(...h)-lo||1;
  q('polyline').setAttribute('points',h.map((y,i)=>`${h.length>1?i/(h.length-1)*200:0},${55-(y-lo)/span*50}`).join(' '));
  cancelAnimationFrame(raf);const from=shown,start=performance.now();
  const step=now=>{const k=Math.min(1,(now-start)/900);shown=Math.round(from+(v-from)*k);q('b').textContent=shown.toLocaleString();if(k<1)raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);
}
pick.onchange=draw;
addEventListener('zbr:teams',e=>{
  teams=e.detail;const cur=pick.value;
  pick.replaceChildren(...teams.map(t=>new Option(t.clan_name||t.clan_id,t.clan_id)));
  if(teams.some(t=>String(t.clan_id)===cur))pick.value=cur;
  teams.forEach(t=>{const h=seen[t.clan_id]||=[];h.push(Number(t.weekly_glory)||0);if(h.length>40)h.splice(1,1)});
  draw();
});
draw();
})();
