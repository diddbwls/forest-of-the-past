import {illuminate} from './forest.js'
import {portrait,atlas} from './atlas.js'
const $=s=>document.querySelector(s)
const sheet=$('#sheet'), shell=$('#shell')
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>'
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'
const byId=(list,id)=>list.find(x=>x.id===id)
const btn=(key,label,cls='text')=>'<button class="'+cls+'" data-open="'+key+'">'+label+'</button>'
const sources='<p class="credits">Peter Dils 편집 · Simon D. Schweitzer, '+link('https://github.com/simondschweitzer/aed-tei','AED-TEI (2019)')+' · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'<br>독일어 판본에서 한국어로 옮기고 오늘의 해석을 덧붙였어요. 번역과 해석은 AI가 작성했고 이집트학 전문가의 감수 전이에요.</p>'
let page, people, relations, cards, current, history=[], saved=[], active, fromSaved=false
let chats=new Map(), memoryOnly=false
try{const v=JSON.parse(localStorage.getItem('forest:saved')||'[]');if(Array.isArray(v))saved=v}catch{memoryOnly=true}
async function load(name){
  const res=await fetch('/data/'+name+'.json')
  if(!res.ok)throw Error()
  return res.json()
}
function frame(type,title,body,back=''){
  page=type
  sheet.className=type
  shell.innerHTML='<div class="bar">'+(back?'<button data-open="'+back+'" aria-label="뒤로">'+icon('back')+'</button>':'<i></i>')+
    '<h2 id="title" tabindex="-1">'+title+'</h2><button aria-label="숲으로 돌아가기" data-open="close">'+icon('close')+'</button></div>'+
    '<div class="body">'+body+'</div>'
  if(!sheet.open)sheet.showModal()
  $('#title').focus({preventScroll:true})
}
function guide(){
  frame('guide','숲 안내','<article><img width="56" src="/assets/lotus.svg" alt=""><h3>과거의 숲에 오신 걸 환영해요</h3>'+
    '<h4>오두막의 고민상담소</h4><p>이집트와 고대 중국, 그리스·로마의 인물에게 말을 걸어 보세요. 연대표에서 인물을 고르고 관계도에서 이웃한 초상을 누르면 그 사람이 중심에 와요. 선 위의 관계명을 누르면 근거가 열려요. 초상과 상담 말투는 기록을 바탕으로 새로 만들었어요. 인물마다 ‘인물과 기록’에서 근거를 볼 수 있어요.</p>'+
    '<p>AI 역할극은 실제 어록이나 전문 상담과 달라요. 답변을 위해 최근 대화 최대 7개가 OpenAI에 전송돼요. 개인정보는 적지 마세요. 이 사이트는 대화를 서버에 보관하지 않아요. 새로고침하면 대화가 사라져요.</p>'+
    '<h4>그루터기의 지혜의 책</h4><p>마음속으로 고민을 떠올리고 준비가 되면 책을 넘겨 보세요. 두 편의 고대 이집트 교훈문학에서 한 대목을 무작위로 펼쳐요. 책갈피는 이 브라우저에만 남아요. 상담소가 쉬는 날에도 책은 열려 있어요.</p>'+sources+'</article>')
}
function gallery(){
  atlas({people,relations,frame,btn,link,esc,icon,chat:p=>{active=p;evidence('people')}})
}
function evidence(back='chat'){
  const p=active
  frame('guide','인물과 기록','<article>'+portrait(p)+'<h3>'+esc(p.name)+'</h3><p class="sub">'+[p.era,p.role,p.kind].map(esc).join(' · ')+
    '</p><p>'+esc(p.dating)+'</p><h4>기록에 남은 이야기</h4>'+p.evidence.map(e=>'<p>'+esc(e.detail)+'<br>'+link(e.url,e.title)+'</p>').join('')+
    '<h4>상담 방향 · 창작 설정</h4><p><strong>'+esc(p.lens)+'</strong><br>'+esc(p.interpretation)+'</p><p>'+esc(p.limits)+'</p>'+btn('person:'+p.id,'상담 시작','solid')+'</article>',back)
}
function transcript(chat){
  if(page!=='chat'||chat!==chats.get(active.id))return
  const log=$('#log')
  log.innerHTML='<div class="line">'+esc(active.greeting)+'</div>'+chat.messages.map(m=>'<div class="line '+m.role+'">'+esc(m.content)+'</div>').join('')+
    (chat.loading?'<div class="typing" role="status">답장을 쓰고 있어요…</div>':'')+
    (chat.error?'<div class="fail" role="alert">'+esc(chat.error)+' '+btn('book','지혜의 책 열기')+'</div>':'')
  log.scrollTop=log.scrollHeight
  const t=$('textarea')
  t.disabled=chat.loading
  $('#sendBtn').disabled=chat.loading||!t.value.trim()
  $('#count').textContent=t.value.length+' / 500'
}
function chatView(){
  const p=active
  if(!chats.has(p.id))chats.set(p.id,{messages:[],draft:''})
  const chat=chats.get(p.id)
  frame('chat','고민상담소','<div class="profile">'+portrait(p)+'<div><h3>'+esc(p.name)+'</h3><small>'+esc(p.era)+' · '+esc(p.kind)+'</small></div>'+btn('evidence','인물과 기록')+'</div>'+
    '<div id="log" role="log" aria-label="대화"></div><form><p>AI 역할극 · 최근 대화를 OpenAI에 전송해요. 개인정보는 빼 주세요.</p>'+
    '<div class="compose"><textarea aria-label="고민" placeholder="어떤 고민이 있나요?" rows="2" maxlength="500"></textarea><small id="count"></small><button id="sendBtn" aria-label="보내기">'+icon('send')+'</button></div></form>','people')
  const input=$('textarea'),form=$('form')
  input.value=chat.draft
  input.oninput=()=>{
    chat.draft=input.value
    $('#count').textContent=input.value.length+' / 500'
    $('#sendBtn').disabled=!input.value.trim()||chat.loading
  }
  input.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey&&!matchMedia('(pointer:coarse)').matches){
      e.preventDefault();form.requestSubmit()
    }
  }
  transcript(chat)
  form.onsubmit=async e=>{
    e.preventDefault()
    if(!input.value.trim()||chat.loading)return
    const content=input.value.trim()
    chat.loading=true;chat.error='';chat.draft=input.value=''
    chat.messages.push({role:'user',content})
    transcript(chat)
    try{
      const response=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({personaId:p.id,messages:chat.messages.slice(-7)}),signal:AbortSignal.timeout(32000)})
      const data=await response.json()
      if(!response.ok||!data.reply){chat.error=data.error;throw Error()}
      chat.messages.push({role:'assistant',content:data.reply})
    }catch{
      chat.messages.pop()
      chat.error||='답장을 받지 못했어요. 연결을 확인한 뒤 다시 보내 주세요.'
      chat.draft=content
    }finally{
      chat.loading=false
      if(page==='chat'&&active===p&&sheet.open){
        $('textarea').value=chat.draft
        transcript(chat)
        if(!matchMedia('(pointer:coarse)').matches)$('textarea').focus()
      }
    }
  }
}
function prepare(){
  frame('ritual','지혜의 책','<article><div class="cover"><div><img src="/assets/lotus.svg" alt=""><i></i>'+icon('star')+'</div></div>'+
    '<h3>고민을 마음속으로<br>떠올려 보세요.</h3><p>준비가 되면 지혜의 책을 넘겨 보세요.</p>'+
    btn('reveal','책장 넘기기 '+icon('next'),'solid')+'</article>')
}
async function draw(){
  if(page!=='ritual')return
  const turn=ticket
  page='opening'
  $('.ritual button.solid').disabled=true
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('.cover').classList.add('turning')
    await new Promise(resolve=>setTimeout(resolve,560))
  }
  if(turn!==ticket||!sheet.open)return
  fromSaved=false
  const pool=cards.filter(c=>!history.includes(c))
  current=pool[Math.floor(Math.random()*pool.length)]
  history.push(current)
  if(history.length>Math.min(12,cards.length-1))history.shift()
  book()
}
function markLabel(){
  const on=saved.includes(current.id)
  $('#mark').innerHTML=icon('bookmark')+(on?'책갈피 해제':'책갈피')
  $('#mark').setAttribute('aria-pressed',String(on))
  $('#saveNote').textContent=memoryOnly?'이 창에서만 저장할 수 있어요.':''
}
function book(){
  const c=current
  const papyrus=c.id.startsWith('P')?'프리스 파피루스':'대영박물관 파피루스 EA 10474'
  frame('reader','지혜의 책','<div class="spread"><article class="leaf left"><small>고대 이집트 · '+esc(c.topic)+'</small>'+
    '<img src="/assets/lotus.svg" width="64" alt=""><blockquote>'+esc(c.text)+'</blockquote></article>'+
    '<article class="leaf right"><small>이 구절의 출처</small><h3>『'+esc(c.work)+'』</h3><cite>'+papyrus+'<br>'+esc(c.location)+'</cite>'+
    '<div class="sourceDetail">Peter Dils 편집 · AED-TEI (2019)<br>'+link(c.source,'해당 구절 확인')+'</div>'+btn('source','문헌과 번역 보기')+'</article></div>'+
    '<div class="booknav"><button id="mark" data-open="mark"></button>'+btn('book','다른 고민 떠올리기'+icon('next'),'turn')+'</div><small id="saveNote" role="status"></small>',fromSaved?'saved':'')
  markLabel()
}
function source(){
  const c=current
  frame('guide','문헌과 번역','<article><h3>'+esc(c.work)+' '+esc(c.location)+'</h3>'+
    (c.hieroglyphs?'<h4>상형문자 부호</h4><p class="glyphs">'+esc(c.hieroglyphs)+'</p>':'')+
    '<h4>고대 이집트어를 옮겨 쓴 표기</h4><p>'+esc(c.transliteration)+'</p><h4>독일어 판본</h4><p lang="de">'+esc(c.original)+'</p>'+
    '<h4>한국어 번역</h4><p>'+esc(c.text)+'</p><h4>오늘의 해석 · 창작</h4><p>'+esc(c.interpretation)+'</p>'+link(c.source,'판본의 해당 구절')+sources+'</article>','reading')
}
function bookmarks(){
  const list=saved.map(id=>byId(cards,id)).filter(Boolean)
  frame('saved','책갈피',(list.length?'<div class="saves">'+list.map(c=>btn('savedCard:'+c.id,'<small>'+esc(c.topic)+'</small>'+esc(c.text)+icon('next'),'savedItem')).join('')+'</div>':
    '<div class="empty">'+icon('bookmark')+'<h3>아직 꽂아 둔 책갈피가 없어요.</h3><p>다시 읽고 싶은 구절에 책갈피를 꽂아 보세요.</p></div>')+btn('book','지혜의 책 펼치기','solid'))
}
let ticket=0
async function openPage(action){
  const seq=++ticket
  if(!sheet.open&&['people','book'].includes(action)){
    await illuminate(action)
    if(seq!==ticket)return
  }
  const [key,id]=action.split(':')
  if(key==='close'){sheet.close();return}
  if(key==='guide')return guide()
  if(key==='mark'){
    saved=saved.includes(current.id)?saved.filter(x=>x!==current.id):[current.id,...saved]
    try{localStorage.setItem('forest:saved',JSON.stringify(saved))}catch{memoryOnly=true}
    markLabel();return
  }
  const needsPeople=key==='people'&&!people, needsBook=['saved','book'].includes(key)&&!cards
  if(needsPeople||needsBook){
    frame('wait','과거의 숲','<p role="status">기록을 불러오고 있어요…</p>')
    try{
      if(needsPeople)[people,relations]=await Promise.all([load('personas'),load('relations')])
      if(needsBook)cards=await load('cards')
    }catch{
      if(seq===ticket)frame('wait','과거의 숲','<p role="alert">기록을 열지 못했어요.</p>'+btn(key,'다시 불러오기','solid'))
      return
    }
    if(seq!==ticket||!sheet.open)return
  }
  if(key==='person'){active=byId(people,id);return chatView()}
  if(key==='savedCard'){current=byId(cards,id);fromSaved=true;return book()}
  const screens={chat:chatView,people:gallery,evidence,source,book:prepare,reveal:draw,reading:book,saved:bookmarks}
  screens[key]?.()
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-open]')
  if(target)openPage(target.dataset.open)
  if(e.target===sheet)sheet.close()
})
sheet.addEventListener('close',()=>{page=null;ticket++;delete $('#forest').dataset.destination})
