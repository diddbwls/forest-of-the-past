import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'
const devUrl='http://localhost:8787/'
await mkdir('qa',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
for(const [width,height] of [[390,844],[1440,900],[320,568],[768,1024],[844,390]]){
 const key=width+'x'+height
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:width===1440?'no-preference':'reduce',hasTouch:width<900})
 const p=await ctx.newPage()
 const errors=[]
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>errors.push(String(e)))
 let calls=0,phase='NO_KEY'
 await p.route('**/api/chat',async route=>{
    calls++
    const json=route.request().postDataJSON()
    assert.equal(json.personaId,'imhotep')
    assert.equal(json.messages.at(-1).content,'고민이 있어요.')
    if(phase==='NO_KEY')return route.fulfill({status:503,json:{code:'NO_KEY',error:'아직 상담소 문을 열지 않았어요. 그동안 지혜의 책을 펼쳐 보세요.'}})
    if(phase==='BUDGET')return route.fulfill({status:429,json:{code:'BUDGET',error:'준비한 상담 예산을 모두 사용했어요. 지혜의 책은 계속 열려 있어요.'}})
    await delay(450)
    return route.fulfill({json:{reply:'어떤 부분에서 막혔는지 하나씩 나눠 볼까요?'}})
 })
 const click=s=>p.locator(s).first().click()
 const snap=async name=>{
   await p.evaluate(()=>document.fonts.ready)
   await delay(width===1440?340:60)
   const overflow=await p.evaluate(()=>[...document.querySelectorAll('dialog[open] .body, dialog[open] .bar,dialog[open] .compose,dialog[open] .cast')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className))
   assert.deepEqual(overflow,[])
   await p.screenshot({path:'qa/'+key+'-'+name+'.jpg',quality:83})
 }
 const esc=()=>p.keyboard.press('Escape')
 await p.route('**/data/cards.json',async route=>{
   const response=await route.fetch()
   const cards=await response.json()
   const score=c=>width===1440?(c.hieroglyphs?.length||0):c.text.length
   const chosen=cards.findIndex(c=>score(c)===Math.max(...cards.map(score)))
   await p.evaluate(value=>{Math.random=()=>value},(chosen+.1)/cards.length)
   await route.fulfill({response,json:cards})
 })

 await p.goto(devUrl)
 await p.waitForSelector('.stump')
 if(width===1440)await delay(2050)
 else assert.equal(await p.locator('#gate').evaluate(e=>getComputedStyle(e).display),'none')
 await snap('forest')
 for(const place of ['.hut span','.stump span']){
    const box=await p.locator(place).boundingBox()
    assert(box.x>=0&&box.x+box.width<=width&&box.y+box.height<=height,JSON.stringify({width,box}))
 }
 await p.keyboard.press('Tab')
 assert(await p.locator('.hut').evaluate(e=>e.matches(':focus-visible')))
 await p.keyboard.press('Enter')
 await p.waitForSelector('.person')
 assert.equal(await p.locator('.person').count(),10)
 await snap('people')
 await click('.person')
 await click('[data-open=evidence]')
 await snap('evidence')
 await click('[data-open=chat]')
 await p.fill('textarea','고민이 있어요.')
 await click('#sendBtn')
 await p.waitForSelector('.fail')
 await snap('closed')
 phase='BUDGET'
 await click('#sendBtn')
 await p.getByText(/준비한 상담 예산/).waitFor()
 await snap('budget')
 phase='ready'
 await click('#sendBtn')
 await p.waitForSelector('.typing')
 assert(await p.isDisabled('#sendBtn'))
 await p.waitForSelector('.assistant')
 await snap('chat')
 await esc()
 await click('header [data-open=saved]')
 await p.waitForSelector('.empty')
 await esc()
 await click('.stump')
 await p.waitForSelector('.leaf')
 await snap('book')
 const quote=await p.textContent('blockquote')
 await click('#mark')
 await click('.turn')
 assert.notEqual(await p.textContent('blockquote'),quote)
 await click('[data-open=prev]')
 assert.equal(await p.textContent('blockquote'),quote)
 await click('[data-open=source]')
 await snap('source')
 if(width===1440)assert(await p.evaluate(()=>document.fonts.check('26px "Noto Sans Egyptian Hieroglyphs"','𓀀')))
 await esc()
 await click('header [data-open=saved]')
 await click('.savedItem')
 assert.equal(await p.textContent('blockquote'),quote)
 await esc()
 await click('#soundBtn')
 await p.waitForSelector('#soundBtn[aria-pressed=true]')
 await click('#soundBtn')
 assert.equal(calls,3)
 assert.deepEqual(errors,[])
 console.log(key,'passed')
 await ctx.close()
}
}finally{await browser.close()}
