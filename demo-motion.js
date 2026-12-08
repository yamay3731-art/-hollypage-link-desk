(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches)return;
 const elements=[...document.querySelectorAll('.reveal')];
 document.documentElement.classList.add('motion-enabled');
 const showInView=()=>elements.forEach(e=>{const r=e.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){e.style.transition='none';e.classList.add('is-visible');requestAnimationFrame(()=>e.style.removeProperty('transition'));}});
 showInView();
 if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target);}}),{threshold:0,rootMargin:'0px 0px -32px 0px'});elements.forEach(e=>io.observe(e));}else elements.forEach(e=>e.classList.add('is-visible'));
 (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{if(!reduced.matches)document.documentElement.classList.add('opening');});
 const image=document.querySelector('.hero-photo img');let scheduled=false;
 const update=()=>{if(!reduced.matches&&image&&scrollY<innerHeight)image.style.transform=`translateY(${Math.min(scrollY*.12,80)}px)`;scheduled=false;};
 addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});
 reduced.addEventListener('change',()=>{if(reduced.matches){document.documentElement.classList.remove('motion-enabled','opening');if(image)image.style.transform='';}});
})();
