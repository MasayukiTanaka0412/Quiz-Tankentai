'use strict'
const $=id=>document.getElementById(id)
const main=$('main'),dialog=$('dialog'),left=$('left'),sound=$('sound')
const subjects=['国語','算数','理科','社会'], simple=['こくご','さんすう','りか','しゃかい']
const symbols={
 help:'<circle cx="12" cy="12" r="10" fill="#19764d" stroke="none"/><path d="M9 9a3 3 0 1 1 5 2.2c-1.6 1.1-2 1.3-2 2.8m0 3h.01" stroke="white"/>',
 music:'<path d="M9 17V6l11-2v11M9 10l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.4" fill="currentColor"/><ellipse cx="17" cy="15.5" rx="3" ry="2.4" fill="currentColor"/>',
 muted:'<path d="M11 7V4l-5 5H3v6h3l5 5v-7M17 7q3 3 2 7M3 3l18 18"/>',
 home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
 paw:'<g stroke="none" fill="currentColor"><ellipse cx="3" cy="10" rx="2.4" ry="3.3"/><ellipse cx="9" cy="5" rx="2.5" ry="3.6"/><ellipse cx="16" cy="5" rx="2.5" ry="3.6"/><ellipse cx="21.4" cy="11" rx="2.4" ry="3.3"/><path d="M5 16Q12 4 19 16Q23 24 14 21Q12 20 10 21Q1 24 5 16"/></g>'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[k]+'</svg>'
const button=(id,txt,cls='')=>'<button type="button" class="'+cls+'" id="'+id+'">'+txt+'</button>'
let mode,rounds=[],level=0,deck=[],locked=false,audible=false,preference=true
try{preference=localStorage.getItem('tanken-bgm')!=='off'}catch{}
function showAudio(){
 sound.innerHTML=icon(audible?'music':'muted')+'BGM '+(audible?'ON':'OFF')
 sound.setAttribute('aria-pressed',String(audible))
}
function audioSet(on){
 audible=on;showAudio()
 music.play(on&&!document.hidden).catch(()=>{audible=false;showAudio();sound.textContent='BGM 再生不可'})
}
sound.onclick=()=>{
 preference=!audible
 try{localStorage.setItem('tanken-bgm',preference?'on':'off')}catch{}
 audioSet(preference)
}
document.addEventListener('visibilitychange',()=>{if(audible)audioSet(true)})
function modal(title,content,actions){
 dialog.innerHTML='<h2 id="heading">'+title+'</h2>'+content+'<div class="row">'+actions.map(([txt,fn],i)=>button('modal'+i,txt,i===0?'primary':'')).join('')+'</div>'
 actions.forEach(([,fn],i)=>$('modal'+i).onclick=()=>{dialog.close();if(fn)fn()})
 dialog.showModal()
}
function help(){
 modal('あそびかた','<ol><li>Lv.1から はじめよう。<br>こくご・さんすう・りか・しゃかいから、あわせて10もん！</li><li>4つの こたえから、1つを えらんでね。じかんは たっぷりあるよ。</li><li>7もん いじょう せいかいで クリア！ 6もん いかなら、そこで おしまい。</li><li>こたえあわせをして、つぎの レベルへ。Lv.4クリアで ゴール！</li></ol><p class="hint">全1,950問・各学年各教科50問<br>Lv.4は中学1〜3年の国語・数学・理科・社会・英語から各2問。<br>小学1・2年の理科と社会は生活科から出題。<br>音楽はスタート時に流れます。BGMボタンで切り替えられます。</p>',[['わかった！']])
}
function view(name,html){
 mode=name;document.body.className=name;main.innerHTML=html
 left.innerHTML=name==='home'?icon('help')+'あそびかた':icon('home')+'タイトル'
 left.onclick=name==='home'?help:()=>modal('タイトルに もどる？','<p>ここまでの きろくは きえるよ。</p>',[['つづける'],['もどる',home]])
 window.scrollTo(0,0)
 const heading=main.querySelector('h1')
 heading.tabIndex=-1;heading.style.outline='none';heading.focus({preventScroll:true})
}
function home(){
 rounds=[];level=0;deck=[]
 view('home','<section class="intro"><h1 class="logo"><img src="logo.webp" alt="小・中学生クイズ探検隊"></h1><p class="rule">各レベル <b>10</b> 問中 <b>7</b> 問正解でクリア！</p><div class="route">'+[1,2,3,4].map(l=>'<div class="stage"><div class="land"></div><div class="label"><span>Lv.'+l+'</span>'+rangeName(l)+'</div></div>').join('')+'</div>'+button('start',icon('paw')+'スタート','primary')+'</section>')
 $('start').onclick=begin
}
function mix(arr){
 const out=arr.slice()
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
const rangeName=l=>l===4?'中1〜3年':(l*2-1)+'・'+(l*2)+'年生'
const gradeName=g=>g>6?'中学'+(g-6):'小学'+g
const any=items=>items[Math.floor(Math.random()*items.length)]
const questionPools=new Map()
for(const q of BANK){
 const k=q[0]*10+q[1]
 if(!questionPools.has(k))questionPools.set(k,[])
 questionPools.get(k).push(q)
}
const pool=(g,s)=>questionPools.get(10*g+s)
function deal(l){
 const pick=[]
 if(l===4){
  // Two distinct grades per subject, with a random 4/3/3 split.
  const grades=mix([7,8,9])
  mix([0,1,2,3,4]).forEach((s,i)=>{
   for(const j of [2*i,2*i+1])pick.push(any(pool(grades[j%3],s)))
  })
 }else{
  const grades=mix([2*l-1,2*l]),subjects=mix([0,1,2,3])
  subjects.forEach((s,i)=>{
   grades.forEach((g,j)=>{
    const items=pool(g,s)
    const first=any(i%2===j?items.filter(q=>REVISED.has(q)):items)
    pick.push(first)
    if(i===j){
     const group=Math.floor(items.indexOf(first)/5)
     pick.push(any(items.filter((_,n)=>Math.floor(n/5)!==group)))
    }
   })
  })
 }
 return mix(pick)
}
function begin(){
 if(preference&&!audible)audioSet(true)
 level=0;rounds=[];nextLevel()
}
function nextLevel(){
 level++;rounds.push([]);deck=deal(level);question()
}
function current(){return rounds[level-1]}
function score(a){return a.filter(row=>row.correct).length}
function subject(q){return q[0]>6?['国語','数学','理科','社会','英語'][q[1]]:(q[0]<3?simple:subjects)[q[1]]}
function question(){
 locked=false
 const pos=current().length,q=deck[pos],answers=mix(q.slice(3,7)),upper=level>=3
 view('playing','<section class="paper"><div class="bar"><span class="level l'+level+'">Lv.'+level+'　'+rangeName(level)+'</span><span>'+(pos+1)+' / 10 '+(upper?'問':'もん')+'</span></div><div class="track" aria-hidden="true">'+deck.map((_,i)=>'<i class="'+(i<pos?'done':i===pos?'now':'')+'"></i>').join('')+'</div><span class="sub">'+gradeName(q[0])+'年生　'+subject(q)+'</span><h1 class="qtitle">'+q[2]+'</h1><div class="choices">'+answers.map((a,j)=>button('ans'+j,'<b>'+(j+1)+'</b><span>'+a+'</span>','opt')).join('')+'</div><p class="hint">'+(upper?'正しい答えを1つ選んでください':'こたえを ひとつ えらんでね')+'</p></section>')
 answers.forEach((a,i)=>$('ans'+i).onclick=()=>{
  if(locked||mode!=='playing'||pos!==current().length)return
  locked=true
  const btn=$('ans'+i)
  btn.classList.add('chosen')
  main.querySelectorAll('.opt').forEach(b=>b.disabled=true)
  current().push({q,a,correct:q[3]===a})
  const thisRound=current()
  setTimeout(()=>{if(thisRound!==current())return
    if(current().length===10)result();else question()
  },390)
 })
}
function result(){
 const n=score(current()),pass=n>=7,more=pass&&level<4
 const cleared=rounds.map((r,i)=>score(r)>=7?'Lv.'+(i+1):'').filter(Boolean)
 const title=pass?level===4?'全レベルクリア！':'Lv.'+level+' クリア！':'今回は ここまで！'
 view('result','<section class="paper"><h1 class="scoretitle">'+title+'</h1><p class="score">Lv.'+level+'　<strong>'+n+'</strong> / 10 '+(level>2?'問正解':'もん せいかい')+'</p><p class="clear">クリアしたレベル　'+(cleared.join('・')||'なし')+'</p><div class="actions">'+button('go',more?'Lv.'+(level+1)+' にすすむ':'Lv.1 からもういちど','primary')+button('check','こたえあわせ')+'</div><div class="review" id="review"><h2>こたえあわせ</h2><div class="tabs">'+rounds.map((r,i)=>button('tab'+i,'Lv.'+(i+1)+' '+score(r)+'/10')).join('')+'</div><div id="list"></div></div>'+button('again',more?'Lv.'+(level+1)+' にすすむ':'Lv.1 からもういちど','primary')+'</section>')
 $('go').onclick=$('again').onclick=more?nextLevel:begin
 $('check').onclick=()=>$('review').scrollIntoView({block:'start'})
 rounds.forEach((_,i)=>$('tab'+i).onclick=()=>review(i))
 review(level-1)
}
function review(i){
 rounds.forEach((_,j)=>{$('tab'+j).classList.toggle('active',j===i);$('tab'+j).setAttribute('aria-pressed',String(j===i))})
 $('list').innerHTML=rounds[i].map(({q,a,correct},j)=>'<article class="entry"><small>第'+(j+1)+'問　'+gradeName(q[0])+'年生・'+subject(q)+'</small><p>'+q[2]+'</p><div class="'+(correct?'right':'wrong')+'">'+(correct?'○ せいかい！':'× おしい！')+'　あなたのこたえ　'+a+'</div>'+(!correct?'<div class="right">○ せいかい　'+q[3]+'</div>':'')+(q[7]?'<aside>'+q[7]+'</aside>':'')+'</article>').join('')
}
document.addEventListener('keydown',e=>{
 if(dialog.open||mode!=='playing'||locked||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 if(/^[1-4]$/.test(e.key))$('ans'+(Number(e.key)-1)).click()
})
showAudio();home()
