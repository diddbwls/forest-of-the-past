// Visual depth is independent of the two hit regions. Both move with the world.
const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const camera=$('#camera'), gate=$('#gate'), lights=$('#lights'), ctx=lights.getContext('2d')
const dots=Array.from({length:60},()=>[Math.random(),Math.random(),Math.random()*6,Math.random()*2+0.55])
let w,h,start=performance.now(), raf, x=0,y=0,tx=0,ty=0
function resize(){
  w=innerWidth;h=innerHeight
  const d=Math.min(devicePixelRatio,2)
  lights.width=w*d;lights.height=h*d;ctx.setTransform(d,0,0,d,0,0)
}
resize()
addEventListener('resize',resize)
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return
  tx=(.5-e.clientX/w)*14;ty=(.5-e.clientY/h)*10
})
function paint(time){
  const t=(time-start)/1000
  x+=(tx-x)*.055;y+=(ty-y)*.055
  camera.style.translate=x+'px '+y+'px'
  gate.style.translate=x*2.3+'px '+y*2.3+'px'
  ctx.clearRect(0,0,w,h)
  for(const [a,b,phase,r] of dots){
    const z=1+Math.max(0,1-t/2)**2*(r-1)*.6
    const px=w*((a-.5)/z+.5)+18*Math.sin(t*.32+phase)+r*x
    const py=((b*h-t*(r*3)+h*100)%h)+9*Math.cos(t*.46+phase)+r*y
    const glow=ctx.createRadialGradient(px,py,0,px,py,r*5)
    glow.addColorStop(0,'#fffad7');glow.addColorStop(.16,'#ffeb98');glow.addColorStop(.45,'#ffd35255');glow.addColorStop(1,'#ffd35200')
    ctx.globalAlpha=.54+.45*Math.sin(phase+t*r*.67)
    ctx.fillStyle=glow;ctx.fillRect(px-r*5,py-r*5,r*10,r*10)
  }
  raf=requestAnimationFrame(paint)
}
function motion(){
  cancelAnimationFrame(raf)
  if(!reduced.matches&&!document.hidden&&!$('dialog').open)raf=requestAnimationFrame(paint)
  else ctx.clearRect(0,0,w,h)
}
document.addEventListener('visibilitychange',motion)
reduced.addEventListener('change',motion)
new MutationObserver(motion).observe($('dialog'),{attributes:true,attributeFilter:['open']})
motion()

// Locally synthesised stream, wind and intermittent birds, only after a gesture.
let audio,timer
function chirp(){
  const at=audio.currentTime,base=1500+Math.random()*600
  for(let i=0;i<3;i++){
    const o=audio.createOscillator(),g=audio.createGain(),t=at+.17*i
    o.frequency.setValueAtTime(base+i*180,t);o.frequency.exponentialRampToValueAtTime(base*1.5,t+.06)
    o.frequency.exponentialRampToValueAtTime(base,t+.13)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.008,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+.13)
    o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.15)
  }
  timer=setTimeout(chirp,5000+Math.random()*9000)
}
function breeze(){
  const buffer=audio.createBuffer(1,audio.sampleRate*8,audio.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.23
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter()
  source.buffer=buffer;source.loop=true;filter.frequency.value=650
  const lfo=audio.createOscillator(),depth=audio.createGain()
  lfo.frequency.value=.12;depth.gain.value=245
  lfo.connect(depth).connect(filter.frequency);lfo.start()
  source.connect(filter).connect(audio.destination);source.start()
}
const sound=$('#soundBtn')
sound.onclick=async()=>{
  try{
    if(!audio){audio=new AudioContext();breeze()}
    const on=sound.getAttribute('aria-pressed')!=='true'
    if(on){await audio.resume();chirp()}else{clearTimeout(timer);await audio.suspend()}
    sound.setAttribute('aria-pressed',String(on))
    sound.querySelector('use').setAttribute('href',on?'#sound':'#mute')
    sound.querySelector('span').textContent=on?'소리 끄기':'소리 켜기'
  }catch{sound.textContent='소리 미지원';sound.disabled=true}
}
