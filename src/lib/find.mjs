const filler = new Set('a an the to for of my i do does is can on in at with how what much me get and it need are many did will should would have'.split(' '));
function words(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

// If a whole question has no literal match, rank related pages using
// distinctive words in this site's directory. Only cache document terms.
const ignored = new Set([...filler,...'about after am before by could don find from give has if into let like our please show some t than that their then there they this through try us was we were when where which why who with without work you your'.split(' ')]);
const synonyms = new Map([
  ['bespoke','custom'],['built','build'],['building','build'],['application','app'],
  ['consultancy','consulting'],['consultancies','consulting'],['consultants','consulting'],['consultant','consulting'],
  ['customizable','custom'],['customizing','custom'],['sme','business'],['smb','business'],['company','business'],['companies','business'],
  ['automated','automation'],['automate','automation'],['pricing','price'],
  ['costs','cost'],['predicts','predict'],['bookings','booking'],['simulation','simulator'],
  ['calculating','calculate'],['worked','work'],['compared','compare'],['comparing','compare'],
  ['big','large'],['overlapping','overlap'],['learns','learn'],['conversion','convert']
]);
function normalize(term){
  if(synonyms.has(term))return synonyms.get(term);
  if(term.endsWith('sses'))term=term.slice(0,-2);
  else if(term.length>3&&term.endsWith('s')&&!term.endsWith('ss'))term=term.slice(0,-1);
  return synonyms.get(term)||term;
}
const directory=new WeakMap();
function related(index,all){
  const terms=[...new Set(all.map(normalize).filter(t=>!ignored.has(t)&&t.length>1&&!/^\d+$/.test(t)))];
  if(terms.length<2)return [];
  if(!directory.has(index)){
    const frequency=new Map();
    const pages=index.map(page=>{
      const heading=new Set(words(page[2]).map(normalize));
      const vocabulary=new Set([...heading,...words(page[3]).map(normalize)]);
      for(const term of vocabulary)frequency.set(term,(frequency.get(term)||0)+1);
      return {page,heading,vocabulary};
    });
    directory.set(index,{pages,frequency});
  }
  const {pages,frequency}=directory.get(index);
  const known=terms.filter(term=>frequency.has(term));
  if(known.length<2||known.length*2<terms.length)return [];
  const matches=[];
  for(const {page,heading,vocabulary} of pages){
    let hits=0,score=0;
    for(const term of known){
      if(!vocabulary.has(term))continue;
      hits++;
      score+=Math.log(1+index.length/frequency.get(term))*(heading.has(term)?1.4:1);
    }
    if(hits>=(terms.length>=4?3:2)&&hits*2>=known.length)matches.push({page,score});
  }
  return matches.sort((a,b)=>b.score-a.score).filter(m=>m.score>=matches[0].score*.62).slice(0,4).map(m=>m.page);
}

export function findPages(index,input){
  return searchDirectory(index,input).pages;
}
export function searchDirectory(index, input) {
  if (!input.trim()) return {pages:[],related:false};
  const all = words(input);
  const preferred = new Map([
    ['hire joe','/#book'], ['get a quote','/#book'], ['about','/about/'], ['about joe','/about/'],
    ['mvp','/blog/minimum-viable-product/'], ['what is an mvp','/blog/minimum-viable-product/'],
    ['mvp examples','/blog/minimum-viable-product/'],
    ['custom software development','/custom-software-development/'],
    ['ai for small business','/blog/how-to-use-ai-in-your-business/'],
    ['ai receptionist for small business','/ai-assistant-setup/'],
    ['ai for small businesses','/blog/how-to-use-ai-in-your-business/'],
    ['ai adoption','/blog/ai-usage-statistics/'],
    ['business days calculator','/business-days-calculator/'],
    ['how many business days in a month','/blog/how-many-hours-in-a-month/#how-many-business-days-are-in-a-month'],
    ['business days in a month','/blog/how-many-hours-in-a-month/#how-many-business-days-are-in-a-month'],
    ['time clock calculator','/time-card-calculator/'],
    ['how much is software','/blog/how-much-does-custom-software-cost/'],
    ['software rfq','/blog/how-much-does-custom-software-cost/'],
    ['chatbots','/blog/ai-chatbot-for-small-business/'],
    ['pricing','/blog/how-much-does-custom-software-cost/'], ['ai','/blog/how-to-use-ai-in-your-business/'],
    ['calculator','/tools/'], ['calculators','/tools/'], ['excel','/tools/']
  ]).get(all.join(' '));
  const terms = [...new Set(all.filter(t => !filler.has(t)))];
  if (!terms.length) return {pages:[],related:false};
  const matches = [];
  for (const page of index) {
    const heading = words(page[2]);
    const tags = words(page[3]);
    let score = 0;
    for (const term of terms) {
      const prefix = word => word.startsWith(term) || (term.endsWith('s') && word === term.slice(0,-1));
      const weight = heading.includes(term) ? 8 : heading.some(prefix) ? 6 :
        tags.includes(term) ? 4 : tags.some(prefix) ? 2 : 0;
      if (!weight) { score = 0; break; }
      score += weight;
    }
    if (score || page[0] === preferred) matches.push({page, score:page[0] === preferred ? Infinity : score});
  }
  if(matches.length)return {pages:matches.sort((a,b) => b.score-a.score).map(m => m.page),related:false};
  const pages=related(index,all);
  return {pages,related:pages.length>0};
}
