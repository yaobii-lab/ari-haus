// Each object uses the same 120 × 120 floor, with z measured from the floor up.
function roomDrawing(index){
 const repeat=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('')
 const point=(x,y,z)=>[160+x-y,145+(x+y)*.5-z]
 const pts=p=>p.map(k=>point(...k)).join(' ')
 const poly=(p,c,stroke='')=>`<polygon points="${pts(p)}" fill="${c}" ${stroke}/>`
 const line=(...p)=>`<polyline points="${pts(p)}" fill="none"/>`
 const box=(x,y,z,w,d,h,c='var(--surface)',s='var(--side)',t=c)=>{
  const a=x+w,b=y+d,k=z+h
  return poly([[x,b,z],[a,b,z],[a,b,k],[x,b,k]],s)+poly([[a,y,z],[a,b,z],[a,b,k],[a,y,k]],c)+poly([[x,y,k],[a,y,k],[a,b,k],[x,b,k]],t)
 }
 const transform=(p,mat,content)=>`<g transform="matrix(${mat} ${point(...p).join(' ')})">${content}</g>`
 const wall=(x,y,z,content)=>transform([x,y,z],'1 .5 0 1',content)
 const left=(y,z,content)=>transform([0,y,z],'1 -.5 0 1',content)
 const floor=(x,y,z,content)=>transform([x,y,z],'1 .5 -1 .5',content)
 const round=(x,y,z,r,c)=>floor(x,y,z,`<circle r="${r}" fill="${c}"/>`)
 const rect=(w,h,c)=>`<rect width="${w}" height="${h}" fill="${c}"/>`
 const accent='var(--tone)',dark='var(--ink)',paper='var(--surface)',tint='var(--tint)'
 const base=box(0,0,-8,120,120,8,paper,'var(--side)',paper)+
    '<g opacity=".22" stroke-width=".68">'+repeat(9,j=>line([12*(j+1),0,0],[12*(j+1),120,0]))+'</g>'+
    box(-3,0,-1,3,120,111,paper,tint,paper)+box(0,-3,-1,120,3,111,tint,'var(--wall)',paper)+
    line([0,119,5],[0,0,5],[119,0,5])
 const windowArt=left(100,93,rect(73,51,paper)+`<g transform="translate(3 3)">${rect(67,45,'var(--sky)')}
 <circle cx="49" cy="14" r="7" fill="var(--sun)" stroke="none"/>
 <path class="stars" d="M7 8h3M8.5 6.5v3M29 12h4M31 10v4M59 6h3M60.5 4.5v3" stroke="#fff" stroke-width=".9"/>
 <path d="M0 40V31H8V26H13V36H20V22H29V34H36V30H41V39H55V35H60V30H67V45H0Z" fill="var(--haze)" stroke="none"/>
 <path d="M22 0v45M44 0v45M0 16h67" fill="none"/></g>`)+box(0,26,39,5,76,3)+
    poly([[0,32,0],[0,99,0],[64,115,0],[64,48,0]],'var(--sunbeam)','stroke="none"')
 const pot=(x,y,z)=>box(x-6,y-6,z,13,12,13,paper,tint)+
    wall(x,y,z+13,`<g fill="${accent}"><path d="M0 0Q4 -21 -8 -28Q-15 -14 0 0ZM0 0Q18 -6 13 -20Q0 -19 0 0ZM0 0Q-5 -16 -17 -11Q-13 1 0 0Z"/></g>`)
 const shelf=box(26,1,71,72,8,2)+repeat(7,k=>box(30+k*4,2,73,4,6,11+(k*7%9),paper,k%3?paper:accent))+
     wall(71,5,96,rect(20,23,paper)+`<circle cx="10" cy="11" r="6" fill="${accent}"/>`)
 const table=box(21,12,1,4,32,33)+box(91,12,1,4,32,33)+box(17,9,34,82,39,4,paper,tint)
 const desk=shelf+round(65,66,1,34,tint)+table+box(49,17,38,19,8,2)+box(56,19,40,4,3,7)+
    box(33,18,46,51,3,30,paper,dark)+wall(36,21.1,73,`<g stroke="none">${rect(45,24,accent)}
    <g transform="translate(4 3)">${rect(23,14,paper)}</g><g transform="translate(18 9)" stroke="${dark}" stroke-width=".7">${rect(23,12,paper)}<path d="M0 3H23M3 6H14M3 9H9"/></g></g>`)+
    box(39,32,38,33,11,1)+repeat(3,k=>line([41,34+3*k,39.2],[70,34+3*k,39.2]))+box(78,34,38,6,8,2)+
    box(24,26,38,7,7,9,paper,accent)+pot(107,23,1)+
    round(56,66,3,11,paper)+box(54,63,3,4,4,16,dark)+box(41,51,19,30,30,5)+
    box(44,78,24,3,3,17)+box(65,78,24,3,3,17)+box(40,78,36,32,4,18,paper,accent)+
    box(15,94,1,25,17,4,tint,paper)+box(17,91,5,24,17,3,paper,accent)
 const design=wall(87,0,91,rect(23,28,paper)+repeat(3,j=>`<path d="M4 ${6+7*j}h15" stroke-width="4" stroke="${[accent,'#fb86bd','#7ea6ff'][j]}"/>`))+
    floor(30,24,1,rect(76,72,tint)+repeat(9,j=>`<path d="M${7+j*8} 0v72" stroke-width=".5" opacity=".26"/>`))+
    box(50,16,1,4,4,82)+box(24,31,1,4,5,50)+box(72,31,1,4,5,50)+box(22,28,24,61,7,4,paper,accent)+
    box(25,25,29,55,4,61,paper,paper)+wall(29,29.1,86,`<g stroke="none" class="easel" transform="translate(23.5 26) scale(.25)"></g>`)+
    box(48,26,88,10,4,5,dark)+box(26,35,25,7,2,2,accent)+
    box(11,69,1,21,19,25,paper,tint)+box(16,75,26,8,8,11,accent)+
    line([19,80,37],[15,80,49])+line([20,80,37],[24,78,52])+line([21,81,37],[23,82,49])+
    box(78,63,1,3,3,18)+box(95,63,1,3,3,18)+box(86,80,1,3,3,18)+round(87,71,20,15,accent)+
    box(33,94,1,23,15,1)+box(43,88,2,18,14,1,paper,accent)
 const clock=wall(65,1,81,`<circle r="12" fill="${paper}"/><path class="minute" d="M0 -9V0"/><path class="hour" d="M0 -6V0" stroke-width="1.8" fill="none"/>`)
 const flowers=left(89,47,`<g class="windowBox"><path d="M-2 0H52L50 8H0Z" fill="${paper}"/>
   ${repeat(7,j=>`<g transform="translate(${3+7*j} 0)"><path d="M0 0V-8M0 -2L-3 -5M0 -4L2 -7" fill="none"/>
   <g class="blossom" stroke-width=".55" fill="#ffd673" transform="translate(0 -10)"><path d="M0 -2C-4 -6 -5 0 -2 0C-6 3 -1 5 0 2C2 5 6 2 2 0C6 -3 2 -6 0 -2Z"/><circle r="1" fill="#ff7760"/></g></g>`)}</g>`)
 const lamp=round(16,19,1,7,paper)+line([16,19,1],[16,19,61])+wall(16,19,69,`<circle class="lamp" r="11" fill="var(--sun)"/>`)
 const home=clock+flowers+lamp+round(65,72,1,34,tint)+round(65,72,1,30,accent)+
    box(34,9,2,70,26,41,paper,tint)+box(34,24,3,70,31,14,paper,accent)+
    box(33,24,17,35,27,5)+box(68,24,17,35,27,5)+box(28,14,3,7,42,26)+
    box(103,14,3,7,42,26)+box(85,25,22,15,10,15,accent,tint)+box(39,25,22,18,10,13,tint,accent)+

    box(73,68,1,4,4,16,paper,tint)+round(75,70,18,17,paper)+box(75,70,18,6,6,7,paper,accent)+
    pot(14,93,1)+pot(104,83,1)
 return `<svg viewBox="0 0 320 302" class="houseArt" aria-hidden="true" stroke="var(--ink)" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round" fill="none">
   <path d="M19 209L160 280L288 216L146 146Z" fill="var(--shade)" stroke="none"/>
   ${base}${windowArt}<g class="inside">${[desk,design,home][index]}</g>
 </svg>`
}
