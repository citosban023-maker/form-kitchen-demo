const groups=['layouts','fronts','colors','tops','extras']
const dims=['Левая стена','Правая стена','Третья стена','Высота фасада','Глубина']
const limits=[[1800,6000],[1200,6000],[1200,6000],[600,1100],[450,800]]
const defaults={layouts:1,fronts:0,colors:0,tops:1,extras:[0,1,4],mm:[2400,3000,2400,720,600]}
const active=(k,i)=>!!cfg[k][i]&&cfg[k][i].at(-1)!==false
function normalize(p){
 let result={...defaults}
 for(let k of groups.slice(0,4))result[k]=[p?.[k],defaults[k],...cfg[k].keys()].find(i=>Number.isInteger(i)&&active(k,i))
 result.extras=cfg.extras.flatMap((_,i)=>active('extras',i)&&(Array.isArray(p?.extras)?p.extras:defaults.extras).includes(i)?[i]:[])
 result.mm=limits.map(([min,max],i)=>Math.min(max,Math.max(min,Math.round(Number(p?.mm?.[i])||defaults.mm[i]))))
 return result
}
function calculate(p,c){
 const [a,b,d,h,z]=p.mm,L=p.layouts
 const length=([a,a+b-z,a+b+d-2*z,a+b][L])/1000
 const rows=[
 ['Корпуса · '+ +length.toFixed(3)+' м',Math.round(length*c.base*z/600)],
 ['Планировка · '+c.layouts[L][0],c.layouts[L][1]],
 ['Фасады · '+ +(length*h/500).toFixed(3)+' м²',Math.round(length*h/500*c.fronts[p.fronts][1])],
 ['Столешница · '+c.tops[p.tops][0],Math.round(length*z/600*c.tops[p.tops][1])],
 ...p.extras.map(i=>c.extras[i].slice(0,2))]
 return {length,rows,total:rows.reduce((s,r)=>s+r[1],0)}
}
