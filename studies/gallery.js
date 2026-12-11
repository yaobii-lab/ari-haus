const titles = [
 '三间空房','几何图鉴','像素结','拼块','珠光字样',
 '雾面仪表','点阵符号','文件树 · Ari','三册书','星尘',
 '平面图','键帽','视错觉海报','三原色','大字目录',
 '浮动窗口','光谱','轨道','等高线','星号',
 '星号找门','透视窗口','撕一张票','文字余光','悬挂视窗','玩具屋'
]
const get = id => document.getElementById(id)
const num = i => String(i).padStart(2,'0')
const url = i => 'page.html?v='+i
const ids = titles.map((_,i)=>i+1)
const title = i => num(i)+'  '+titles[i-1]
const key = 'ari.haus.studies.1'
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(i=>ids.includes(i)))}catch{}
let filter=location.hash==='#new'?'new':false, current, lastY=0,timer
function notify(text){
 get('toast').textContent=text
 get('toast').hidden=false
 clearTimeout(timer)
 timer=setTimeout(()=>get('toast').hidden=true,2200)
}
function star(el,i){
 const marked=saved.has(i)
 el.textContent=marked?'★':'☆'
 el.setAttribute('aria-pressed',marked)
 el.setAttribute('aria-label',(marked?'取消收藏 ':'收藏 ')+title(i))
 el.title=marked?'取消收藏 (F)':'收藏 (F)'
 el.onclick=()=>{
   if(saved.has(i))saved.delete(i)
   else saved.add(i)
   try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{notify('浏览器未允许保存，选择仅本次有效')}
   star(el,i)
   update()
 }
}
const grid=get('grid')
grid.innerHTML=ids.map(i=>`<figure><a href="#${num(i)}"><img src="thumbs/${num(i)}.webp" alt="打开 ${title(i)}" width="800" height="500" style="height:auto"></a>
<figcaption><span>${num(i)}</span><a href="#${num(i)}">${titles[i-1]}</a><div class="spacer"></div><button class="star"></button></figcaption></figure>`).join('')
function update(){
 for(const option of document.querySelectorAll('#viewer option')){
   const i=Number(option.value)
   option.textContent=(saved.has(i)?'★ ':'')+title(i)
 }
 for(const bar of document.querySelectorAll('.compareBar')){
   star(bar.querySelector('button'),Number(bar.querySelector('select').value))
 }
 get('count').textContent=saved.size
 get('empty').hidden=filter!=='saved'||!!saved.size
 get('copy').hidden=!saved.size
 get('all').setAttribute('aria-pressed',!filter)
 get('saved').setAttribute('aria-pressed',filter==='saved')
 get('new').setAttribute('aria-pressed',filter==='new')
 ids.forEach(i=>{
   const fig=grid.children[i-1]
   fig.hidden=filter==='new'?i<=20:filter==='saved'&&!saved.has(i)
   star(fig.querySelector('button'),i)
 })
}
get('all').onclick=()=>{filter=false;update();window.scrollTo(0,0)}
get('saved').onclick=()=>{filter='saved';update();window.scrollTo(0,0)}
get('new').onclick=()=>{filter='new';update();window.scrollTo(0,0)}
get('copy').onclick=async()=>{
 const text='ari.haus · '+[...saved].map(num).join('、')
 try{await navigator.clipboard.writeText(text);notify('已复制 '+text)}catch{prompt('复制已选编号',text)}
}
function options(order){
 return order.map(i=>`<option value="${i}">${saved.has(i)?'★ ':''}${title(i)}</option>`).join('')
}
const stage=get('stage')
const resize=new ResizeObserver(entries=>{
 for(const e of entries){
   e.target.firstChild.style.transform='scale('+e.contentRect.width/1440+')'
 }
})
function compare(){
 const order=[...new Set([...saved,...ids])]
 stage.innerHTML=[0,1].map(side=>`<article><div class="compareBar"><select aria-label="对比原型 ${side+1}">${options(order)}</select><button class="star"></button><a title="打开这一版">放大 ↗</a></div><div class="slot"><iframe title="预览 ${side+1}"></iframe></div></article>`).join('')
 Array.from(stage.children).forEach((box,side)=>{
   const select=box.querySelector('select')
   select.value=order[side]
   select.onchange=()=>{
     const i=Number(select.value)
     box.querySelector('iframe').src=url(i)
     box.querySelector('a').href='#'+num(i)
     star(box.querySelector('button'),i)
   }
   select.onchange()
   resize.observe(box.querySelector('.slot'))
 })
}
function show(){
 const hash=location.hash.slice(1)
 if(hash==='new'){filter='new';update()}
 const dual=hash==='compare'
 const i=Number(hash)
 current=ids.includes(i)?i:0
 resize.disconnect()
 stage.replaceChildren()
 stage.classList.toggle('dual',dual)
 get('viewer').hidden=!current&&!dual
 document.title=current?title(i)+' · ari.haus':dual?'并排比较 · ari.haus':'ari.haus · 26 个首页原型'
 if(get('viewer').hidden){
   get('collection').hidden=false
   window.scrollTo(0,lastY)
   return
 }
 if(!get('collection').hidden)lastY=scrollY
 get('collection').hidden=true
 for(const id of ['current','prev','next','pick','pure'])get(id).hidden=dual
 if(dual)return compare()
 const select=get('picker')
 select.innerHTML=options(ids)
 select.value=i
 select.onchange=()=>location.hash=num(select.value)
 get('pure').href=url(i)
 star(get('pick'),i)
 stage.innerHTML=`<iframe title="${title(i)}" src="${url(i)}"></iframe>`
}
function move(dir){
 const pool=filter==='new'&&current>20?ids.slice(20):filter==='saved'&&saved.has(current)&&saved.size>1?ids.filter(i=>saved.has(i)):ids
 location.hash=num(pool[(pool.indexOf(current)+dir+pool.length)%pool.length])
}
get('prev').onclick=()=>move(-1)
get('next').onclick=()=>move(1)
function shortcut(k){
 if(k==='Escape'&&!get('viewer').hidden)location.hash=''
 if(!current)return
 if(k==='ArrowLeft')move(-1)
 if(k==='ArrowRight')move(1)
 if(k==='f'||k==='F')get('pick').click()
}
window.onkeydown=e=>{
 if(e.target.tagName!=='SELECT'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)shortcut(e.key)
}
window.onmessage=e=>{
 if(e.origin===location.origin&&Array.from(stage.querySelectorAll('iframe')).some(f=>f.contentWindow===e.source))shortcut(e.data?.key)
}
history.scrollRestoration='manual'
window.onhashchange=show
update()
show()
