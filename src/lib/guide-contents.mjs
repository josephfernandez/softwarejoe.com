import {parseFragment} from 'parse5';

// A few guides start with an activity instead of a heading.
const activities = new Map([
  ['inbox','Sort the pizza shop inbox'],
  ['casebook','Try six acceptance tests'],
  ['product-brief','Download the PRD template'],
  ['token-counter','Count tokens'],
  ['moon-lab','Try the next word predictor'],
]);

function label(node) {
  return node.value ?? node.childNodes?.map(label).join('') ?? '';
}

// Read the rendered slot so the outline follows both Markdown and Astro components.
export function guideContents(html) {
  const links = [];
  function visit(node) {
    const attributes = Object.fromEntries((node.attrs ?? []).map(a=>[a.name,a.value]));
    if ('hidden' in attributes || attributes['aria-hidden']==='true' ||
        ['dialog','details','noscript','script','style','template'].includes(node.tagName)) return;
    const id = attributes.id;
    if (id && /^[a-z0-9_-]+$/i.test(id)) {
      let text = activities.get(id);
      if (node.tagName === 'h2') text = label(node);
      if (id === 'study') {
        const heading = node.childNodes.find(child=>child.tagName==='h2' && !child.attrs.some(a=>a.name==='id'));
        if (heading) text = label(heading);
      }
      if (text?.trim()) links.push({id, text:text.trim().replace(/\s+/g,' ')});
    }
    node.childNodes?.forEach(visit);
  }
  visit(parseFragment(html));
  return links;
}
