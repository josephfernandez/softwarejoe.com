import {offsetTitle,readOffset,timeQuestion} from './relative-time.mjs';
import {nearbyPage} from './page-suggestion.mjs';

const filler = new Set('a an the to for of my i do does is can on in at with how what much me get and it need are many did will should would have'.split(' '));
function words(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

// If a whole question has no literal match, rank related pages using
// distinctive words in this site's directory. Only cache document terms.
const ignored = new Set([...filler,...'about after am before by per could don find from give has if into let like our please show some t than that their then there they this through try us was we were when where which why who with without work you your also pm will just own each more must three both same all one two ten first these sees enter next'.split(' ')]);
const synonyms = new Map([
  ['bespoke','custom'],['built','build'],['building','build'],['application','app'],
  ['consultancy','consulting'],['consultancies','consulting'],['consultants','consulting'],['consultant','consulting'],
  ['customizable','custom'],['customizing','custom'],['sme','business'],['smb','business'],['company','business'],['companies','business'],
  ['automated','automation'],['automate','automation'],['pricing','price'],
  ['costs','cost'],['predicts','predict'],['bookings','booking'],['simulation','simulator'],
  ['signing','sign'],['credited','credit'],['calculating','calculate'],['worked','work'],['compared','compare'],['comparing','compare'],
  ['big','large'],['overlapping','overlap'],['learns','learn'],['conversion','convert']
]);
function normalize(term){
  if(synonyms.has(term))return synonyms.get(term);
  if(term.endsWith('sses'))term=term.slice(0,-2);
  else if(term.length>3&&term.endsWith('s')&&!term.endsWith('ss'))term=term.slice(0,-1);
  return synonyms.get(term)||term;
}
const formats=new Set(['pdf','excel','xlsx','csv','jpg','png','word','docx']);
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

const timePath='/time-calculator/';
function timeResult(page,minutes){
  return [timePath+'#now='+minutes,page[1],offsetTitle(minutes),'Use your local clock when the calculator opens.'];
}
const daysPath='/days-from-today/';
function dayResult(page,days,business){
  const count=Math.abs(days);
  const label=count+(business?' business':'')+(count===1?' day':' days')+(days<0?' ago':' from today');
  return [daysPath+'#days='+days+',0'+(business?',business':''),page[1],label,
    business?'Count Monday to Friday. Choose whether to skip US holidays.':'Count every day, including weekends.'];
}
function periodResult(page,n,unit,past){
  const count=Number(n);
  if(!count||count>100)return;
  const label=count+' '+unit+(count===1?'':'s')+(past?' ago':' from today');
  const amounts=['year','month','week'].map(key=>key===unit?count:0);
  return [daysPath+'#period=today,'+(past?'subtract':'add')+','+amounts.join(',')+',0',page[1],label,
    unit==='week'?'Count seven calendar days per week.':'Use the final day if the target month is shorter.'];
}
export function restoreDayResult(index,url){
  if(typeof url==='string'&&url.startsWith(timePath)&&index.has(timePath)){
    const offset=readOffset(url.slice(timePath.length));
    if(offset)return timeResult(index.get(timePath),offset);
  }
  const page=index.get(daysPath);
  const m=typeof url==='string' && /^\/days-from-today\/#days=(-?[1-9]\d{0,2}|-?1000),0(,business)?$/.exec(url);
  if(m && page)return dayResult(page,Number(m[1]),!!m[2]);
  const period=typeof url==='string' && /^\/days-from-today\/#period=today,(add|subtract),(\d{1,3}),(\d{1,3}),(\d{1,3}),0$/.exec(url);
  if(!period||!page)return;
  const i=period.slice(2).findIndex(v=>+v>0);
  if(i<0)return;
  const row=periodResult(page,period[i+2],['year','month','week'][i],period[1]==='subtract');
  if(row?.[0]===url)return row;
}
function requestedDate(index,query){
  const subject=query.trim().toLowerCase().replace(/\s+/g,' ').replace(/\?$/,'')
    .replace(/^(?:what (?:day |date )?(?:is|was|will it be)|when (?:is|was)) /,'');
  const relative=subject.startsWith('in ')?subject.slice(3)+' from today':subject;
  const period=/^([1-9]\d?|100|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (week|month|year)s? (from (?:today|now)|after today|before today|ago)$/.exec(relative);
  if(period){
    const pg=index.find(row=>row[0]===daysPath);
    const n=Number(period[1])||'one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(period[1])+1;
    if(pg)return periodResult(pg,n,period[2],/^(before|ago)/.test(period[3]));
  }
  const m=/^([1-9]\d{0,2}|1000) (?:(business|working|calendar) )?days? (from (?:today|now)|after today|before today|ago)$/.exec(relative);
  if(!m)return;
  const page=index.find(row=>row[0]===daysPath);
  if(page)return dayResult(page,Number(m[1])*(/^(before|ago)/.test(m[3])?-1:1),m[2]==='business'||m[2]==='working');
}

export function findPages(index,input){
  return searchDirectory(index,input).pages;
}
// Counts and practical questions often contain the same three words.
// Keep specific tasks (and requests for services) in the general matcher.
function businessQuestion(all){
  if(!all.includes('ai'))return;
  const terms=all.map(normalize);
  if(!terms.includes('business')||!terms.some(t=>['use','using','useful'].includes(t)))return;
  const asksCount=(terms.includes('many')&&!terms.includes('way'))||terms.some(t=>['percent','percentage','share','proportion'].includes(t));
  const extra=terms.filter(t=>!ignored.has(t)&&!['business','ai','using','use','useful','small','way','best','make','run','start','example'].includes(t));
  if(asksCount&&extra.every(t=>['percent','percentage','share','proportion','generative','american'].includes(t)))return '/blog/ai-usage-statistics/';
  if(!asksCount&&!extra.length)return '/blog/how-to-use-ai-in-your-business/';
}
// Keep the publisher versions out of results when someone only wants to use a calculator.
const readers = new WeakMap();
export function searchDirectory(index, input) {
  if (!input.trim()) return {pages:[],related:false};
  const minutes=timeQuestion(input);
  const tool=minutes&&index.find(row=>row[0]===timePath);
  if(tool)return {pages:[timeResult(tool,minutes)],related:false};
  const date=requestedDate(index,input);
  if(date)return {pages:[date],related:false};
  const all = words(input);
  if(!all.some(w=>/^(widgets?|embeds?|embeddable|embedding|iframes?|html|offline|websites?)$/.test(w))){
    if(!readers.has(index))readers.set(index,index.filter(([url])=>!/^([/]tools[/])?#widget(s|-)/.test(url)));
    index=readers.get(index);
  }
  const preferred = new Map([
    ['two calls','/ai-assistant-setup/#booking-test'],
    ['hire joe','/#book'], ['get a quote','/#book'], ['about','/about/'], ['about joe','/about/'],
    ['mvp','/blog/minimum-viable-product/'], ['what is an mvp','/blog/minimum-viable-product/'],
    ['api integration','/blog/what-is-an-api/#sync-example'],
    ['what is api integration','/blog/what-is-an-api/#sync-example'],
    ['what is an api integration','/blog/what-is-an-api/#sync-example'],
    ['mvp examples','/blog/minimum-viable-product/'],
    ['custom software development','/custom-software-development/'],
    ['ai for small business','/blog/how-to-use-ai-in-your-business/'],
    ['ai receptionist for small business','/ai-assistant-setup/'],
    ['ai for small businesses','/blog/how-to-use-ai-in-your-business/'],
    ['ai adoption','/blog/ai-usage-statistics/'],
    ['clock out','/clock-out-calculator/'], ['clock out calculator','/clock-out-calculator/'],
    ['multiple breaks','/time-card-calculator/#one-shift'],
    ['date calculator','/days-from-today/'], ['delivery date','/days-from-today/'],
    ['age calculator','/birthday-calculator/'],
    ['business days calculator','/business-days-calculator/'],
    ['how many business days in a month','/blog/how-many-hours-in-a-month/#how-many-business-days-are-in-a-month'],
    ['business days in a month','/blog/how-many-hours-in-a-month/#how-many-business-days-are-in-a-month'],
    ['what is an ai','/blog/how-does-ai-work/'],
    ['time converter','/time-zone-converter/'],
    ['add time','/time-calculator/'],
    ['what time is it in india','/ist-to-est/'],
    ['pacific to eastern time','/pst-to-est/'], ['eastern to pacific time','/pst-to-est/'],
    ['pdt to edt','/pst-to-est/'], ['edt to pdt','/pst-to-est/'],
    ['time clock calculator','/time-card-calculator/'],
    ['work hours calculator','/time-card-calculator/'],
    ['time clock conversion chart','/time-to-decimal/'],
    ['weekly schedule','/timesheet-template/'],
    ['time card calculator','/time-card-calculator/'],
    ['how many hours did i work','/time-card-calculator/'],
    ['how many hours did i work today','/time-card-calculator/'],
    ['how much is software','/blog/how-much-does-custom-software-cost/'],
    ['software rfq','/blog/how-much-does-custom-software-cost/'],
    ['chatbots','/blog/ai-chatbot-for-small-business/'],
    ['pricing','/blog/how-much-does-custom-software-cost/'], ['ai','/blog/how-to-use-ai-in-your-business/'],
    ['calculator','/tools/'], ['calculators','/tools/'], ['excel','/tools/']
  ]).get(all.join(' ')) ?? businessQuestion(all);
  const terms = [...new Set(all.filter(t => !filler.has(t)))];
  // Merely offering several download formats does not imply file conversion.
  const conversion=all.findIndex((term,i)=>term==='to'&&formats.has(all[i-1])&&formats.has(all[i+1]));
  if(conversion>0){
    const phrase=all.slice(conversion-1,conversion+2).join(' ');
    return {pages:index.filter(page=>words(page[2]+' '+page[3]).join(' ').includes(phrase)),related:false};
  }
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
    // A question repeated at the start of a guide title is stronger than
    // an incidental match on the same words in a service name.
    if(score){
      const subject=heading.filter(t=>!filler.has(t)).map(normalize);
      const concepts=terms.map(normalize);
      if(subject.length===concepts.length&&subject.every((t,i)=>t===concepts[i]))score+=6;
      if(heading[0]==='what'&&subject[0]===concepts[0]&&
        (concepts.length===1||subject[1]===concepts[1]))score+=3;
    }
    if (score || page[0] === preferred) matches.push({page, score:page[0] === preferred ? Infinity : score});
  }
  const suggestion=preferred?null:nearbyPage(index,input.trim());
  if(matches.length){
    const pages=matches.sort((a,b) => b.score-a.score).map(m => m.page);
    if(suggestion&&suggestion!==pages[0]){
      // Correct a full-length slug before looser keyword hits. Short acronyms
      // like PR and PRD can be legitimate searches, so keep literal hits first.
      const slug=words(suggestion[0].replace(/^\/blog\//,''));
      const changed=all.filter((term,i)=>slug[i]!==term);
      const inflection=slug.length===all.length&&slug.every((term,i)=>normalize(term)===normalize(all[i]));
      if(slug.length===all.length&&changed.length===1&&(inflection||changed[0].length>=4)){
        return {pages:[suggestion,...pages.filter(row=>row!==suggestion)],related:true};
      }
    }
    return {pages,related:false};
  }
  if(suggestion)return {pages:[suggestion],related:true};
  const pages=related(index,all);
  return {pages,related:pages.length>0};
}
