/* shared scroll engine for preview builds */
var $=function(i){return document.getElementById(i)};
var clamp=function(x,a,b){a=a==null?0:a;b=b==null?1:b;return Math.min(b,Math.max(a,x))};
var seg=function(p,a,b){return clamp((p-a)/(b-a))};
var ease=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
var lerp=function(a,b,t){return a+(b-a)*t};
var MOBILE=innerWidth<760, RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
var fmt=function(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')};
var CORE={subs:[],hooks:[],cur:-1,vel:0,last:scrollY,mx:0,my:0,tot:0};
addEventListener('mousemove',function(e){CORE.mx=e.clientX/innerWidth-.5;CORE.my=e.clientY/innerHeight-.5},{passive:true});
function rawProg(el){var r=el.getBoundingClientRect(),t=el.offsetHeight-innerHeight;return t<=0?0:clamp(-r.top/t)}
function scene(el,fn){el=typeof el==='string'?$(el):el;var s={el:el,fn:fn,p:rawProg(el),rv:[].slice.call(el.querySelectorAll('[data-in]'))};CORE.subs.push(s);return s}
function onFrame(f){CORE.hooks.push(f)}
function tick(t){
  var dy=scrollY-CORE.last;CORE.last=scrollY;CORE.vel=lerp(CORE.vel,Math.min(Math.abs(dy),90)/90,.15);
  CORE.tot=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
  var cur=-1;
  CORE.subs.forEach(function(s,i){
    var r=s.el.getBoundingClientRect(),vis=r.bottom>-50&&r.top<innerHeight+50,target=rawProg(s.el);
    s.p=vis?lerp(s.p,target,RM?1:.14):target; s.vis=vis;
    if(r.top<=innerHeight*.5&&r.bottom>innerHeight*.5)cur=i;
    if(vis){
      s.rv.forEach(function(e){var a=+e.dataset.in,b=e.dataset.out==null?1.1:+e.dataset.out;var v=ease(seg(s.p,a,a+.1))*(1-ease(seg(s.p,b,b+.08)));e.style.opacity=v;e.style.transform='translate3d(0,'+((1-v)*(e.dataset.dir==='up'?-26:30))+'px,0)'});
      s.fn&&s.fn(s.p,t,s)
    }
  });
  CORE.cur=cur;
  CORE.hooks.forEach(function(f){f(t)});
  var pb=$('pbar');if(pb)pb.style.transform='scaleX('+CORE.tot+')';
  requestAnimationFrame(tick)
}
addEventListener('load',function(){requestAnimationFrame(tick);document.documentElement.classList.add('ready')});
/* word fill helper */
function splitWords(el){var out=[];(function walk(n,cls){n.childNodes.forEach(function(c){if(c.nodeType===3){c.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){out.push(document.createTextNode(t));return}var s=document.createElement('span');s.className='w'+(cls?' '+cls:'');s.textContent=t;out.push(s)})}else if(c.nodeType===1){walk(c,c.tagName==='B'?'hl':cls)}})})(el,'');el.innerHTML='';out.forEach(function(n){el.appendChild(n)});return[].slice.call(el.querySelectorAll('.w'))}
var WORK=[["Before / After","Retouching","w1","225450119/HomeCentre-Before-After"],["Ramadan 25","Campaign","w2","225895605/Ramadan-25"],["E-com B&A","High volume","w3","205421173/E-com-Before-After"],["HC&HB Web","Web assets","w4","225891929/HC-HB-WEB"],["BTS","Behind the scenes","w5","205505609/BTS"],["WW Casual","E-commerce","w6","205505315/WW-Casual"],["Elevated Essentials","Editorial","w7","205505165/Elevated-Essentials"],["Boys Basics","Kids e-com","w8","205474403/Boys-Basics"],["Max Basics","Value fashion","w9","205422117/Max-Basics"],["WW Beauty","Beauty","w10","205421823/WW-Beauty-Accessories"],["Creatives","Compositing","w11","176210793/Creatives"],["LMG Web","Multi-brand","w12","159776113/LMG-WEB"]];
function tileHTML(w){return '<a class="tile" href="https://www.behance.net/gallery/'+w[3]+'" target="_blank" rel="noopener"><img src="../assets/'+w[2]+'.webp" alt="'+w[0]+'" loading="lazy"><span><i>'+w[1]+'</i><b>'+w[0]+'</b></span></a>'}
/* draggable/scroll before-after: el has .ba with --x */
function setBA(box,x){box.style.setProperty('--x',x+'%')}
