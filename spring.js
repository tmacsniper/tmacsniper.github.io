const $ = selector => document.querySelector(selector)
const canvas = $('canvas'), ctx = canvas.getContext('2d')
const motion = $('#motion'), theme = $('#theme'), gust = $('#gust')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pauseIcon = motion.innerHTML, moonIcon = theme.innerHTML
let paused = reduced.matches, width, height, petals, breeze = 0, time = 0
const random = (min,max) => min + Math.random()*(max-min)
const shape = new Path2D('M0 1C-1 .4 -.85 -.85 -.24 -1L0 -.72 .23 -1C1 -.85 .74 .54 0 1Z')
const paint = ctx.createLinearGradient(-.6,-1,.6,1)
paint.addColorStop(0,'#ffe8ef')
paint.addColorStop(.52,'#ffa1be')
paint.addColorStop(1,'#e95888')

function petal(initial=false){
  const z = Math.random()**1.6
  return {x:initial ? random(0,width) : random(.2,1.45)*width,
    y:initial ? random(0,height) : -25, z, phase:random(0,6.28),
    speed: random(27,50)*(1+z), spin:random(1.3,3.6), life:0}
}
function resize(){
  const dpr = Math.min(devicePixelRatio,2)
  width=innerWidth; height=innerHeight
  canvas.width=width*dpr; canvas.height=height*dpr
  ctx.scale(dpr,dpr)
  petals=Array.from({length:Math.max(32,Math.min(100,width*height/15100))},()=>petal(true))
  render(0)
}
function render(dt){
  time+=dt
  breeze*=Math.exp(-1.65*dt)
  ctx.clearRect(0,0,width,height)
  ctx.fillStyle=paint
  for(let i=petals.length-1;i>=0;i--){
    const p=petals[i], angle=p.phase+time*p.spin, size=3+8*p.z
    p.life+=dt
    p.y+=dt*(p.speed+13*Math.sin(angle)-breeze*77)
    p.x+=dt*(Math.cos(angle*.65)*42-(.53+p.z)*(.07*width+16+20*Math.sin(time*.65)+300*breeze))
    if(p.burst){
      p.y+=p.vy*dt*Math.exp(-p.life*3)
      p.x+=p.vx*dt*Math.exp(-p.life*3)
    }
    if(p.x < -24 || p.y > height+25 || (p.burst && p.life>5)){
      if(p.burst) petals.splice(i,1)
      else {
        petals[i]=petal()
        if(p.x<0){petals[i].x=width+22;petals[i].y=random(0,height*.8)}
      }
      continue
    }
    ctx.save()
    ctx.globalAlpha=(.62+.37*p.z)*(p.burst ? Math.min(1,5-p.life):1)
    ctx.translate(p.x,p.y)
    ctx.rotate(angle*.56+Math.sin(angle))
    ctx.scale(size*(.16+.84*Math.abs(Math.cos(angle))),size)
    ctx.fill(shape)
    ctx.restore()
  }
}
function tick(_,ms){render(Math.min(ms,50)/1000)}
function update(){
  gsap.ticker.remove(tick)
  if(!paused && !document.hidden)gsap.ticker.add(tick)
  motion.setAttribute('aria-label',paused?'播放落樱':'暂停落樱')
  motion.innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 4 20 12 7 20Z" fill="currentColor"/></svg>':pauseIcon
  gust.hidden=paused
  gust.style.display=paused?'none':''
}
motion.onclick=()=>{paused=!paused;update()}
theme.onclick=()=>{
  const dark=document.body.classList.toggle('night')
  theme.setAttribute('aria-label',dark?'切换到白天':'切换到夜晚')
  theme.innerHTML=dark?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>':moonIcon
}
document.addEventListener('click',e=>{
  if(paused || e.target.closest('a,#theme,#motion'))return
  const tree=!!e.target.closest('#gust')
  breeze=1
  for(let i=0;i<22 && petals.length<170;i++){
    petals.push({...petal(),burst:true,x:tree?random(.66,.95)*width:e.clientX,
      y:tree?(width>height?.27:.54)*height:e.clientY, vx:random(-330,580),vy:random(-250,300)})
  }
})
function clock(){$('time').textContent=new Date().toTimeString().slice(0,8)}
clock();setInterval(clock,1000)
resize();update()
addEventListener('resize',resize)
document.addEventListener('visibilitychange',update)
reduced.addEventListener('change',()=>{paused=reduced.matches;update()})
