{
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=matchMedia('(max-width:860px)').matches;

/* old homepage anchors from the previous site keep working */
if(document.body.dataset.page==='home'){
  const map={tahoe:'tahoe.html',blendfest:'blendfest.html',partners:'tahoe.html','creator-house':'creator-house.html',s510:'510-society.html','event-marketing':'510-society.html#event-marketing',flyers:'more-work.html#campaigns','more-campaigns':'more-work.html#campaigns',brand:'more-work.html#branding',social:'more-work.html#branding',range:'more-work.html#branding',studio:'more-work.html#studio',services:'#about',room:'#work'};
  const h=location.hash.slice(1);
  if(map[h]){const t=map[h];if(t.startsWith('#'))location.replace(t);else location.replace(t);}
}

/* nav */
const nav=document.getElementById('nav');
if(nav){const onS=()=>nav.classList.toggle('solid',scrollY>40||document.body.dataset.solid==='1');addEventListener('scroll',onS,{passive:true});onS();}

/* video controls */
const label=(b,v)=>{const on=!v.paused;b.textContent=on?'❚❚':'▶';b.setAttribute('aria-label',(on?'Pause':'Play')+' video');};
const addBtn=(box,v)=>{let b=box.querySelector(':scope>.pp');if(!b){b=document.createElement('button');b.className='pp';b.type='button';box.appendChild(b);}
  v.addEventListener('play',()=>label(b,v));v.addEventListener('pause',()=>label(b,v));label(b,v);return b;};
const load=v=>{if(!v.src&&v.dataset.src){v.src=(small&&v.dataset.srcM)?v.dataset.srcM:v.dataset.src;}};

/* background heroes: autoplay unless reduced motion */
document.querySelectorAll('[data-bg-video]').forEach(box=>{
  const v=box.querySelector('video');if(!v)return;
  if(small&&v.dataset.posterM)v.poster=v.dataset.posterM;
  const b=addBtn(box.closest('header')||box,v);let user=false;
  b.addEventListener('click',()=>{user=true;if(v.paused){load(v);v.play().catch(()=>{});}else v.pause();});
  if(!rm){load(v);v.play().catch(()=>label(b,v));}
  new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!user&&!rm){load(v);v.play().catch(()=>{});}}else v.pause();}),{threshold:.15}).observe(box);
});

/* inline clips: play in view, pause out of view, controls always */
document.querySelectorAll('.vbox').forEach(box=>{
  const v=box.querySelector('video');if(!v)return;
  const b=addBtn(box,v);let user=false;
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();user=true;if(v.paused){load(v);v.play().catch(()=>{});}else v.pause();});
  new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!user&&!rm){load(v);v.play().catch(()=>{});}}else v.pause();}),{threshold:.4}).observe(box);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('video').forEach(v=>v.pause());});

/* lightbox: original proportions */
const lb=document.getElementById('lb');
if(lb){
  const im=lb.querySelector('img'),c=lb.querySelector('.lbc'),p=lb.querySelector('.lbp'),n=lb.querySelector('.lbn');let L=[],A=[],i=0,last=null;
  const show=()=>{im.src=L[i];im.alt=A[i]||'';const m=L.length>1;p.hidden=n.hidden=!m;c.textContent=m?(i+1)+' of '+L.length:'';};
  const open=(list,alts,k)=>{last=document.activeElement;L=list;A=alts||[];i=k||0;show();lb.hidden=false;lb.querySelector('.lbx').focus();document.querySelectorAll('video').forEach(v=>v.pause());};
  const close=()=>{lb.hidden=true;im.removeAttribute('src');if(last)last.focus();};
  document.querySelectorAll('img.zoom').forEach(x=>{x.tabIndex=0;x.setAttribute('role','button');
    const group=x.closest('[data-group]');
    const f=()=>{if(group){const imgs=[...group.querySelectorAll('img.zoom')];open(imgs.map(y=>y.dataset.full||y.src),imgs.map(y=>y.alt),imgs.indexOf(x));}else open([x.dataset.full||x.src],[x.alt]);};
    x.addEventListener('click',f);x.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f();}});});
  document.querySelectorAll('[data-list]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.list.split(','),[],0)));
  document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>open([b.dataset.open],[b.dataset.alt||''],0)));
  lb.querySelector('.lbx').onclick=close;
  p.onclick=e=>{e.stopPropagation();i=(i-1+L.length)%L.length;show();};
  n.onclick=e=>{e.stopPropagation();i=(i+1)%L.length;show();};
  lb.addEventListener('click',e=>{if(e.target===lb)close();});
  addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(L.length>1&&e.key==='ArrowRight')n.click();if(L.length>1&&e.key==='ArrowLeft')p.click();});
}

/* rails */
document.querySelectorAll('.railw').forEach(w=>{const r=w.querySelector('.rail'),ctl=w.querySelector('.rctl');
  const go=d=>{const f=r.querySelector('figure');const s=f?f.getBoundingClientRect().width+20:r.clientWidth*.8;r.scrollBy({left:d*s,behavior:rm?'auto':'smooth'});};
  ctl.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.dir)));
  r.addEventListener('keydown',e=>{if(e.target!==r)return;if(e.key==='ArrowRight'){e.preventDefault();go(1);}if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}});
  const upd=()=>{ctl.style.visibility=r.scrollWidth>r.clientWidth+4?'visible':'hidden';};
  upd();addEventListener('resize',upd);r.querySelectorAll('img').forEach(i=>i.addEventListener('load',upd));});
}
