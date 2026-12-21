(()=>{
const TG='https://t.me/JOBAYAR_AHMED';
const tg=`<a class="zbr-tg" href="${TG}" target="_blank" rel="noopener"><i class="fa-brands fa-telegram"></i>@JOBAYAR_AHMED</a>`;
const foot=document.createElement('footer');foot.className='zbr-foot';foot.innerHTML=tg;
const host=document.querySelector('.shell,.wrap')||document.querySelector('.card');
if(!host)document.body.append(foot);else if(host.matches('.card'))host.append(foot);else host.after(foot);
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button,.btn');if(!b||b.disabled)return;
  const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)/2,s=document.createElement('span');
  s.className='zbr-ripple';
  s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  b.append(s);setTimeout(()=>s.remove(),600);
});
let seen=false;try{seen=sessionStorage.getItem('zbrWelcome')}catch{}
if(!seen){
  const p=document.createElement('div');p.className='zbr-pop';
  p.innerHTML=`<div class="zbr-box" role="dialog" aria-modal="true" aria-label="ZBR GLORY"><i class="fa-solid fa-crown"></i><h3>Welcome to ZBR GLORY</h3><p>Need help? Message us on Telegram.</p>${tg}<button type="button">Get started</button></div>`;
  document.body.append(p);
  const close=()=>{p.remove();try{sessionStorage.setItem('zbrWelcome','1')}catch{}};
  p.querySelector('button').onclick=close;
  p.onclick=e=>{if(e.target===p)close()};
  addEventListener('keydown',e=>{if(e.key==='Escape')close()});
}
})();
