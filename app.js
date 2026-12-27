/* Inspector: a lens follows the cursor and reveals a pentester's x-ray of the whole page. */
(function(){
 var xray=document.querySelector('.xray'), lens=document.querySelector('.lens');
 if(!xray) return;
 var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
 if(rm||!fine){ xray.remove(); if(lens) lens.remove(); return; } // touch / reduced motion: clean page
 var finds=[].slice.call(xray.querySelectorAll('[data-anchor]'));
 var cx=-900, cy=-900, praf=0, lraf=0;
 function paint(){ // lens sits at the cursor; the mask is in document space, so add the scroll offset
  xray.style.setProperty('--x',(cx+(window.scrollX||0))+'px');
  xray.style.setProperty('--y',(cy+(window.scrollY||0))+'px');
  if(lens){ lens.style.left=cx+'px'; lens.style.top=cy+'px'; }
 }
 function layout(){ // size the overlay to the whole document and pin each finding to its section
  xray.style.height=document.documentElement.scrollHeight+'px';
  var sy=window.scrollY||0;
  finds.forEach(function(el){
   var a=document.querySelector(el.dataset.anchor); if(!a) return;
   var r=a.getBoundingClientRect();
   var dy=(+el.dataset.dy||0)+(el.dataset.dyp?r.height*(+el.dataset.dyp)/100:0);
   el.style.top=(r.top+sy+dy)+'px';
  });
  paint();
 }
 function onPaint(){ if(praf) return; praf=requestAnimationFrame(function(){praf=0;paint();}); }
 function onLayout(){ if(lraf) return; lraf=requestAnimationFrame(function(){lraf=0;layout();}); }
 document.addEventListener('pointermove',function(e){
  cx=e.clientX; cy=e.clientY;
  if(lens) lens.classList.remove('hide');
  document.body.classList.add('inspect');
  paint();
 },{passive:true});
 function leave(){ cx=-900; cy=-900; if(lens) lens.classList.add('hide'); document.body.classList.remove('inspect'); paint(); }
 document.addEventListener('pointerleave',leave);
 window.addEventListener('blur',leave);
 window.addEventListener('scroll',onPaint,{passive:true});
 window.addEventListener('resize',onLayout);
 window.addEventListener('load',layout);
 if(window.ResizeObserver) new ResizeObserver(onLayout).observe(document.body); // catch font/image reflow
 layout();
})();
/* Engagement: scrolling the tools section climbs the access ladder. */
(function(){
 var secs=[].slice.call(document.querySelectorAll('#tools .estage')); if(!secs.length) return;
 var rungs=[].slice.call(document.querySelectorAll('#tools .rung'));
 var badge=document.querySelector('#tools .badge'), fill=document.querySelector('#tools .tmeter i');
 var labels=['recon','foothold · web shell','root'], cur=-1, ticking=false;
 function apply(n){if(n===cur)return;cur=n;
  rungs.forEach(function(r,i){r.classList.toggle('lit',i<=n);});
  if(badge){badge.textContent=labels[n];badge.classList.toggle('max',n===secs.length-1);}
  if(fill)fill.style.width=((n+1)/secs.length*100)+'%';}
 function scan(){ // among stages on screen, pick the one nearest the viewport centre
  var cy=innerHeight/2,best=-1,bd=1e9;
  secs.forEach(function(s,i){var r=s.getBoundingClientRect();
   if(r.bottom>0&&r.top<innerHeight){var d=Math.abs((r.top+r.bottom)/2-cy);if(d<bd){bd=d;best=i;}}});
  if(best>=0)apply(best);}
 function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){scan();ticking=false;});}
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);scan();
})();
