import {ease,gate} from './space'
import {sin,cos,clamp,type Line} from '../src/shapes'
const white='#fff6e8',pink='#ffc8df',blue='#a2ddff',honey='#ffdb9f'
type Style='bold'|'small'|'italic'|'roman'
type Word=(text:string,start:number,end:number,x:number,y:number,size:number,style?:Style,color?:string,opts?:Record<string,any>)=>void
// Each row gives a word count, anchor, size, type and movement.
// The word clock belongs to the recording, including short pickups and held vowels.
type Row=[number,number,number,number,Style,string?,string?,number?]
const score:Record<number,Row[]>={
 12:[[2,174,238,55,'roman',white,'glide'],[1,200,369,80,'italic',blue,'ink'],[1,250,460,53,'italic',white,'rise']],
 13:[[3,185,597,47,'italic'],[1,200,687,91,'bold',pink,'spin']],
 14:[[2,154,636,43,'italic',white,'dream'],[3,210,699,54,'roman',pink,'dream']],
 15:[[1,196,645,89,'italic',pink,'ink'],[2,247,714,43,'roman']],
 16:[[2,195,163,55,'roman',white,'rise'],[3,213,227,52,'italic',blue,'dream']],
 17:[[2,157,623,38,'small'],[1,223,683,83,'italic',pink,'ink'],[2,272,753,42,'italic']],
 18:[[1,194,551,75,'bold',white,'glide'],[2,211,631,42,'roman'],[2,193,697,56,'italic',pink,'dream']],
 19:[[1,199,586,71,'bold',blue,'outline'],[2,211,670,57,'italic',white,'ink']],
 20:[[2,184,604,44,'small'],[2,136,678,57,'italic',pink,'glide'],[1,292,683,80,'bold',white,'rise']],
 21:[[2,205,527,55,'italic'],[1,197,608,85,'bold',white,'glide'],[2,192,700,56,'italic',blue]],
 22:[[1,165,233,94,'italic',pink,'path',-.085],[3,238,313,42,'roman',white,'path',.065]],
 23:[[1,94,151,38,'italic'],[2,207,222,54,'bold',white,'glide'],[3,204,301,58,'italic',blue,'path']],
 24:[[1,141,149,72,'italic',pink,'bloom'],[1,285,156,37,'roman'],[2,169,219,46,'italic'],[2,215,277,49,'roman']],
 25:[[3,176,155,48,'italic',white,'dream'],[2,197,239,74,'italic',pink,'bloom']],
 26:[[2,172,160,51,'roman',white,'dream'],[2,222,236,61,'italic',pink,'ink']],
 27:[[3,183,154,58,'italic',white,'dream'],[1,235,243,86,'roman',honey,'ink']],
 28:[[1,196,224,86,'italic',white,'dream']],
 29:[[2,163,351,56,'italic',white,'wave'],[1,276,414,34,'roman'],[2,190,477,62,'italic',blue,'wave']],
 30:[[1,196,405,104,'italic',blue,'wave'],[3,207,492,44,'italic',white,'rise']],
 31:[[1,94,620,35,'small'],[2,218,685,71,'italic',blue,'wave']],
 32:[[3,185,593,52,'roman',white,'glide'],[1,209,680,81,'bold',blue,'outline']],
 33:[[1,143,570,69,'italic',white,'wave'],[1,233,673,101,'italic',pink,'ink',-.13]],
 34:[[2,157,245,54,'bold',white,'glide'],[1,248,335,72,'italic'],[1,197,435,130,'bold',pink,'pulse'],[1,209,551,59,'italic']],
 35:[[3,202,379,46,'italic',white,'path'],[1,200,467,78,'bold',blue,'split']],
 36:[[2,149,593,49,'roman'],[1,212,656,68,'italic',white,'ink'],[1,247,723,34,'small',blue]],
 37:[[3,189,616,52,'italic',white,'wave'],[1,200,701,78,'bold',blue,'spin']],
 38:[[2,139,569,49,'italic'],[1,286,612,42,'small',pink],[2,199,685,75,'roman',white,'split']],
 39:[[3,180,590,48,'italic',white,'dream'],[1,175,666,75,'italic',honey,'ink'],[1,268,732,50,'roman']],
 40:[[1,163,145,71,'italic',pink,'bloom'],[1,286,154,34,'roman'],[3,203,220,48,'italic']],
 41:[[3,172,603,45,'italic',white,'rise'],[3,210,674,54,'roman',honey,'glide']],
 42:[[2,159,584,55,'italic',white,'path',-.06],[2,207,677,58,'italic',blue,'path',.06]],
 43:[[2,194,596,51,'bold',white,'glide'],[3,212,680,52,'italic',pink,'wave']],
 44:[[2,126,158,49,'italic',pink,'glide'],[3,246,223,48,'italic',blue,'glide']],
 45:[[3,185,593,46,'italic'],[2,200,680,74,'bold',white,'rise']],
 46:[[2,143,479,40,'roman'],[2,234,535,53,'italic',white,'dream'],[1,191,645,124,'italic',honey,'ink']],
 47:[[1,112,344,55,'italic',white,'dream'],[2,209,419,64,'roman',white,'dream'],[1,246,528,89,'italic',honey,'ink']],
 48:[[1,199,443,90,'italic',white,'dream']],
 49:[[1,115,117,40,'small',white,'glide'],[2,209,175,56,'italic',pink,'path'],[2,189,247,55,'bold',white,'rise']],
 50:[[1,197,168,89,'bold',white,'glide'],[3,213,251,50,'italic',pink,'bloom']],
 51:[[1,108,591,48,'italic',pink,'glide'],[2,196,676,60,'bold',white,'rise']],
 52:[[3,166,591,54,'italic',white,'path'],[1,238,674,76,'italic',honey,'ink']],
 53:[[1,133,570,69,'bold',white,'outline'],[1,234,669,101,'italic',pink,'ink']],
 54:[[2,134,570,41,'small'],[2,206,642,76,'italic',pink,'pulse'],[1,261,721,47,'roman']],
 55:[[3,173,607,49,'italic',white,'glide'],[1,200,691,77,'bold',pink,'split']],
 56:[[2,121,145,48,'italic'],[2,206,214,54,'roman',white,'path']],
 57:[[3,189,595,49,'italic'],[1,198,687,91,'bold',blue,'spin']],
 58:[[2,175,559,39,'roman',white,'dream'],[3,204,627,55,'italic',pink,'ink']],
 59:[[3,175,558,40,'roman',white,'dream'],[1,221,640,75,'italic',pink,'ink']],
 60:[[2,157,566,43,'italic',pink,'dream'],[2,202,628,51,'roman',white,'dream']],
 61:[[3,169,549,49,'italic',white,'dream'],[1,223,636,88,'italic',pink,'ink']]
}
function compose(g:CanvasRenderingContext2D,t:number,lines:Line[],word:Word){
 const active=lines.findIndex(l=>t>=l.words[0]-.095&&t<l.end)
 const rows=score[active]
 if(!rows)return
 const l=lines[active],tokens=l.lyrics.split(' ')
 let i=0
 for(const [amount,x,y,requested,style,color=white,mode='rise',rotation=0] of rows){
   const strong=style==='bold'||style==='small'
   const words=tokens.slice(i,i+amount).map(s=>strong?s.toUpperCase():s)
   function measure(size:number){
    g.font=(strong?'800 '+size+'px Manrope':(style==='italic'?'italic ':'')+size+'px Cormorant')
    g.letterSpacing=(style==='small'?3.1:strong?-size*.058:-size*.032)+'px'
    return words.map(s=>g.measureText(s).width)
   }
   const sum=(w:number[])=>w.reduce((a,b)=>a+b,0)
   const size=Math.min(requested,requested*345/(sum(measure(requested))+.25*requested*(amount-1)))
   const widths=measure(size), total=sum(widths)+.25*size*(amount-1)
   const anchor=Math.max(21+total/2,Math.min(379-total/2,x))
   let cursor=anchor-total/2
   const age=t-l.words[0], drift=mode==='dream'?5*sin(age*1.95):0
   words.forEach((s,j)=>{
     const centre=cursor+widths[j]*.5
     const at=l.words[i], next=l.words[i+1]??l.end
     const u=ease(at-.08,at+.31,t)
     const opts:Record<string,number|boolean>={angle:rotation,hit:strong?.16:-.09,speed:Math.min(.18,(next-at)*.48)}
     let Y=y+drift+(centre-anchor)*rotation
     if(mode==='ink')opts.write=Math.min(.59,(next-at)*.73)
     if(mode==='glide')opts.dx=(x>200?1:-1)*73
     if(mode==='wave'){Y+=9*sin(age*3.+.018*centre);opts.spin=-.13;opts.dy=47}
     if(mode==='path'){Y+=9*cos(.019*centre+age);opts.dx=43;opts.angle=rotation-.09*cos(centre*.02+age)}
     if(mode==='outline'){opts.outline=true;opts.hit=.45}
     if(mode==='pulse')opts.zoom=1+.094*Math.exp(-7*((t+10*60/99-.116)%(60/99)))
     if(mode==='bloom'){opts.hit=-.62;opts.dy=30;opts.spin=(j%2?1:-1)*.38}
     if(mode==='split'){opts.dy=-53;opts.spin=.095;opts.push=.33}
     if(mode==='spin'){
       opts.spin=-.44;opts.hit=-.51;opts.angle=.048*sin(age*7);opts.push=.48
       for(const sign of [-1,1])word(s,at,l.end,centre,Y+sign*size*.82*u,size,style,color,{...opts,outline:true,fade:.22})
     }
     word(s,at,l.end,centre,Y,size,style,color,opts)
     cursor+=widths[j]+size*.25;i++
   })
 }
 if(i!==tokens.length)throw Error('Incomplete choreography for '+l.lyrics)
}
export function note(g:CanvasRenderingContext2D,t:number){
 const lines=['Some feelings are difficult to put into','words, so I tried turning mine into','something beautiful.', '',"I didn’t make this to ask you for anything.",'','I just wanted to give you a little','moment of happiness.','','Because you deserve beautiful things.','','Just for you, Simar.','','— Vansh']
 g.save();g.textAlign='center';g.textBaseline='middle';g.letterSpacing='0px'
 let y=418
 for(const [i,text] of lines.entries()){
  const v=ease(199.05+i*.33,200.4+i*.33,t)
  g.globalAlpha=v;g.fillStyle=i===11?pink:white
  g.font=i>=11?'italic '+(i===11?32:26)+'px Cormorant':'400 22px Cormorant'
  g.fillText(text,200,y+10*(1-v),358)
  y+=text?29:14
 }
 g.restore()
}

