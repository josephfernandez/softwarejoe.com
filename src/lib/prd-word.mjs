import {sections,valueFor,guide} from './prd.mjs';
import {wordDocument} from './word-document.mjs';

export function docx(data) {
  return wordDocument({
    title: 'Product requirements document',
    sections: sections.map(s=>[s.label,valueFor(data,s)]),
    source: 'Software Joe   /   '+guide
  });
}
