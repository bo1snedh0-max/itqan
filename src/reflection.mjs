const normalize=s=>String(s??'').normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
const words=s=>normalize(s).match(/[\p{L}\p{N}]+/gu)||[];
const stem=w=>w.replace(/^(?:و|ف)?(?:بال|كال|لل|ال)/,'').replace(/(?:ات|ية|يه|ها|هم|نا)$/,'');
const stop=new Set(['ما','لم','لا','من','في','على','عن','الى','هل','كيف','هذا','هذه','انا','فهم','شي','شيء','اكثر','بعض','كان','كنت','اللي','the','and','not','with','for','how']);
const tokens=s=>new Set(words(s).map(stem).filter(w=>w.length>1&&!stop.has(w)));
export function suggestLocal(note,topics,stage){
 const text=normalize(note),input=tokens(note);
 if(!text.trim()||!input.size)return [];
 return topics.filter(t=>t.stage===stage).map(t=>{
  const phrases=[t.title,...(t.keywords||[])];
  let score=0;for(const p of phrases){const n=normalize(p);if(n.length>2&&text.includes(n))score+=3;for(const w of tokens(p))if(input.has(w))score+=1;}
  return {id:t.id,score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.id);
}
export function acceptSuggestions(ids,topics,stage){return [...new Set(Array.isArray(ids)?ids:[])].filter(id=>typeof id==='string'&&topics.some(t=>t.id===id&&t.stage===stage)).slice(0,3);}
