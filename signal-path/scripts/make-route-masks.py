"""Generate two matching, continuously interpolated curtain edges per route."""
from pathlib import Path
offsets = [0,-2,1,-3,-1,3,5,2,1,-2,-4,-1,0,2,-2,-5,-3,1,4,3,-1,-3,-2,1,3,0]
def clip(front,bank):
    points=[]
    for i,delta in enumerate(offsets):
        x=front+delta*(1 if bank==0 else -1)
        points.extend([f'{x}% {100*i/len(offsets):.3f}%',f'{x}% {100*(i+1)/len(offsets):.3f}%'])
    points.extend([f'{bank}% 100%',f'{bank}% 0%'])
    return 'polygon('+','.join(points)+')'
css=['/* Generated. Each clip interpolates without changing vertex count. */']
for route,empty,full,bank in [('project',-7,107,0),('catalog',107,-7,100)]:
    for phase,a,b,fixed in [('out',empty,full,bank),('in',empty,full,100-bank)]:
        css.extend([f'@keyframes route-{phase}-{route} {{',f'  from {{clip-path:{clip(a,fixed)};}}',f'  to {{clip-path:{clip(b,fixed)};}}','}'])
Path('src/styles/route-masks.css').write_text('\n'.join(css)+'\n')
