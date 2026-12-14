const modal=$('dialog'), body=$('article')
const note='Демонстрационные цены. Расчёт примерный и не является публичной офертой.'
function info(){
 let {rows,total}=calculate(p,cfg)
 return [cfg.brand+' '+cfg.sub, demo?'ДЕМО-ВЕРСИЯ':cfg.phone+' '+cfg.email,selected('layouts')[0]+' кухня',...p.mm.map((x,i)=>i<walls()||i>2?dimension(i)+' — '+x+' мм':'').filter(Boolean),
 'Фасады — '+selected('fronts')[0]+', '+selected('colors')[0], ...rows.map(([n,v])=>n+' — '+money(v)), 'Итого ≈ '+money(total),note]
}
function openBox(title,html){
 body.innerHTML='<h2>'+title+'</h2>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function details(){
 const {rows,total}=calculate(p,cfg)
 openBox(t[13],'<p>'+nameOf('layouts')+' · '+size()+' · '+nameOf('fronts')+' / '+nameOf('colors')+'</p>'+[...rows,['Итого',total]].map(([n,v])=>'<div class="row">'+esc(n)+'<b>'+money(v)+'</b></div>').join('')+'<p>'+note+'</p>'+btn('copy','Скопировать параметры')+btn('order',t[14],'primary'))
}
function dimensions(){
 openBox(t[7],p.mm.map((_,i)=>i<walls()||i>2?field(i,true):'').join('')+'<div id="amount"></div>'+btn('scheme','Показать схему')+btn('done','Готово','primary'))
 $('#amount').textContent=money(calculate(p,cfg).total)
}
function order(){
 if(demo)return openBox('Пример заявки','<p>'+nameOf('layouts')+' кухня · '+size()+'</p><p>'+nameOf('fronts')+' / '+nameOf('colors')+' · '+nameOf('tops')+'</p><h3>'+money(calculate(p,cfg).total)+'</h3><p>В демо-версии цены примерные. Заявки не отправляются, контакты не запрашиваются.</p>'+btn('details','Посмотреть расчёт')+btn('pdf','Скачать PDF','primary'))

 if(!cfg.endpoint&&!cfg.email)return openBox(t[5],'<p>Приём заявок не подключён. Скопируйте комплектацию или скачайте PDF для передачи менеджеру.</p>'+btn('copy','Скопировать параметры')+btn('pdf','Скачать PDF'))
 if(!cfg.endpoint)return openBox(t[5],'<p>Отправьте запрос в почтовой программе. Проверьте адрес и укажите контакт для ответа.</p><a class="action" href="mailto:'+encodeURIComponent(cfg.email).replace('%40','@')+'?subject='+encodeURIComponent('Расчёт кухни')+'&body='+encodeURIComponent(info().join('\n'))+'">Подготовить письмо</a>'+btn('copy','Скопировать параметры'))
 openBox(t[5],'<p>'+size()+' · '+money(calculate(p,cfg).total)+'</p><form>Ваше имя<input name="person" required maxlength="80">Телефон или электронная почта<input name="contact" required maxlength="120"><label><input type="checkbox" required>Разрешаю '+esc(cfg.brand)+' использовать контакты для ответа на запрос</label><button class="primary">Отправить</button><p role="status"></p></form>')
 const form=$('form'),summary=info(),selection=structuredClone(p)
 form.onsubmit=async e=>{
 e.preventDefault()
 const status=form.querySelector('p'),send=form.querySelector('button')
 const data=Object.fromEntries(new FormData(form))
 if(!data.contact.trim()||!data.person.trim()){status.textContent='Заполните оба поля';return}
 send.disabled=true;status.textContent='Отправляем…'
 try{
 const res=await fetch(cfg.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,selection,summary,consent:true}),signal:AbortSignal.timeout(15000)})
 if(!res.ok||(await res.json()).delivered!==true)throw Error()
 form.replaceChildren('Получатель подтвердил доставку заявки.')
 }catch{status.textContent='Доставка не подтверждена. Свяжитесь с компанией напрямую.';send.disabled=false}
 }
}
function download(file,blob){
 const a=document.createElement('a');a.download=file;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function pdf(){
 const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,1240,1754);ctx.fillStyle='#191919'
 let lines=info()
 lines.forEach((s,i)=>{
 ctx.font=(i===0||i===lines.length-2?'bold 46':i===lines.length-1?'25':'32')+'px Arial'
 ctx.fillText(s,75,105+i*74,1090)
 })
 const jpg=atob(canvas.toDataURL('image/jpeg',.95).split(',')[1]),draw='q 595 0 0 842 0 0 cm /A Do Q'
 let out='%PDF-1.4\n',offsets=[]
 ;['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /A 4 0 R >> >> /Contents 5 0 R >>','<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'+jpg+'\nendstream','<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream'].forEach((o,i)=>{offsets.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
 let start=out.length
 out+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF'
 download('kitchen.pdf',new Blob([Uint8Array.from(out,c=>c.charCodeAt(0))],{type:'application/pdf'}))
}
async function copy(){
 let value=info().join('\n')
 try{await navigator.clipboard.writeText(value);openBox('Параметры скопированы',btn('done','Готово'))}
 catch{openBox('Скопируйте выделенный текст','<textarea rows="12" readonly>'+esc(value)+'</textarea>');$('textarea').select()}
}
function saved(msg=''){
 openBox('Сохранить проект','<p>'+msg+'</p>'+btn('store','Сохранить в браузере','primary')+(read('saved')?btn('restore','Открыть сохранённый'):'')+btn('copy','Скопировать параметры')+btn('pdf','Скачать PDF')+'<p>Черновик сохраняется автоматически, если браузер разрешает локальное хранение. Новое сохранение заменит предыдущий проект.</p>')
}
function focusSection(i){
 let section=$('#options').children[i]
 section.scrollIntoView({block:matchMedia('(max-width:900px)').matches?'start':'center'})
 section.querySelector('button,input')?.focus({preventScroll:true})
}
const actions={
 restart:()=>openBox('Начать заново?','<p>Текущая комплектация вернётся к исходной. Сохранённый проект останется в браузере.</p>'+btn('done','Отмена')+btn('resetDemo','Начать заново','primary')),
 resetDemo:()=>{p=normalize(null);showPlan=false;render();actions.home()},
 home:()=>{showPlan=false;visualize();$('#settings').scrollTop=0;window.scrollTo(0,0)},
 menu:()=>openBox(esc(cfg.brand),links()+btn('save','Сохранить')+btn('pdf','PDF')),
 examples:()=>openBox(t[1],'<div class="examples">'+options('layouts',([n,,url],i)=>tile('layouts',i,'<img alt="" src="'+esc(url)+'">'+esc(n)))+'</div><p>Интерьеры приведены для примера. Форма и оттенки ориентировочные. Размеры смотрите на схеме.</p>'),
 materials:()=>focusSection(2),extras:()=>focusSection(5),layout:()=>focusSection(0),
 about:()=>openBox(t[3],'<p>'+esc(cfg.about)+'</p><p>'+note+'</p>'),
 contacts:()=>demo?openBox('Для мебельных компаний','<p>Конфигуратор можно встроить на ваш сайт. Вы задаёте логотип, цвета, фотографии, ассортимент и цены в отдельной панели.</p><p>Заявки можно принимать по почте, в Telegram или через ваш сервер.</p>'+btn('order','Посмотреть пример заявки','primary')):openBox(t[4],'<p>'+esc(cfg.brand)+' · '+esc(cfg.phone)+'</p><p>'+esc(cfg.email)+'</p>'+btn('order',t[5])),
 palette:()=>openBox(t[9],'<div class="palette">'+options('colors',([n],i)=>tile('colors',i,sample('colors',i)+esc(n)))+'</div>'),
 dims:dimensions,order,copy,pdf,details,save:()=>saved(),restore:()=>{p=normalize(read('saved'));render()},
 store:()=>saved(save('saved',p)?'Проект сохранён в этом браузере.':'Хранилище недоступно. Скачайте PDF.'),
 done:()=>{},scheme:()=>{showPlan=true;visualize();$('#scene').scrollIntoView()}
}
$('#close').onclick=()=>modal.close()
$('#mode').onclick=actions.examples
$('#winter').onclick=()=>{let on=!document.body.classList.contains('winter');winter(on);save('snow',on)}
$('#expand').onclick=()=>$('#scene').classList.toggle('big')
$('#plan').onclick=()=>{showPlan=!showPlan;visualize()}
document.onkeydown=e=>{if(e.key==='Escape'&&!modal.open)$('#scene').classList.remove('big')}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const {key,i,action}=b.dataset
 if(action){modal.close();actions[action]()}
 if(key){
 modal.close();p[key]=+i;showPlan=false;render()
 document.querySelector('#options [data-key="'+key+'"][data-i="'+i+'"]')?.focus({preventScroll:true})
 }
}
function changeSize(el,commit){
 let i=+el.dataset.d
 if(!commit&&(!el.value||!el.validity.valid))return
 p.mm[i]=Math.max(limits[i][0],Math.min(limits[i][1],Math.round(+el.value)))
 $$('[data-d="'+i+'"]').forEach(x=>{if(x!==el||commit)x.value=p.mm[i]})
 if($('#amount'))$('#amount').textContent=money(calculate(p,cfg).total)
 showPlan=false;update()
}
document.oninput=({target:x})=>{if(x.hasAttribute('data-d'))changeSize(x,false)}
document.onchange=({target:x})=>{
 if(x.hasAttribute('data-d'))changeSize(x,true)
 if(x.matches('#options input[type=checkbox]')){
 showPlan=false;p.extras=$$('#options input:checked').map(el=>+el.value);update()
 }
}

document.querySelector('#expand').innerHTML=icon('full')


