// Geometry is drawn locally. Every study uses the same three room indices.
const series = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('')
const svg = (content, box='-100 -100 200 200', cls='art') =>
  '<svg class="'+cls+'" viewBox="'+box+'" fill="none" stroke="currentColor" aria-hidden="true">'+content+'</svg>'
const wire = i => svg([
  series(22,j=>`<ellipse rx="70" ry="30" cy="${j*4.5-47}" transform="rotate(-18)"/>`),
  series(23,j=>`<rect x="-57" y="-57" width="114" height="114" transform="rotate(${j*4}) scale(${1-j*.025})"/>`),
  series(24,j=>`<ellipse rx="31" ry="58" cy="-23" transform="rotate(${j*15})"/>`)
][i])
const glyphs = [
  ['000001000','000000100','000000010','111111111','000000010','000000100','000001000'],
  ['000111000','001000100','010010010','100111001','010010010','001000100','000111000'],
  ['000010000','000111000','001111100','011111110','110000011','010010010','011111110']
]
const pixel = i => svg(glyphs[i].map((r,y)=>[...r].map((p,x)=>p==='1'?`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="currentColor" stroke="none"/>`:'').join('')).join(''),'0 0 9 7')
const instrument = i => svg(`<g stroke-width=".6">
${series(4,j=>`<path d="M-91 -82h18m-9 -9v18" transform="rotate(${j*90})"/>`)}
<path d="M0 -95V95M-95 0H95" stroke-dasharray="1 3"/>
${series(96,j=>`<path d="M0 -73v${j%8?4:9}" transform="rotate(${j*3.75})"/>`)}
${[series(15,j=>`<path d="M${(j-7)*5} -33v${28+20*Math.sin(j*.52)+j*2}" stroke-width="2"/>`),
series(13,j=>`<circle r="${20+2.4*j}" stroke-dasharray="${2+j%4} 3 ${7+j} 5"/>`),
series(18,j=>`<ellipse rx="${5+j*2.3}" ry="46" transform="rotate(25)"/>`)][i]}</g>`)
const print = i => svg([
 series(24,j=>`<path d="M-100 ${j*9-105}q50 -65 100 0t100 0" stroke-width="4"/>`),
 series(24,j=>`<circle r="${4+j*5}" stroke-width="2.5"/>`),
 series(40,j=>`<path d="M0 0l-6 -150h12Z" fill="currentColor" transform="rotate(${j*9})"/>`)
][i])
const plan = svg(`
<g stroke-width="1.5">
<path d="M90 100H530V200H810V460H90V100M370 100V230M370 310V460M530 200V310H450M370 310h18M620 310H810M560 310v150"/>
<path d="M90 265h16v80H90M440 100v12h70v-12M700 460v-12h66v12"/>
</g><g stroke-width=".7"><path d="M370 230h-80a80 80 0 0 0 80 80M450 310v63a63 63 0 0 1-63-63M620 310v-90a90 90 0 0 0-90 90"/>
<path d="M90 80V35m0 20h720m0 135V35M370 80V35M530 80V35M65 100H30m18 0v360m-18 0h35M90 490h720" stroke-dasharray="3 2"/>
<path d="M83 62l14 -14m266 14l14 -14m146 14l14 -14m266 14l14 -14M40 108l16 -16M40 468l16 -16"/>
<path d="M105 115h115v50H105zM130 165v24h38v-24M799 226h-14v60h14z"/>
${series(10,j=>`<path d="M${385+j*14} 116v48h14v-48z"/>`)}</g>
<g stroke="none" font-family="monospace" fill="currentColor" font-size="12" text-anchor="middle"><text x="230" y="44">280</text><text x="450" y="44">160</text><text x="670" y="44">280</text><text x="455" y="509">720</text></g>`,'0 0 900 540')
const orbit = svg(`<g transform="rotate(-22)">
${[0,1,2,3].map(j=>`<ellipse rx="${106+j*62}" ry="${63+j*31}" stroke-width=".7" ${j===3?'stroke-dasharray="2 4"':''}/>`).join('')}
<path d="M-310 0H310M0 -200V200" stroke-width=".45"/>
</g>${series(60,j=>`<path d="M0 -201v${j%5?3:9}" transform="rotate(${j*6})"/>`)}`,'-340 -215 680 430')
const star = svg(series(12,j=>`<rect x="-10" y="-95" width="20" height="97" rx="1" transform="rotate(${j*30})" stroke="none" fill="currentColor"/>`))
const landscape = svg(series(62,j=>{
  const d=series(161,k=>{
    const x=k*8, y=355+j*5-245*Math.exp(-(((x-825+j*4)/245)**2))*Math.cos(j*.032+k*.022-1.7)
    return (k?'L':'M')+x+' '+(y+32*Math.cos(x*.012+j*.09)+18*Math.sin(x*.018-j*.06)).toFixed(1)
  })
  return '<path d="'+d+'V700H0Z" fill="var(--sky)" stroke-width=".85"/>'
}),'0 0 1280 610','terrain')

// Depth-sorted samples of a trefoil or a deformed sphere, with pointer-driven rotation.
function sculpture(canvas, knot) {
  const ctx=canvas.getContext('2d'), tau=Math.PI*2
  const points=[]
  for(let j=0;j<(knot?270:96);j++){
    const t=tau*j/(knot?270:96)
    for(let i=0;i<(knot?12:72);i++){
      const u=knot?tau*i/12:Math.PI*i/72
      if(knot){
        const a=2+Math.cos(3*t)+.48*Math.cos(u)
        points.push([a*Math.cos(2*t),a*Math.sin(2*t),Math.sin(3*t)+.48*Math.sin(u),j])
      }else{
        const a=(2.73+.38*Math.sin(3*t+4*u)*Math.sin(u)+.13*Math.cos(8*u))
        points.push([a*Math.sin(u)*Math.cos(t),a*Math.cos(u),a*Math.sin(u)*Math.sin(t),j])
      }
    }
  }
  let angle=.28,target=.28,tilt=.6,aim=.6,frame=0
  function draw(){
    angle+=(target-angle)*.1
    tilt+=(aim-tilt)*.1
    const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt)
    const cloud=points.map(([x,y,z,j])=>{
      const xx=x*ca-z*sa,zz=x*sa+z*ca
      return [xx,y*ct-zz*st,y*st+zz*ct,j]
    }).sort((a,b)=>a[2]-b[2])
    ctx.clearRect(0,0,1000,1000)
    for(const [x,y,z,j] of cloud){
      const l=(knot?118:137)*(1+z*.035), px=500+x*l,py=500+y*l
      if(knot){
        const s=10+z*1.15,h=190+j*2
        ctx.fillStyle='hsl('+h+' 88% '+(64+z*6)+'%)'
        ctx.fillRect(px,py,s,s)
        ctx.fillStyle='hsl('+h+' 62% '+(36+z*6)+'%)'
        ctx.fillRect(px,py+s,s,3)
      }else{
        ctx.fillStyle='rgba(228,249,255,'+(.54+z*.14)+')'
        ctx.beginPath();ctx.arc(px,py,2.05+z*.45,0,tau);ctx.fill()
      }
    }
    frame=Math.abs(target-angle)+Math.abs(aim-tilt)>.003?requestAnimationFrame(draw):0
  }
  draw()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    window.addEventListener('pointermove',e=>{
      target=(e.clientX/innerWidth-.5)*2+.28
      aim=e.clientY/innerHeight+.1
      if(!frame) frame=requestAnimationFrame(draw)
    })
  }
}
