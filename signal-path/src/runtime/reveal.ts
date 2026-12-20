const q = matchMedia('(prefers-reduced-motion: no-preference)');
if(q.matches && 'IntersectionObserver' in window){
  const els = document.querySelectorAll<HTMLElement>('.landing-copy h1,.landing-copy .lede,.landing-copy .hero-actions,.process-intro,.step-copy,.catalog-heading,.projects li,#lab h2,#skills h2,.about-layout > :not(.eyebrow),.case-section');
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('reveal-active');observer.unobserve(entry.target);
    }
  },{threshold:.08,rootMargin:'0px 0px -24px'});
  for(const el of els){el.dataset.reveal='';observer.observe(el);}
}
