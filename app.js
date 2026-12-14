const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const money=n=>n.toLocaleString('ru-RU')+' ₽'
const demo=document.body.classList.contains('demo')
const storagePrefix=demo?'form.demo.':'form.'
function read(k){try{return JSON.parse(localStorage.getItem(storagePrefix+k))}catch{}}
function save(k,v){try{localStorage.setItem(storagePrefix+k,JSON.stringify(v));return true}catch{return false}}
let cfg=read('company')||catalog
if(demo){
 cfg={...cfg,phone:'',email:'',endpoint:'',labels:[...cfg.labels]}
 cfg.labels[4]='Для бизнеса'
 cfg.labels[5]='Сначала'
 cfg.labels[14]='Пример заявки'
}
let p=normalize(read('draft')),t=cfg.labels.map(esc),showPlan=false
const paths={
cube:'M12 2 22 7.5V17L12 22 2 17V7.5Z M2 7.5 12 13 22 7.5M12 13V22',
down:'M6 9 12 15 18 9',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
plan:'M3 3H21V21H3ZM3 10H15V21M9 3V10M15 15H21',
layers:'M1 7 12 1 23 7 12 13ZM1 12 12 18 23 12M1 17 12 23 23 17',
pdf:'M12 2V16M6 10 12 16 18 10M3 15V21H21V15',
save:'M4 3H20V22L12 16 4 22Z',arrow:'M3 12H21M14 5 21 12 14 19',
phone:'M3 4Q4 2 7 3L10 8 7 11Q9 15 14 17L17 14 22 17Q22 22 18 21Q5 18 3 4Z',
snow:'M12 1V23M2 6 22 18M2 18 22 6M9 3 12 6 15 3M9 21 12 18 15 21M3 10 7 9 6 5M18 19 17 15 21 14M6 19 7 15 3 14M21 10 17 9 18 5',
menu:'M2 6H22M2 12H22M2 18H22'}
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const btn=(a,s,cl='')=>`<button class="${cl}" data-action="${a}">${s}</button>`
const links=()=>['home','examples','materials','about','contacts'].map((a,i)=>btn(a,t[i])).join('')
const selected=k=>cfg[k][p[k]], nameOf=k=>esc(selected(k)[0])
const walls=()=>[1,2,3,2][p.layouts]
const dimension=i=>i===1&&p.layouts===3?'Длина острова':i===0&&walls()!=2?'Основная стена':i===0&&p.layouts===3?'Длина стены':dims[i]
const size=()=>p.mm.slice(0,walls()).join(' × ')+' мм'
const options=(k,f)=>cfg[k].map((r,i)=>active(k,i)?f(r,i):'').join('')
const patterns=['M3 13H77V25H3ZM18 13V25M33 13V25M48 13V25M63 13V25','M12 35V3H67V15H24V35ZM24 3V15M38 3V15M53 3V15M12 24H24','M12 35V3H68V35H56V15H24V35ZM24 3V15M40 3V15M56 3V15M12 24H24M56 24H68','M12 3H68V15H12ZM26 3V15M40 3V15M54 3V15M17 23H63V35H17Z']
const blueprint=i=>`<svg viewBox="0 0 80 38" fill="none" stroke="currentColor" stroke-width=".8"><path d="${patterns[i]}"/></svg>`
function tile(k,i,content){
 return `<button data-key="${k}" data-i="${i}" title="${esc(cfg[k][i][0])}" aria-pressed="${p[k]===i}">${content}</button>`
}
function sample(k,i){
 let [n,c,url]=cfg[k][i]
 return `<i class="${k}${i} ${(k==='colors'&&[4,5].includes(i)||k==='fronts'&&i>=3||k==='tops'&&i===3)?'wood':''}" style="${k==='colors'?'background-color:'+c:''}">${url?'<img alt="" src="'+esc(url)+'">':''}</i>`
}
function tiles(k){
 return `<div class="grid ${k}">`+options(k,([n,c],i)=>tile(k,i,k==='layouts'?blueprint(i)+esc(n):sample(k,i)+esc(n)+'<small>'+money(c)+(k==='tops'?'/м.п.':'/м²')+'</small>'))+'</div>'
}
function field(i,range=false){
 const attrs=`data-d="${i}" min="${limits[i][0]}" max="${limits[i][1]}" value="${p.mm[i]}" aria-label="${dimension(i)}"`
 return `<div class="field">${dimension(i)}<div><input type="number" inputmode="numeric" ${attrs}><small>мм</small><button aria-label="Настроить ${dimension(i)}" data-action="dims">${icon('down')}</button></div>${range?'<input type="range" '+attrs+'>':''}</div>`
}
function render(){
 $('nav').innerHTML=['Планировка',t[7],t[2],'Комплектация'].map((n,i)=>btn(['layout','dims','materials','extras'][i],'<b>'+(i+1)+'</b>'+n)).join('')
 $('#options').innerHTML=`<div><h3>${t[6]}</h3>${tiles('layouts')}</div>
 <div><h3>${btn('dims',t[7]+' <span>ⓘ</span>')}</h3><div class="grid fields">${Array.from({length:walls()},(_,i)=>field(i)).join('')+field(3)}</div></div>
 <div><h3>${t[8]}</h3>${tiles('fronts')}</div>
 <div><h3>${t[9]}</h3><div class="colors">${options('colors',(_,i)=>i<6||p.colors===i?tile('colors',i,sample('colors',i)):'')}${btn('palette','＋')}</div></div>
 <div><h3>${t[10]}</h3>${tiles('tops')}</div>
 <div><h3>${t[11]}</h3>${options('extras',([n,c],i)=>`<label><input type="checkbox" value="${i}" ${p.extras.includes(i)?'checked':''}>${esc(n)}<span>+ ${money(c)}</span></label>`)}</div>`
 $('#gallery').innerHTML=[1,0,2,3].map(i=>active('layouts',i)?tile('layouts',i,'<img alt="'+esc(cfg.layouts[i][0])+'" src="'+esc(cfg.layouts[i][2])+'">'):'').join('')
 $('#mode').innerHTML=icon('cube')+nameOf('layouts')+' кухня '+icon('down')
 update()
}
function update(){
 save('draft',p)
 $('footer').innerHTML=`<div class="summary">${icon('layers')}<div><strong>${t[12]}</strong><small>${nameOf('layouts')} · ${size()} · ${nameOf('fronts')} · ${nameOf('tops')}</small></div></div>
 <button class="price" data-action="details"><span>${t[13]}　ⓘ</span><strong aria-live="polite">${money(calculate(p,cfg).total)}</strong></button>
 ${btn('details','Детализация стоимости '+icon('down'),'details')}${btn('pdf',icon('pdf')+'<span>PDF</span>','action pdf')}${btn('save',icon('save')+'<span>Сохранить</span>','action bookmark')}${btn('order',t[14]+icon('arrow'),'primary')}`
 $('.pdf').setAttribute('aria-label','Скачать PDF')
 $('.bookmark').setAttribute('aria-label','Сохранить')
 $('.menu').setAttribute('aria-label','Меню')
 visualize()
}
function visualize(){
 const l=p.layouts,color=selected('colors')[1]
 preview()
 $('#extrasText').innerHTML='<span>'+size()+' · В '+p.mm[3]+' · Г '+p.mm[4]+'</span>'+[1,4].filter(i=>p.extras.includes(i)).map(i=>'<span>'+esc(cfg.extras[i][0])+'</span>').join('')
 $('#picture').hidden=showPlan
 $('#drawing').hidden=!showPlan
 $('#plan').innerHTML=icon(showPlan?'cube':'plan')
 const [a,b,c,h,z]=p.mm,w=l===3?Math.max(a,b):a,H=[z,b,Math.max(b,c),z*2+1100][l]
 let rect=(x,y,W,D)=>`<rect x="${x}" y="${y}" width="${W}" height="${D}"/>`
 $('#drawing').innerHTML=`<svg viewBox="-150 -150 ${w+300} ${H+300}" stroke="#bbb" stroke-width="12" fill="${color}">${rect(0,0,a,z)}${l===1||l===2?rect(a-z,z,z,b-z):''}${l===2?rect(0,z,z,c-z):l===3?rect((w-b)/2,z+1100,b,z):''}</svg><p>${size()} · глубина ${z} мм · фасад ${h} мм<br>${nameOf('fronts')} / ${nameOf('colors')} · ${nameOf('tops')}<br>${p.extras.map(i=>esc(cfg.extras[i][0])).join(' · ')}</p>`
}
function winter(on){
 $('#snow').innerHTML=on?Array.from({length:64},()=>`<i style="left:${Math.random()*99}%;animation-duration:${7+Math.random()*14}s;animation-delay:-${Math.random()*20}s;width:${1+Math.random()*5}px"></i>`).join(''):''
 document.body.classList.toggle('winter',on)
 $('#winter').setAttribute('aria-pressed',on)
}
for(let key of ['background','panel','accent'])document.documentElement.style.setProperty('--'+key,cfg[key])
document.title=cfg.brand+' '+cfg.sub+(demo?' · Демо-версия':'')
$('header').innerHTML=`<div id="brand">${cfg.logo?'<img alt="'+esc(cfg.brand)+'" src="'+esc(cfg.logo)+'">':esc(cfg.brand)+'<small>'+esc(cfg.sub)+'</small>'}</div><div class="links">${links()}</div>${cfg.phone?'<a class="action" href="tel:'+cfg.phone.replace(/[^+0-9]/g,'')+'">'+icon('phone')+esc(cfg.phone)+'</a>':''}${btn(demo?'restart':'order',demo?'Начать заново':t[5],'primary')}<button id="winter" title="Падающий снег" aria-label="Падающий снег">${icon('snow')}</button>${btn('menu',icon('menu'),'menu')}`
winter(cfg.winter&&(read('snow')??true))
render()



