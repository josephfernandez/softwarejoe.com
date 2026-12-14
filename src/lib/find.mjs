const filler = new Set('a an the to for of my i do does is can on in at with how what much me get and it need are many did will should would have'.split(' '));
function words(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

export function findPages(index, input) {
  if (!input.trim()) return [];
  const all = words(input);
  const preferred = new Map([
    ['hire joe','/#book'], ['get a quote','/#book'], ['about','/about/'], ['about joe','/about/'],
    ['mvp','/blog/minimum-viable-product/'], ['what is an mvp','/blog/minimum-viable-product/'],
    ['mvp examples','/blog/minimum-viable-product/'],
    ['custom software development','/custom-software-development/'],
    ['ai for small business','/blog/how-to-use-ai-in-your-business/'],
    ['ai receptionist for small business','/ai-assistant-setup/'],
    ['time clock calculator','/time-card-calculator/'],
    ['software rfq','/blog/how-much-does-custom-software-cost/'],
    ['chatbots','/blog/ai-chatbot-for-small-business/'],
    ['pricing','/blog/how-much-does-custom-software-cost/'], ['ai','/blog/how-to-use-ai-in-your-business/'],
    ['calculator','/tools/'], ['calculators','/tools/'], ['excel','/tools/']
  ]).get(all.join(' '));
  const terms = [...new Set(all.filter(t => !filler.has(t)))];
  if (!terms.length) return [];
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
  return matches.sort((a,b) => b.score-a.score).map(m => m.page);
}
