{
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=matchMedia('(max-width:860px)').matches;

/* old homepage anchors from the previous site keep working */
if(document.body.dataset.page==='home'){
  const map={flyers:'#campaigns','more-campaigns':'#campaigns',brand:'#branding',range:'#branding',studio:'#studio',services:'#toolkit',room:'#work',range2:'#branding'};
  const h=location.hash.slice(1);
  if(map[h])location.replace(map[h]);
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
    const f=()=>{if(x.dataset.set&&x.dataset.set.includes(',')){open(x.dataset.set.split(','),[x.alt],0);return;}if(group){const imgs=[...group.querySelectorAll('img.zoom')];open(imgs.map(y=>y.dataset.full||y.src),imgs.map(y=>y.alt),imgs.indexOf(x));}else open([x.dataset.full||x.src],[x.alt]);};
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

/* rollout tabs */
document.querySelectorAll('[data-tabs]').forEach(w=>{const bs=[...w.querySelectorAll('.rtabs button')];
  const sel=b=>{bs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});
    const r=document.getElementById(b.getAttribute('aria-controls')).querySelector('.railw');if(r)dispatchEvent(new Event('resize'));};
  bs.forEach((b,i)=>{b.addEventListener('click',()=>sel(b));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];n.focus();sel(n);}});});});

/* before / after */
document.querySelectorAll('.ba').forEach(ba=>{const r=ba.querySelector('input');const set=()=>ba.style.setProperty('--p',r.value+'%');r.addEventListener('input',set);set();});
}
