(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const sel='.card,.panel,.stat,.stat-box,.zx-bal,.zx-stats>div,.zx-grid>button';
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}));
document.querySelectorAll(sel).forEach(el=>{el.classList.add('zv');io.observe(el)});
const reset=()=>document.querySelectorAll('[data-tilt]').forEach(el=>{el.style.transform='';delete el.dataset.tilt});
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.zx-bal,.zx-stats>div,.zx-grid>button,.stat,.stat-box');if(!el)return;
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  el.dataset.tilt=1;el.style.transform=`perspective(500px) rotateX(${-y*16}deg) rotateY(${x*16}deg) scale(.97)`;
});
['pointerup','pointercancel','scroll'].forEach(n=>addEventListener(n,reset,{passive:true}));
})();