export function typeface(g:CanvasRenderingContext2D,t:number,lines:Line[]){
 const scale=g.canvas.width/400
 const E=(a:number,b:number)=>ease(a,b,t)
 const G=(a:number,b:number,c:number,d:number)=>gate(a,b,c,d,t)
 function word(text:string,start:number,end:number,x:number,y:number,size:number,style='italic',col=white,opts:any={}){
  if(t<start-.095||t>=end)return
  const intro=E(start-.095,start+(opts.speed??.145)),out=E(end-.103,end)
  const bold=style==='bold',sw=style==='small'
  g.save()
  g.translate(x+(1-intro)*(opts.dx||0),y+(1-intro)*(opts.dy??(bold?34:16)))
  g.rotate((opts.angle||0)+(1-intro)*(opts.spin||0))
  const zoom=(opts.zoom||1)*(1+out*(opts.push||0))*(1+(1-intro)*(opts.hit??(bold?.38:-.085)))
  g.scale(zoom,zoom)
  g.font=(sw||bold?'800 '+size+'px Manrope':(style==='italic'?'italic ':'')+size+'px Cormorant')
  g.textAlign='center';g.textBaseline='middle';g.letterSpacing=(sw?3.1:bold?-size*.058:-size*.032)+'px'
  const width=g.measureText(text).width
  if(opts.write){
    const reveal=E(start-.09,start+opts.write)
    g.beginPath();g.rect(-width*.62,-size,(width*1.24)*reveal,2*size);g.clip()
  }
  g.shadowColor='#000c';g.shadowBlur=14*scale;g.shadowOffsetY=2*scale
  g.globalAlpha=intro*(1-out)*(opts.fade??1)
  g.fillStyle=col
  if(opts.outline){
    g.strokeStyle=col;g.lineWidth=.9;g.strokeText(text,0,0)
  }else g.fillText(text,0,0)
  g.restore()
 }
 const W=(n:number,i:number,x:number,y:number,size:number,style='italic',color=white,opts:any={})=>{
   const l=lines[n]
   const str=l.lyrics.split(' ')[i]
   word(style==='bold'||style==='small'?str.toUpperCase():str,l.words[i],l.end,x,y,size,style,color,opts)
 }
 const pulse=1+.023*sin(3*t)
 word('Simar',.37,3.7,200,649,91,'italic',pink,{write:1.56,speed:.72,zoom:pulse})
 if(t<9.4)return
 if(t>=33.34){
   compose(g,t,lines,word)
   word("Simar",173.62,183.42,197,674,99,"italic",pink,{write:1.96,speed:.78,zoom:pulse})
   return
 }
 // First pass: the strokes extend from the moving strands.
 W(0,0,91,367,44,'roman',white,{dx:-45})
 W(0,1,206,371,56,'italic',pink,{write:.37})
 W(0,2,303,373,36)
 W(0,3,161,451,72,'italic',white,{spin:-.14,write:.53})
 W(0,4,286,465,31,'roman')
 W(1,0,196,401,112,'italic',pink,{write:.66,zoom:1+.07*E(12,14.2),push:.24})
 W(1,1,109,503,20,'small')
 W(1,2,165,503,18,'small')
 W(1,3,265,496,52,'italic',white,{dx:32,dy:-25})
 W(2,0,90,553,38,'roman')
 W(2,1,199,613,87,'italic',pink,{write:.45})
 W(2,2,317,665,33)
 W(3,0,102,566,38,'roman',white,{dx:26})
 W(3,1,178,565,41)
 W(3,2,252,565,36,'roman')
 W(3,3,198,641,85,'italic',blue,{write:.35})
 W(4,0,147,564,84,'italic',white,{dx:-24,write:.5})
 W(4,1,235,643,104,'italic',pink,{write:.49,angle:-.09})
 // The repeat uses the sky and lake surface as two separate type planes.
 const drift=13*sin(t*1.29)
 W(5,0,91+drift,164,41,'bold',white,{dx:-61})
 W(5,1,199,231,74,'bold',white,{outline:true,dx:77})
 W(5,2,328,295,27,'small')
 W(5,3,132,651,81,'italic',pink,{angle:-.1,dx:-63})
 W(5,4,260,684,32,'roman')
 W(6,0,201,120,82,'bold',white,{zoom:.97+.04*E(21.26,23.92),hit:.67})
 W(6,1,74,195,23,'small')
 W(6,2,145,195,23,'small')
 W(6,3,265,189,60,'italic',pink,{write:.45})
 W(7,0,88,467,27,'small')
 W(7,1,199,532,73,'bold',white,{dx:-85})
 W(7,2,317,608,41,'italic',pink)
 W(8,0,84,396,44,'bold')
 W(8,1,183,396,47)
 W(8,2,277,396,41)
 W(8,3,201,472,90,'bold',blue,{hit:-.7,dx:75})
 W(9,0,166,386,89,'bold',white,{angle:-.1,dx:-83})
 W(9,1,229,474,98,'italic',pink,{angle:-.1,write:.32,push:1.7})
 W(10,0,203,175,86,'bold',white,{dx:-142})
 W(10,1,97,260,36,'small')
 W(10,2,220,251,64,'italic',pink,{dx:88})
 W(10,3,194,408,120,'bold',white,{hit:1.18,zoom:1+.07*Math.exp(-7*((t-29.81+.606)% .606))})
 W(10,4,203,610,59,'italic',white,{write:.49})
 W(11,0,86,188,44,'roman')
 W(11,1,184,185,57,'italic')
 W(11,2,283,187,38,'roman')
 W(11,3,198,626,79,'bold',pink,{hit:.36,dy:-75,spin:-.16,push:.55})
}
