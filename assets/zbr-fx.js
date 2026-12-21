(function(){
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=document.createElement('canvas');c.id='zfx';document.body.prepend(c);
const g=document.createElement('div');g.id='zglow';document.body.appendChild(g);
const x=c.getContext('2d');let W,H,P=[];
function rs(){W=c.width=innerWidth;H=c.height=innerHeight;P=Array.from({length:Math.min(90,W/14|0)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.4,vy:-(Math.random()*.4+.1),vx:(Math.random()-.5)*.2,h:Math.random()<.6?45:265}))}
rs();addEventListener('resize',rs);
(function f(){x.clearRect(0,0,W,H);for(const p of P){p.y+=p.vy;p.x+=p.vx;if(p.y<-5){p.y=H+5;p.x=Math.random()*W}x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fillStyle=`hsla(${p.h},100%,70%,.7)`;x.shadowBlur=10;x.shadowColor=`hsl(${p.h},100%,60%)`;x.fill()}if(!rm)requestAnimationFrame(f)})();
addEventListener('pointermove',e=>{g.style.opacity=1;g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'});
addEventListener('pointerleave',()=>g.style.opacity=0);
addEventListener('pointerdown',e=>{
 const b=e.target.closest('button,.btn,.nav-btn,a');
 if(b){const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='zrip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(s);setTimeout(()=>s.remove(),700)}
 if(rm)return;for(let i=0;i<8;i++){const s=document.createElement('i');s.className='zspark';const a=Math.random()*6.28,d=20+Math.random()*30;s.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;document.body.appendChild(s);setTimeout(()=>s.remove(),700)}
});
// 3D tilt on cards
document.addEventListener('pointermove',e=>{const t=e.target.closest&&e.target.closest('.card:not(.guild-card),.nl');if(!t||e.pointerType==='touch'||rm)return;const r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;t.style.transform=`perspective(900px) rotateX(${-py*3}deg) rotateY(${px*3}deg)`});
document.addEventListener('pointerout',e=>{const t=e.target.closest&&e.target.closest('.card,.nl');if(t)t.style.transform=''});
})();
