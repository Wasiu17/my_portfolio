(function(){
  var root=document.documentElement;
  root.classList.add('js');
  var btn=document.getElementById('theme');
  if(btn){
    btn.addEventListener('click',function(){
      var next=root.getAttribute('data-theme')==='dark'?'light':'dark';
      root.setAttribute('data-theme',next);
      try{localStorage.setItem('theme',next)}catch(e){}
      btn.setAttribute('aria-label','Switch to '+(next==='dark'?'light':'dark')+' mode');
    });
    btn.setAttribute('aria-label','Switch to '+(root.getAttribute('data-theme')==='dark'?'light':'dark')+' mode');
  }
  // animate confidence bars when they scroll into view
  var items=document.querySelectorAll('.pred');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.4});
    items.forEach(function(el){io.observe(el)});
  }else{items.forEach(function(el){el.classList.add('in')})}
  // rotating role text on the home page
  var el=document.getElementById('typed');
  if(el&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var roles=['Junior Data Scientist','Machine Learning Engineer','Data Analyst'],r=0,c=0,del=false;
    (function tick(){
      var w=roles[r];
      el.textContent=w.slice(0,c);
      if(!del&&c<w.length){c++;setTimeout(tick,70)}
      else if(!del){del=true;setTimeout(tick,1600)}
      else if(c>0){c--;setTimeout(tick,35)}
      else{del=false;r=(r+1)%roles.length;setTimeout(tick,300)}
    })();
  }
})();

// live particle network in the page background: drifting nodes that link up and react to the pointer
(function(){
  var root=document.documentElement;
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv=document.createElement('canvas');
  cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.appendChild(cv);
  var ctx=cv.getContext('2d'),W=0,H=0,pts=[],mouse={x:-999,y:-999},leaf=[31,138,76],warm=[224,69,47];
  function hex(c){c=c.trim().replace('#','');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
  function colors(){var s=getComputedStyle(root);leaf=hex(s.getPropertyValue('--leaf'));warm=hex(s.getPropertyValue('--tomato'))}
  function mk(){return{x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,r:1.4+Math.random()*1.8,hot:Math.random()<.12}}
  function size(){
    var d=Math.min(window.devicePixelRatio||1,2);
    W=window.innerWidth;H=window.innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
    var n=Math.round(Math.min(90,W*H/15000));
    while(pts.length<n)pts.push(mk());
    pts.length=n;
    if(still)draw();
  }
  function step(){
    for(var i=0;i<pts.length;i++){
      var p=pts[i];
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<-20)p.x=W+20;else if(p.x>W+20)p.x=-20;
      if(p.y<-20)p.y=H+20;else if(p.y>H+20)p.y=-20;
      var dx=p.x-mouse.x,dy=p.y-mouse.y,dd=dx*dx+dy*dy;
      if(dd<14400&&dd>1){var f=(1-Math.sqrt(dd)/120)*.6;p.x+=dx/Math.sqrt(dd)*f;p.y+=dy/Math.sqrt(dd)*f}
    }
  }
  function rgba(c,a){return'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'}
  function draw(){
    ctx.clearRect(0,0,W,H);
    var i,j,a,b,dx,dy,d;
    ctx.lineWidth=1;
    for(i=0;i<pts.length;i++){
      a=pts[i];
      for(j=i+1;j<pts.length;j++){
        b=pts[j];dx=a.x-b.x;dy=a.y-b.y;d=Math.sqrt(dx*dx+dy*dy);
        if(d<150){ctx.strokeStyle=rgba(leaf,(1-d/150)*.38);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
      }
      dx=a.x-mouse.x;dy=a.y-mouse.y;d=Math.sqrt(dx*dx+dy*dy);
      if(d<180){ctx.strokeStyle=rgba(warm,(1-d/180)*.6);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke()}
    }
    for(i=0;i<pts.length;i++){
      a=pts[i];ctx.fillStyle=rgba(a.hot?warm:leaf,a.hot?.75:.6);
      ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,6.2832);ctx.fill();
    }
  }
  function loop(){if(!document.hidden){step();draw()}requestAnimationFrame(loop)}
  window.addEventListener('mousemove',function(e){mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
  window.addEventListener('touchmove',function(e){var t=e.touches[0];mouse.x=t.clientX;mouse.y=t.clientY},{passive:true});
  window.addEventListener('mouseout',function(){mouse.x=mouse.y=-999});
  window.addEventListener('touchend',function(){mouse.x=mouse.y=-999});
  window.addEventListener('resize',size);
  new MutationObserver(function(){colors();if(still)draw()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
  colors();size();
  if(!still)loop();
})();
