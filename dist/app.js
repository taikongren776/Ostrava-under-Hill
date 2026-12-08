const $=id=>document.getElementById(id),chart=$('chart'),ctx=chart.getContext('2d');
const questions=['Who lives here?','How old are we?','What do we do all day?','Where do we live?','How long have we been here?','Who sings?','Who is whose best friend?'];
const sections=['The population','The generations','Village occupations','The parish map','Years in the village','The parish choir','Village friendships'];
let seed=4271,v=makeVillage(seed),view=0,W=820,H=334,live=[],from=[],target=[],marks=[],delays=[],start=0,frame=0,rain=true;
let pinned=null,hover=null,grid=new Map(),matches=null,selection=0,allHits=[],numberFrom=0,numberTo=300,scale=1;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function normal(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
questions.forEach((q,i)=>{let b=document.createElement('button');b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><b>'+q+'<svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><path d="M1 4 Q36 1 69 3 T99 2" fill="none" stroke="#d97773" stroke-width="2.8" stroke-linecap="round"/></svg></b>';b.onclick=()=>select(i);$('questions').append(b)});
function prepare(entrance=false){
 const box=chart.getBoundingClientRect();W=box.width<550?420:820;H=W*box.height/box.width;scale=box.width/W;
 const dpr=Math.min(devicePixelRatio||1,2);chart.width=Math.round(box.width*dpr);chart.height=Math.round(box.height*dpr);
 const next=layout(view,v,W,H);target=next.targets;marks=next.marks;rain=entrance;
 from=target.map((t,i)=>entrance||!live[i]?{...t,y:-40-(i*37%250)}:{...live[i]});
 const ordered=v.houses.slice().sort((a,b)=>{const dest=h=>h.people.reduce((n,p)=>n+target[p.id].x+target[p.id].y*.33,0)/h.people.length;return dest(a)-dest(b)});
 delays=[];ordered.forEach((h,i)=>h.people.forEach(p=>delays[p.id]=i/112*.23));
 const [num,phrase,sub,legend,insight]=next.info;numberFrom=Number($('num').textContent)||0;numberTo=num;
 $('section').textContent='Question '+String(view+1).padStart(2,'0')+' / '+sections[view];$('edition').textContent='Village Nº '+seed;
 $('phrase').textContent=phrase;$('sub').textContent=sub;$('insight').textContent=insight;
 $('legend').innerHTML=legend.map(([s,c])=>'<span><i style="background:'+c+'"></i>'+s+'</span>').join('');
 Array.from($('questions').children).forEach((b,i)=>{b.classList.toggle('active',i===view);b.setAttribute('aria-pressed',String(i===view))});
 for(let el of [document.querySelector('.answer'),$('legend'),$('insight')]){el.classList.remove('reveal');void el.offsetWidth;el.classList.add('reveal')}
 start=performance.now();schedule();
}
function select(i){if(i===view)return;view=i;hover=null;prepare()}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function rgb(c){return c.length===7?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):c.match(/[\d.]+/g).slice(0,3).map(Number)}
function blend(a,b,t){if(t>=1||a===b)return b;let A=rgb(a),B=rgb(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
function drawMarks(k){
 if(k<=0)return;
 for(let m of marks){
 if(m.str!==undefined){ctx.save();ctx.globalAlpha=Math.min(1,k*k);ctx.translate(m.x,m.y);ctx.rotate(m.angle||0);ctx.font=(m.italic?'italic ':'')+m.size+'px '+(m.italic?'Georgia':'"Trebuchet MS"');ctx.textAlign=m.align;ctx.lineWidth=3.3;ctx.strokeStyle='#fff9f0';ctx.strokeText(m.str,0,0);ctx.fillStyle='#4c5047';ctx.fillText(m.str,0,0);ctx.restore();continue}
 let pts=m.points,pos=(pts.length-1)*k;ctx.beginPath();ctx.moveTo(...pts[0]);for(let j=1;j<=Math.floor(pos);j++)ctx.lineTo(...pts[j]);
 if(pos%1){let j=Math.floor(pos),a=pts[j],b=pts[j+1];ctx.lineTo(a[0]+(b[0]-a[0])*(pos-j),a[1]+(b[1]-a[1])*(pos-j))}
 ctx.strokeStyle=m.color;ctx.lineWidth=m.width;ctx.stroke()}
}
function draw(now){
 frame=0;let elapsed=(now-start)/1000,reduced=motion.matches,active=pinned??hover;
 ctx.setTransform(chart.width/W,0,0,chart.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.globalAlpha=1;
 drawMarks(reduced?1:Math.max(0,Math.min(1,(elapsed-.98)/.42)));
 grid.clear();let motionAlpha=reduced?Math.min(1,elapsed/.22):1;
 if(reduced && motionAlpha<1 && !rain){ctx.globalAlpha=1-motionAlpha;from.forEach(d=>{ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,TAU);ctx.fillStyle=d.color;ctx.fill()});ctx.globalAlpha=1;}
 live=target.map((b,i)=>{const a=from[i],u=reduced?1:Math.min(1,Math.max(0,(elapsed-delays[i])/1.06));
 const k=u===1?1:rain?(u<.8?1.5625*u*u:1+.042*Math.sin((u-.8)*5*Math.PI)):1-Math.exp(-5.9*u)*(Math.cos(6.2*u)+.95*Math.sin(6.2*u));
 const bend=rain?0:Math.sin(Math.PI*k)*.064;
 const x=a.x+(b.x-a.x)*k-(b.y-a.y)*bend,y=a.y+(b.y-a.y)*k+(b.x-a.x)*bend;
 const dot={x,y,r:a.r+(b.r-a.r)*k,color:blend(a.color,b.color,u)};
 const key=Math.floor(x/20)+','+Math.floor(y/20);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(i);return dot});
 if(active!==null){
   const p=v.people[active],a=live[active];for(const q of [...v.houses[p.h].people,v.people[p.friend]]){const b=live[q.id],friend=q.id===p.friend;ctx.beginPath();ctx.moveTo(a.x,a.y);
    if(friend)ctx.quadraticCurveTo((a.x+b.x)/2+(b.y-a.y)*.12,(a.y+b.y)/2,b.x,b.y);else ctx.lineTo(b.x,b.y);
    ctx.setLineDash(friend&&q.friend!==active?[4,3]:[]);ctx.lineWidth=1.5;ctx.strokeStyle=friend?'#ca6669':'#787867';ctx.stroke()}ctx.setLineDash([])}
 function dot(i){
   let d=live[i],p=v.people[i],is=active===i,related=active!==null&&(p.h===v.people[active].h||i===v.people[active].friend);
   ctx.globalAlpha=motionAlpha*((matches&&!matches.has(i)&&!is)||active!==null&&!related&&!is?.19:1);
   ctx.beginPath();ctx.arc(d.x,d.y,d.r*(is?1.4:1),0,TAU);ctx.fillStyle=d.color;ctx.fill();ctx.lineWidth=.65;ctx.strokeStyle='#403e398c';ctx.stroke();
   if(is){ctx.beginPath();ctx.arc(d.x,d.y,d.r*1.4+2.5,0,TAU);ctx.strokeStyle='#342f28';ctx.lineWidth=1.6;ctx.stroke()}}
 live.forEach((_,i)=>{if(i!==active)dot(i)});if(active!==null)dot(active);ctx.globalAlpha=1;
 $('num').textContent=Math.round(numberFrom+(numberTo-numberFrom)*(reduced?1:Math.min(1,elapsed/.95)));
 updateCard(active);if(elapsed<(reduced?.22:1.41))schedule();
}
let cardKey='';
function updateCard(id){
 const card=$('card');if(id===null){card.hidden=true;cardKey='';return}const p=v.people[id],q=v.people[p.friend],key=seed+'-'+id+'-'+pinned;
 if(cardKey!==key){let story=p.age===0?'Eleven days here, and already the talk of the street.':p.recent?'Arrived last month. Still learning which baker to ask.':p.job==='Lighthouse keeper'?'Retired lighthouse keeper. Keeps an eye on the weather, even this far inland.':p.job==='Bakers'?'Baker. Has a firm view on the other bakery.':occupation(p)+(p.voice!==null?', '+voices[p.voice].toLowerCase():'')+'. Has lived here '+tenure(p)+' and has opinions about it.';
 card.innerHTML='<strong>'+p.name+', '+p.age+'</strong><p>'+streets[p.street]+' · Household '+(p.h+1)+'</p><p>'+story+'</p><p>'+occupation(p)+' · '+tenure(p)+' here'+(p.voice===null?'':' · '+voices[p.voice])+'</p><small>Best friend · '+q.name+(q.friend===id?' (mutual)':' (one-way)')+'</small>';cardKey=key}
 card.hidden=false;let d=live[id],x=d.x*scale,y=d.y*scale,cw=card.offsetWidth,ch=card.offsetHeight;
 card.style.left=Math.max(0,Math.min(chart.clientWidth-cw,x+15+cw>chart.clientWidth?x-cw-13:x+13))+'px';card.style.top=Math.max(0,Math.min(chart.clientHeight-ch,y-ch/2))+'px'
}
function hit(e){const box=chart.getBoundingClientRect(),x=(e.clientX-box.left)/scale,y=(e.clientY-box.top)/scale;let best=null,dist=Infinity;
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const i of grid.get((Math.floor(x/20)+dx)+','+(Math.floor(y/20)+dy))||[]){let d=live[i],delta=Math.hypot(d.x-x,d.y-y);if(delta<Math.max(d.r+2,(e.pointerType==='touch'?10:5)/scale)&&delta<dist){best=i;dist=delta}}return best}
chart.onpointermove=e=>{if(e.pointerType==='touch')return;hover=hit(e);chart.style.cursor=hover===null?'default':'pointer';schedule()};
chart.onpointerleave=()=>{hover=null;schedule()};chart.onclick=e=>{let id=hit(e);pinned=pinned===id?null:id;hover=null;schedule()};
chart.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();let current=pinned??hover;hover=((current??-1)+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+300)%300;pinned=null}else if(e.key==='Enter'){e.preventDefault();pinned=pinned===null?hover??0:null}else if(e.key==='Escape'){pinned=hover=null}else return;schedule()};
function choose(id){pinned=id;hover=null;$('search').value=v.people[id].name;matches=null;$('results').replaceChildren();chart.focus({preventScroll:true});schedule()}
function search(){const s=normal($('search').value.trim());allHits=s?v.people.filter(p=>normal(p.name).includes(s)):[];matches=s?new Set(allHits.map(p=>p.id)):null;
 $('results').replaceChildren();if(s&&!allHits.length)$('results').innerHTML='<span>No neighbours found</span>';
 allHits.slice(0,6).forEach((p,i)=>{let b=document.createElement('button');b.textContent=p.name;b.className=i===selection?'on':'';b.onclick=()=>choose(p.id);$('results').append(b)});schedule()}
$('search').oninput=()=>{selection=0;pinned=hover=null;search()};
$('search').onkeydown=e=>{let n=Math.min(6,allHits.length);if(e.key==='Escape'){$('search').value='';search()}else if(n&&e.key==='Enter'){e.preventDefault();choose(allHits[selection].id)}else if(n&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();selection=(selection+(e.key==='ArrowDown'?1:-1)+n)%n;search()}};
$('roll').onclick=()=>{seed=1+crypto.getRandomValues(new Uint32Array(1))[0]%999999;v=makeVillage(seed);pinned=hover=null;$('search').value='';search();prepare()};
let lastWidth=0;new ResizeObserver(()=>{let w=chart.clientWidth;if(lastWidth&&lastWidth!==w)prepare();lastWidth=w}).observe(chart);
prepare(true);
