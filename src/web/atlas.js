const sheets={
  portraits:['imhotep','harkhuf','ptahhotep','sinuhe','hatshepsut','akhenaten','ramesses-ii','nefertari','amenemope','cleopatra-vii'],
  orient:['confucius','yan-hui','zilu','zigong','mencius','xunzi','han-fei','li-si','qin-shi-huang','sima-qian','djoser','pepi-ii','thutmose-iii','nefertiti','tutankhamun'],
  classic:['socrates','plato','aristotle','alexander','xenophon','caesar','antony','augustus','cicero','octavia']
}
export function portrait(p){
  const [file,ids]=Object.entries(sheets).find(([,list])=>list.includes(p.id))
  const i=ids.indexOf(p.id),rows=ids.length/5
  return '<span class="face" aria-hidden="true" style="background-image:url(/assets/'+file+'.webp);background-size:500% '+rows*100+'%;background-position:'+(i%5*25)+'% '+Math.floor(i/5)*100/(rows-1)+'%"></span>'
}

const periods=[
  [-2000,'기원전 3천년기'],[-1000,'기원전 2천년기'],[-500,'기원전 10~6세기'],
  [-300,'기원전 5~4세기'],[-100,'기원전 3~2세기'],[Infinity,'기원전 1세기 이후']
]
const regionNames={전체:'전체',이집트:'이집트',동양:'고대 중국',서양:'그리스·로마'}
let region='전체',chosen='imhotep',position=0,edgeIndex=0
export function atlas({people,relations,frame,btn,link,esc,icon,chat}){
  const find=id=>people.find(p=>p.id===id)
  const $=selector=>document.querySelector(selector)
  const list=()=>people.filter(p=>region==='전체'||p.region===region)
  const name=p=>esc(p.name)
  const renderList=()=>{
    const filtered=list()
    if(!filtered.includes(find(chosen)))chosen=filtered[0].id
    $('#regions').innerHTML=Object.entries(regionNames).map(([key,label])=>
      '<button data-region="'+key+'" aria-pressed="'+(key===region)+'">'+label+' <small>'+(key==='전체'?people:people.filter(p=>p.region===key)).length+'</small></button>').join('')
    let last
    $('#roll').innerHTML=filtered.map(p=>{
      const era=periods.find(([end])=>p.year<end)[1]
      const line=last===era?'':'<h4>'+era+'</h4>'
      last=era
      return line+'<button class="person" data-person="'+p.id+'">'+portrait(p)+'<span><strong>'+name(p)+'</strong><small>'+esc(p.era)+' · '+esc(p.role)+'</small></span>'+icon('next')+'</button>'
    }).join('')
    $('#roll').scrollTop=position
  }
  function graph(){
    const p=find(chosen)
    const edges=relations.filter(e=>[e.from,e.to].includes(chosen)).map(e=>({...e,other:find(e.from===chosen?e.to:e.from)})).sort((a,b)=>a.other.year-b.other.year)
    const point=i=>(i+.5)*100/edges.length
    const edge=edges[edgeIndex]
    const rows=edges.map((e,i)=>{
      const at=point(i)
      const path='M0 50 C25 50 19 '+at+' 45 '+at+' H100'
      return '<div class="branch'+(['사상 계승','후대의 기록','대화편의 영향','정책 전환','학설 비판'].includes(e.label)?' indirect':'')+'" style="--row:'+at+'%">'+
        '<svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="'+path+'"/></svg>'+
        '<button class="edge" aria-pressed="'+(edgeIndex===i)+'" data-edge="'+i+'" aria-label="'+name(p)+' · '+esc(e.label)+' · '+name(e.other)+' 기록 보기">'+
        '<span>'+esc(e.label)+'</span></button>'+
        '<button class="other" data-person="'+e.other.id+'">'+portrait(e.other)+'<b>'+name(e.other)+'</b></button></div>'
    }).join('')
    const info=edge?'<div class="relationSource" aria-live="polite"><strong>'+name(find(edge.from))+' · '+name(find(edge.to))+'</strong> '+esc(edge.detail)+' '+link(edge.url,edge.title)+'</div>':
       '<p class="caption">현재 인물 목록에서 문헌으로 확인한 연결이 없어요.</p>'
    $('#network').innerHTML='<div class="graphTitle"><h4>인물 관계도</h4>'+(edges.length?'<small>관계명을 눌러 근거 보기</small>':'')+'</div>'+
      (edges.length?'<div class="tree" style="--rows:'+edges.length+'"><div class="root">'+portrait(p)+'<strong>'+name(p)+'</strong></div>'+rows+'</div>'+ (rows.includes('branch indirect')?'<small class="key">점선은 사상·기록·정책의 연결이에요.</small>':''):'')+info
  }
  function detail(){
    edgeIndex=0
    const p=find(chosen)
    $('#roll').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.person===chosen)))
    $('#detail').innerHTML='<div class="who">'+portrait(p)+'<div><small>'+esc(p.era)+' · '+esc(p.kind)+'</small><h3>'+name(p)+'</h3><p>'+esc(p.years)+'</p></div></div>'+
      '<p class="quote">'+esc(p.greeting)+'</p><div class="actions">'+btn('profile','인물과 기록')+btn('person:'+p.id,'상담 시작'+icon('next'),'solid')+'</div>'+
      '<section id="network"></section>'
    graph()
    $('#detail').scrollTop=0
  }
  frame('gallery','고민상담소','<div class="atlas"><section class="register"><div id="regions"></div><div id="roll" aria-label="연대순 상담자"></div></section>'+
    '<section class="panel"><button id="toList">'+icon('back')+' 연대표</button><div id="detail"></div></section></div>'+
    '<p class="caption">연대는 활동 시기나 문헌의 추정 시기를 포함해요. 초상과 상담은 기록을 바탕으로 한 창작이에요.</p>')
  renderList();detail()
  const board=$('.atlas')
  $('#roll').onscroll=e=>{position=e.target.scrollTop}
  $('#toList').onclick=()=>{
    board.classList.remove('focused')
    $('#roll').scrollTop=position
    $('#roll [aria-pressed=true]').focus()
  }
  board.onclick=ev=>{
    const button=ev.target.closest('button')
    if(!button)return
    const d=button.dataset
    if(d.region){
      region=d.region;position=0;chosen=list()[0].id
      renderList();detail()
      $('#regions [aria-pressed=true]').focus()
    }else if(d.person){
      chosen=d.person
      if(region!=='전체'&&region!==find(chosen).region){region='전체';renderList()}
      detail()
      const row=$('#roll [aria-pressed=true]')
      row.scrollIntoView({block:'nearest'})
      position=$('#roll').scrollTop
      board.classList.add('focused')
      $('#detail .solid').focus({preventScroll:true})
    }else if(d.edge!==undefined){
      edgeIndex=Number(d.edge)
      graph()
      $('#network [aria-pressed=true]').focus({preventScroll:true})
      $('.relationSource').scrollIntoView({block:'nearest'})
    }else if(d.open==='profile'){
      ev.stopPropagation();chat(find(chosen))
    }
  }
}
