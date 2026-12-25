import {pottery,breakable} from './pottery.js'
const $=s=>document.querySelector(s)
const main=$('main'),key='vasebreaker.logs.v1'
let en=(new URLSearchParams(location.search).get('lang')||navigator.language).startsWith('en')
const t=(zh,eng)=>en?eng:zh
let type=0,before=3,after=0,habit=0,note='',keep=false,step='home',hits=0
let records=[],available=true
function load(){
 try{ records=JSON.parse(localStorage.getItem(key)||'[]') }
 catch{ available=false }
}
load()
function save(){
 try{localStorage.setItem(key,JSON.stringify(records));available=true}
 catch{available=false}
}
function reset(){
 before=3;after=habit=hits=0;note='';keep=false;render('home')
}
function rating(value){
 return '<div class="rating">'+[1,2,3,4,5].map(i=>`<button aria-pressed="${i===value}">${i}</button>`).join('')+'</div><div class="ends"><span>'+t('很轻','Light')+'</span><span>'+t('很重','Heavy')+'</span></div>'
}
function choose(query,set){
 const buttons=main.querySelectorAll(query)
 buttons.forEach((b,i)=>b.onclick=()=>{
   buttons.forEach(el=>el.setAttribute('aria-pressed',el===b))
   set(i+1)
 })
}
function render(next){
 step=next
 document.documentElement.lang=en?'en':'zh-CN'
 $('#lang').textContent=t('EN','中文')
 $('#logs span').textContent=t('我的记录','My logs')
 $('#lang').disabled=step==='play'
 main.className=next
 window.scrollTo(0,0)
 if(step==='logs')return historyView()
 if(step==='done')return reflection()
 const play=step==='play'
 main.innerHTML=`<section class="gallery">
 <div class="stage">
 <div class="halo"></div>
 <button id="pot"></button>
 ${play?'':'<button id="prev">‹</button><button id="next">›</button>'}
 </div>
 <div id="caption"></div></section>
 <section class="form"></section>`
 if(play)return game()
 function show(){
   $('#pot').replaceChildren(pottery(type))
   $('#caption').innerHTML=t(['琥珀葫芦瓶','青花瓷瓶','青瓷罐'],['Amber gourd','Cobalt vase','Celadon jar'])[type]+'<div>'+[0,1,2].map(i=>'<i class="'+(i===type?'active':'')+'"></i>').join('')+'</div>'
 }
 $('#prev').ariaLabel=t('上一个','Previous vessel')
 $('#next').ariaLabel=$('#pot').ariaLabel=t('换一个','Change vessel')
 $('#prev').onclick=()=>{type=(type+2)%3;show()}
 $('#next').onclick=$('#pot').onclick=()=>{type=(type+1)%3;show()}
 show()
 $('.form').innerHTML=`
 <small>01 / 03　 ·　 ${t('写下来','CHECK IN')}</small>
 <h1>${t('今天，想放下什么？','What’s weighing on you?')}</h1>
 <div class="box"><textarea maxlength="160" spellcheck="false" aria-label="${t('念头','Thought')}" placeholder="${t('把反复出现的念头写在这里，也可以留白。','Write a thought you keep coming back to, or leave this blank.')}"></textarea><output></output></div>
 <h3>${t('这个念头有多重？','How heavy does it feel?')}</h3>
 ${rating(before)}
 <label><input type="checkbox">${t('在本机记录中保留这段文字','Keep this text in my local logs')}</label>
 <button class="primary">${t('放进瓶子里','Seal the thought')}　→</button>
 <p class="hint">${t('记录仅存于当前浏览器，可随时删除。','Logs stay in this browser. Delete them anytime.')}</p>`
 const input=$('textarea')
 input.value=note
 input.oninput=()=>{note=input.value;$('output').textContent=note.length+' / 160'}
 input.oninput()
 $('input').checked=keep
 $('input').onchange=e=>keep=e.target.checked
 choose('.rating button',i=>before=i)
 $('.primary').onclick=()=>render('play')
}
function game(){
 const b=$('#pot'),canvas=document.createElement('canvas')
 canvas.width=canvas.height=800
 b.append(canvas)
 b.ariaLabel=t('敲碎瓶子','Break the vessel')
 $('#caption').textContent=note
 $('.form').innerHTML=`<small>02 / 03　 ·　 ${t('松开手','RELEASE')}</small>
 <h1>${t('轻敲瓶子，让它碎开。','Tap to break it apart.')}</h1>
 <progress max="7" value="0"></progress>
 <p aria-live="polite">0 / 7</p>
 <button class="back">← ${t('重新编辑','Edit thought')}</button>`
 $('.back').onclick=()=>{hits=0;render('home')}
 const hit=breakable(canvas,type,()=>{if(b.isConnected)render('done')})
 b.onclick=e=>{
   if(hits>=7)return
   hits++
   $('progress').value=hits
   $('.form p').textContent=hits+' / 7'
   $('#caption').style.opacity=1-hits/7
   hit(e)
 }
}
const habits=()=>t(['喝一杯水','伸个懒腰','散步五分钟','给朋友发条消息'],['Drink water','Stretch','Walk for 5 minutes','Text a friend'])
function reflection(){
 $('.done').innerHTML=`<section class="form"><small>03 / 03　 ·　 ${t('再感受一下','REFLECT')}</small>
 <h1>${t('现在，感觉如何？','How do you feel now?')}</h1>
 <p>${t('刚才的分量是 ','Before breaking it, you chose ')}${before} / 5</p>
 ${rating(after)}
 <h3>${t('接下来想做的小事（可选）','One small next step (optional)')}</h3>
 <div class="habits">${habits().map((h,i)=>`<button aria-pressed="${habit===i+1}">${h}</button>`).join('')}</div>
 <button class="primary" ${after?'':'disabled'}>${t('保存并查看记录','Save & view logs')}　→</button>
 <button class="back">${t('不保存，回到首页','Finish without saving')}</button></section>`
 choose('.rating button',i=>{after=i;$('.primary').disabled=false})
 choose('.habits button',i=>{
   if(habit===i){$('.habits [aria-pressed=true]').setAttribute('aria-pressed',false);habit=0}
   else habit=i
 })
 $('.back').onclick=reset
 $('.primary').onclick=()=>{
   load()
   records.unshift({time:Date.now(),before,after,habit,done:false,...(keep&&note.trim()?{note}: {})})
   save();note='';keep=false;render('logs')
 }
}
function historyView(){
 const day=d=>new Date(d).toDateString()
 const today=new Date()
 let total=0,done=0
 const week=Array.from({length:7},(_,i)=>{
   const date=new Date(today); date.setDate(today.getDate()-6+i)
   const entries=records.filter(r=>day(r.time)===day(date))
   total+=entries.length;done+=entries.filter(r=>r.done).length
   return `<button data-day="${day(date)}" ${entries.length?'':'disabled'}>${date.getDate()}<b>${entries.length||'·'}</b></button>`
 })
 main.innerHTML=`<section class="form"><h1>${t('我的记录','My logs')}</h1>
 <p>${t('近七天 · 记录 '+total+' 次，完成 '+done+' 件小事','Last 7 days · '+total+(total===1?' entry, ':' entries, ')+done+(done===1?' action done':' actions done'))}</p>
 <div class="week">${week.join('')}</div>
 <button class="primary">${t('写下新的念头','New check-in')}　＋</button>
 <p class="hint">${available?t('仅保存在当前浏览器。清除网站数据也会清空记录。','Only in this browser. Clearing site data removes logs.'):t('无法写入浏览器，刷新后更改可能丢失。','Storage unavailable. Changes may be lost on refresh.')}</p>
 <div id="list"></div></section>`
 $('.primary').onclick=reset
 const list=$('#list')
 if(!records.length)list.textContent=t('还没有记录。','No entries yet.')
 let last=''
 for(const r of records){
   if(day(r.time)!==last){
     last=day(r.time)
     const h=document.createElement('h3')
     h.textContent=new Date(r.time).toLocaleDateString(en?'en-US':'zh-CN',{dateStyle:'long'})
     h.id=last;list.append(h)
   }
   const article=document.createElement('article')
   article.innerHTML=`<button class="delete">${t('删除','Delete')}</button><small>${new Date(r.time).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small>
   <div>${t('分量','Weight')}　${Number(r.before)} → ${Number(r.after)}</div>`
   if(r.note){
     const p=document.createElement('p');p.textContent=r.note;article.append(p)
   }
   if(r.habit){
     const label=document.createElement('label')
     label.innerHTML='<input type="checkbox">'+habits()[r.habit-1]
     label.firstChild.checked=r.done
     label.firstChild.onchange=e=>{r.done=e.target.checked;save();historyView()}
     article.append(label)
   }
   article.querySelector('button').onclick=()=>{
     if(confirm(t('永久删除这条记录？','Delete this entry permanently?'))){
       records=records.filter(item=>item!==r);save();historyView()
     }
   }
   list.append(article)
 }
 main.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.day).scrollIntoView())
}
$('#lang').onclick=()=>{
 en=!en
 const url=new URL(location.href);url.searchParams.set('lang',en?'en':'zh')
 history.replaceState(null,'',url);render(step)
}
function leave(){
 return step==='logs'||(step==='home'&&!note)||confirm(t('离开会丢弃本次未保存的内容，继续吗？','Discard this unsaved check-in?'))
}
$('#home').onclick=()=>{if(leave())reset()}
$('#logs').onclick=()=>{if(leave()){note='';keep=false;render('logs')}}
window.addEventListener('storage',e=>{if(!e.key||e.key===key){load();if(step==='logs')historyView()}})
render('home')
