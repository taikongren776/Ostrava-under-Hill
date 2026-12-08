const TAU=Math.PI*2,gold=2.399963;
function layout(view,v,W,H){
 const {people,houses}=v,compact=W<600, mid=W/2,cy=H/2,targets=[],marks=[];
 const put=(p,x,y,r,color=ageColor(p))=>targets[p.id]={x,y,r,color};
 const path=(points,color='#928d7e',width=.8)=>marks.push({points,color,width});
 const label=(str,x,y,align='center',size=13,italic=false,angle=0)=>marks.push({str,x,y,align,size,italic,angle});
 const line=(x,y,X,Y,...style)=>path([[x,y],[X,Y]],...style);
 const sorted=people.slice().sort((a,b)=>a.age-b.age);
 const oldest=sorted.at(-1),baby=sorted[0],keepers=people.filter(p=>p.job==='Lighthouse keeper'),bakers=people.filter(p=>p.job==='Bakers');
 const mutual=people.filter(p=>people[p.friend].friend===p.id).length/2;
 const jobs=[...new Set(people.map(p=>p.job))].map(job=>[job,people.filter(p=>p.job===job)]).sort((a,b)=>b[1].length-a[1].length);
 const choir=people.filter(p=>p.voice!==null), recent=people.filter(p=>p.recent);
 if(view===0){
   // Spread family centres along a sunflower spiral, then separate touching residents.
   const rx=compact?W*.31:W*.25,ry=compact?H*.29:H*.395;
   const r=Math.sqrt(rx*ry/300)*.83;
   const special=[oldest,baby,people.find(p=>p.job==='Bell-ringer'),keepers[0],...bakers];
   const destinations=[[-.76,-.62],[.77,-.61],[-.96,.04],[.94,.06],[-.7,.69],[.72,.66]];
   const centers=houses.map((h,i)=>({x:Math.cos(i*gold)*Math.sqrt((i+.5)/113),y:Math.sin(i*gold)*Math.sqrt((i+.5)/113)}));
   const assigned=new Map();
   for(let i=0;i<6;i++){let h=special[i].h;if(assigned.has(h))continue;let [x,y]=destinations[i];centers.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));assigned.set(h,centers.shift())}
   houses.forEach(h=>{const c=assigned.get(h.id)||centers.pop();h.people.forEach((p,j)=>put(p,mid+c.x*rx+Math.cos(j*gold)*Math.sqrt(j)*r*1.9,cy+c.y*ry+Math.sin(j*gold)*Math.sqrt(j)*r*1.9,r))});
   for(let k=0;k<65;k++)for(let i=0;i<299;i++)for(let j=i+1;j<300;j++){
     const a=targets[i],b=targets[j],dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,space=r*2+.9;
     if(d2<space*space){const d=Math.sqrt(d2)||.01,f=(space-d)/d*.49;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}
   }
   const captions=['The oldest','The newest','The bell-ringer','The lighthouse keeper','One baker','The other baker'];
   special.forEach((p,i)=>{const left=i%2===0,t=targets[p.id],row=Math.floor(i/2),y=compact?[25,cy-46,H-36][row]:[48,cy-5,H-58][row],x=left?6:W-6,align=left?'left':'right',end=left?x+8:x-8,elbow=left?mid-rx-12:mid+rx+12;
     path([[t.x,t.y],[elbow,y+6],[end,y+6]],'#888476');label(captions[i],x,y,align,compact?12:15,true);label(p.name.split(' ')[0]+' · '+(p.age===0?'11 days':p.age+' years'),x,y+21,align,compact?10:12)});
 }
 if(view===1){
   const bands=Array.from({length:20},(_,i)=>[0,1].map(s=>people.filter(p=>Math.floor(p.age/5)===i&&p.sex===s)));
   const step=(H-44)/20,d=Math.min(step*.93,(W/2-40)/Math.max(...bands.flat().map(b=>b.length)));
   label('Women',mid-75,14);label('Men',mid+75,14);
   bands.forEach((pair,i)=>{let y=H-12-i*step;label(i*5+'–'+(i*5+4),mid,y+3,'center',10);pair.forEach((g,s)=>g.forEach((p,j)=>put(p,mid+(s?1:-1)*(24+(j+.5)*d),y,d*.44)))});
   line(mid-21,23,mid-21,H-5);line(mid+21,23,mid+21,H-5);
 }
 if(view===2){
   const cols=compact?4:7,rows=Math.ceil(19/cols),cw=W/cols,ch=H/rows;
   jobs.forEach(([job,g],i)=>{let x=(i%cols+.5)*cw,y=(Math.floor(i/cols)+.46)*ch;
     const r=Math.min(4,(ch*.175)/Math.sqrt(g.length),(cw*.23)/Math.sqrt(g.length));g.forEach((p,j)=>put(p,x+Math.cos(j*gold)*Math.sqrt(j)*r*1.96,y+Math.sin(j*gold)*Math.sqrt(j)*r*1.96,r*.88,palette[i%4]));
     label(job,x,(Math.floor(i/cols)+1)*ch-14,'center',compact?10:12);label(String(g.length),x,(Math.floor(i/cols)+1)*ch-2,'center',11,true)});
 }
 if(view===3){
   const bends=[
     [.17,.19,.14,.17,.19], [.32,.30,.32,.27,.31], [.46,.42,.44,.43,.49],
     [.59,.57,.60,.55,.58], [.73,.71,.76,.71,.74], [.87,.89,.85,.90,.87]
   ];
   const curve=(j,t)=>{
     const knots=bends[j],section=Math.min(3,Math.floor(t*4)),u=t*4-section;
     const a=knots[Math.max(0,section-1)],b=knots[section],c=knots[section+1],d=knots[Math.min(4,section+2)];
     const y=b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*b-a-3*c+d)));
     return [(.075+t*.82)*W,y*H+Math.sin(t*31+j)*.65];
   };
   for(let j=0;j<6;j++){path(Array.from({length:81},(_,k)=>curve(j,k/80)),'#b8a589',2);const hs=houses.filter(h=>h.street===j);hs.forEach((h,i)=>{const [x,y]=curve(j,(i+.5)/hs.length),rad=compact?2.7:4;h.people.forEach((p,k)=>put(p,x+Math.cos(k*gold)*Math.sqrt(k)*rad*1.95,y+(i%2?1:-1)*8+Math.sin(k*gold)*Math.sqrt(k)*rad*1.95,rad))});label(streets[j],W*.08,curve(j,0)[1]-13,'left',12,true)}
   for(let j=0;j<3;j++)path(Array.from({length:80},(_,i)=>[W*(.32+i*.008),H*.12-Math.sin(i/79*Math.PI)*(15+j*6)]),'#a9b294');label('Under Hill',W*.67,13,'center',12,true);
   for(let j=0;j<2;j++)path(Array.from({length:90},(_,i)=>[W*(.955+.018*Math.sin(i*.12))+j*3,i*H/89]),'#86a3ac',1.3);
   line(W*.06,H*.963,W*.93,H*.95);for(let j=0;j<48;j++){let x=W*(.06+j*.018);line(x,H*(.963-j*.00027)-3,x+1,H*(.963-j*.00027)+3)}
   function building(x,y,tower){path([[x-6,y],[x-6,y-8],[x,y-(tower?22:14)],[x+6,y-8],[x+6,y],[x-6,y]]);if(tower){line(x,y-21,x,y-29);line(x-3,y-25,x+3,y-25)}}
   building(W*.92,H*.56,true);building(W*.91,H*.13,false);path(Array.from({length:20},(_,i)=>[W*.91+8+4*Math.cos(i*TAU/19),H*.13-2+4*Math.sin(i*TAU/19)]));building(W*.91,H*.945,false);
   for(let i=0;i<4;i++){const x=W*.91+8,y=H*.13-2,a=i*Math.PI/4;line(x-4*Math.cos(a),y-4*Math.sin(a),x+4*Math.cos(a),y+4*Math.sin(a))}
   for(let i=0;i<3;i++){const x=W*(.90+i*.017),y=H*.735+i%2*7;path([[x-5,y-1],[x-2,y+1],[x+1,y+1],[x+3,y-1],[x+3,y-5],[x+4,y-6],[x+6,y-5]],'#68735d',1.2)}
 }
 if(view===4){
   const first=Math.floor(Math.min(...people.map(p=>p.arrival))/10)*10, axis=H*.83;
   const X=y=>24+(W-48)*(y-first)/(censusYear-first);
   let r=compact?3.6:5;
   for(let pass=0;pass<10;pass++){let placed=[],max=0;
     people.slice().sort((a,b)=>a.arrival-b.arrival).forEach(p=>{let x=X(p.arrival),y=0,near=placed.filter(q=>Math.abs(q.x-x)<2*r+1);
       while(near.some(q=>Math.hypot(q.x-x,q.y-y)<2*r+.6))y+=1;
       placed.push({x,y});max=Math.max(max,y);put(p,x,axis-9-y,r)});
     if(max<axis-31)break;r*=.87}
   line(19,axis,W-18,axis);for(let y=first;y<=2026;y+=10){line(X(y),axis,X(y),axis+4);label(String(y),X(y),axis+19,'center',compact?10:12)}
   const creamY=Math.min(...people.filter(p=>p.arrival===1974).map(p=>targets[p.id].y),axis-20);
   line(X(1974),creamY-6,X(1974),18);label('1974 · The creamery opens',X(1974),14,'center',12,true);
 }
 if(view===5){
   voices.forEach((s,i)=>{const g=choir.filter(p=>p.voice===i);let y=23+i*H*.085;label(s,mid-W*.21,y+8,'right',12,true);g.forEach((p,j)=>{let t=(j+.5)/g.length;put(p,mid+(t-.5)*W*.38,y+Math.sin(t*Math.PI)*10,Math.min(6,W/79),palette[i])})});
   const audience=people.filter(p=>p.voice===null),cols=28,rows=Math.ceil(audience.length/cols),dx=W*.86/cols,dy=H*.47/rows;
   audience.forEach((p,i)=>{let col=i%cols,row=Math.floor(i/cols);put(p,W*.06+(col+.5)*dx+(col>=14?W*.025:0),H*.49+row*dy,Math.min(dx,dy)*.33,palette[4])});
   for(let i=0;i<rows;i++){const y=H*.49+(i+.34)*dy;line(W*.06,y,W*.49,y,'#c5bdb0');line(W*.52,y,W*.95,y,'#c5bdb0')}
 }
 if(view===6){
   const rad=Math.min(W*.395,H*.414),r=Math.min(rad*.023,4);
   let n=0;streets.forEach((s,si)=>{const g=people.filter(p=>p.street===si);let start=n;g.forEach((p,j)=>{const a=-Math.PI/2+TAU*((n++)+si*3)/318,rr=rad-(j%2)*r*2.6;put(p,mid+Math.cos(a)*rr,cy+Math.sin(a)*rr,r,palette[si%4])});
    const a=-Math.PI/2+TAU*((start+n)/2+si*3)/318,rr=rad+15,rev=Math.sin(a)>0;
    Array.from(s).forEach((c,j)=>{const ang=a+(j-(s.length-1)/2)*6.8/rr*(rev?-1:1);label(c,mid+Math.cos(ang)*rr,cy+Math.sin(ang)*rr,'center',12,false,ang+(rev?-1:1)*Math.PI/2)})});
   people.forEach(p=>{const q=people[p.friend],two=q.friend===p.id;if(two&&q.id<p.id)return;let a=targets[p.id],b=targets[q.id];path(Array.from({length:17},(_,i)=>{const t=i/16,u=1-t;return [u*u*a.x+2*u*t*mid+t*t*b.x,u*u*a.y+2*u*t*cy+t*t*b.y]}),two?'#d66a69':'#d6d0c56b',two?1.1:.65)});
 }
 const generations=[['Children',palette[0]],['Working-age adults',palette[1]],['Elders',palette[2]]];
 const items=[
 [300,'people live here.','113 households on six village streets.',generations,'From '+baby.name+' at eleven days to '+oldest.name+' at '+oldest.age+', the register has room for everyone.'],
 [oldest.age,'years and counting.','A population pyramid in five-year bands.',generations,'There are '+(90-75)+' more elders than children. The village has plenty of people to ask how things used to be.'],
 [19,'ways to spend a day.','Residents grouped by their place in village life.',[],'Our two bakers, '+bakers.map(p=>p.name).join(' and ')+', have yet to agree on a crust.'],
 [6,'streets to call home.','One little clump for every household.',generations,streets[0]+' has '+people.filter(p=>p.street===0).length+' residents and '+houses.filter(h=>h.street===0).length+' front doors.'],
 [people.filter(p=>p.born).length,'were born here.','Residents by the year they joined the village.',generations,people.filter(p=>p.arrival===1974).length+' residents date their arrival to 1974, the year the creamery opened. Last month brought '+recent.length+' more.'],
 [34,'of us sing.','Four voices above an audience of 266.',voices.map((v,i)=>[v,palette[i]]),'With ten sopranos and seven tenors, the tenors have learned to make themselves heard.'],
 [mutual,'mutual friendships.','Everyone names one best friend.',[['Mutual · '+mutual+' pairs',palette[0]],['One-way · '+(300-2*mutual),'#aaa69d']],mutual*2+' people chose someone who chose them back. The other '+(300-mutual*2)+' tell a slightly different story.']
 ];
 return {targets,marks,info:items[view]};
}
