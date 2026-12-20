const prefersMotion = matchMedia('(prefers-reduced-motion: no-preference)');
for(const root of document.querySelectorAll<HTMLElement>('[data-process]')){
  const bench=root.querySelector<HTMLElement>('[data-process-bench]');
  const count=root.querySelector<HTMLElement>('[data-beat-count]');
  const steps=[...root.querySelectorAll<HTMLElement>('[data-process-step]')];
  if(!bench||!count||!steps.length)continue;
  let frame=0,n=-1;
  const paint=()=>{
    frame=0;
    if(!prefersMotion.matches){
      bench.dataset.beat='3';count.textContent='SYSTEM MAP';n=-1;return;
    }
    const pivot=Math.min(innerHeight*.79,Math.max(innerHeight*.56,bench.getBoundingClientRect().bottom+22));
    let k=0;
    for(let i=1;i<steps.length;i++)if(steps[i].getBoundingClientRect().top <= pivot)k=i;
    if(k===n)return;
    n=k;bench.dataset.beat=String(n);
    count.textContent='0'+(n+1)+' / 0'+steps.length;
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint);};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);prefersMotion.addEventListener('change',schedule);schedule();
}
