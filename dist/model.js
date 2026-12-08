const streets = ['Mill Lane','Upper Row','The Shambles','Chapel Street','Goose Green','Station Approach'];
const voices = ['Soprano','Alto','Tenor','Bass'];
const palette = ['#EF767A','#456990','#49BEAA','#EEB868','#D9D4CC'];
const censusYear = 2026;
function mulberry32(seed) {
  return () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15,t | 1);
    t ^= t + Math.imul(t ^ t >>> 7,t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function makeVillage(seed) {
  const rand = mulberry32(seed), integer = (lo,hi)=>lo+Math.floor(rand()*(hi-lo+1));
  function shuffle(items) {
    for(let i=items.length-1;i>0;i--){let j=integer(0,i);[items[i],items[j]]=[items[j],items[i]]}
    return items;
  }
  const surnames='Novák Dvořák Bell Cooper Sádecký Havel Mercer Webb Vale Kovář Ashby Pike Alder Green Marsh Růžička Hale Wood Reid Field Moss Černý Valeš Toman Brooks Wren Finch Šimek Reed Pospíšil Gardner Hill Nash Birch Ward Ellis Lane Valenta Trnka Švec Page Shaw'.split(' ');
  const first=['Ada Agnieszka Alma Alice Anna Anya Bea Clara Daria Edith Eliza Esme Eva Florence Freya Greta Hana Hazel Ida Iris Ivy Jana June Klára Lena Lucie Mae Mara Marie Marta Millie Nora Olive Petra Rosa Ruth Sylvie Tereza Vera Willa Zora'.split(' '),'Arthur Albert Alfie Amos Anton Bert Bohdan Cyril Daniel Edgar Eli Emil Felix Finn Frank Hugo Ivo Jakub Jan Josef Karel Leo Louis Marek Milo Ned Oliver Oscar Ota Pavel Peter Robin Silas Theo Tom Viktor Walter Will Zdeněk'.split(' ')];
  const houses=Array.from({length:113},(_,id)=>({id,street:id%6,surname:surnames[integer(0,surnames.length-1)],people:[],arrival:rand()<.19?1974:integer(1924,2024)}));
  const jobs=shuffle(Object.entries({'Commuters':23,'Farmers':11,'Teachers':4,'Bell-ringer':1,'Bakers':2,'Vicar':1,'Drowned Goose staff':8,'Creamery workers':26,'Shopkeepers':12,'District nurses':7,'Postal workers':4,'Carpenters':9,'Gardeners':8,'Tailors':7,'Station staff':12}).flatMap(([job,n])=>Array(n).fill(job)));
  const adults=shuffle([...jobs.map(job=>({age:integer(18,64),job})),...Array.from({length:90},(_,i)=>({age:i===0?96:integer(65,94),job:i===1?'Lighthouse keeper':'Retired'}))]);
  const usedNames=new Set(),people=[];
  function add(h,attributes){
    const sex=integer(0,1);let name;
    do{name=first[sex][integer(0,first[sex].length-1)]+' '+h.surname}while(usedNames.has(name));usedNames.add(name);
    const p={...attributes,id:people.length,h:h.id,street:h.street,sex,name,voice:null};
    p.arrival=Math.max(censusYear-p.age,h.arrival);p.born=p.arrival===censusYear-p.age;
    h.people.push(p);people.push(p);
  }
  adults.forEach((p,i)=>add(houses[i<113?i:integer(0,112)],p));
  const family=houses.find(h=>h.people.some(p=>p.age>=22&&p.age<=50));
  for(let i=0;i<75;i++){
    const eligible=houses.filter(h=>h.people.some(p=>p.age>=24&&p.age<=60)&&h.people.length<7);
    add(i===1?family:eligible[integer(0,eligible.length-1)],{age:i===0?0:i<14?integer(1,4):integer(5,17),job:i<14?'Little ones':'Schoolchildren'});
  }
  const newcomers=houses.find(h=>h.people.length>=3&&h.people.some(p=>p.age>0&&p.age<18)&&h.people.every(p=>p.age>0));
  newcomers.people.forEach(p=>{p.arrival=censusYear;p.born=false;p.recent=true});
  shuffle(people.filter(p=>p.age>=12)).slice(0,34).forEach((p,i)=>p.voice=i<10?0:i<19?1:i<26?2:3);
  for(const p of people){
    let best=Infinity;
    for(const q of people){if(p===q)continue;let score=Math.abs(p.age-q.age)*.5+(p.street!==q.street?9:0)+rand()*32;if(score<best){best=score;p.friend=q.id}}
  }
  return {people,houses};
}
function ageColor(p){return palette[p.age<18?0:p.age<65?1:2]}
function tenure(p){return p.recent?'one month':p.age===0?'eleven days':(censusYear-p.arrival)+' years'}
function occupation(p){
 const single={'Lighthouse keeper':'Retired lighthouse keeper','Little ones':'Preschooler','Schoolchildren':'Schoolchild','Drowned Goose staff':'Drowned Goose regular behind the bar','Creamery workers':'Creamery worker','Station staff':'Station worker','District nurses':'District nurse','Postal workers':'Postal worker'};
 return p.age===0?'Newborn':single[p.job]||p.job.replace(/s$/,'');
}
