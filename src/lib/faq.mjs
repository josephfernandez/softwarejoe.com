// Fictional policies for the three sample businesses. The page and the
// downloadable file use the same markup, including the no-script version.
export const samples=[
  {id:'bakery',label:'Bakery',title:'Fig & Flour',contact:'For a change to your order, email hello@example.com with your order number.',pairs:[
    ['When can I pick up my order?','Friday between 3 and 6 pm at the front counter. Bring your confirmation email.'],
    ['Can I order on Friday morning?', 'The Friday box closes at noon on Thursday. On Friday, ask at the counter about individual loaves.'],
    ['Can a friend pick up my box?', 'Yes. Forward the confirmation email to your friend so they can show the order number at the counter.'],
    ['How do I know my box is reserved?', 'Look for a confirmation with a pickup date. If you only sent a request, check with us before making the trip.']
  ]},
  {id:'service',label:'Home services',title:'Harbor Shelving',contact:'For a scheduling change, call the office at (805) 555-0142 with your job number.',pairs:[
    ['Do you serve my area?', 'We install shelves in Oxnard and Ventura. We can recommend a local installer if you’re farther away.'],
    ['What do I need for a quote?', 'Send the shelf dimensions, the wall material if known and a photo of the space. Leave people and personal items out of the photo.'],
    ['Is my visit booked when I request a time?', 'Wait for a confirmation from the office. The dispatcher checks the route before promising an arrival window.'],
    ['Can I move my appointment?', 'Call with your job number and two times that work. Keep the original appointment until the dispatcher confirms a change.']
  ]},
  {id:'studio',label:'Photo studio',title:'Window Light Studio',contact:'For gallery access, send your session date to studio@example.com.',pairs:[
    ['What should I bring?', 'Bring two outfits and a couple of examples of photos you like. There’s a changing room in the studio.'],
    ['How early should I arrive?', 'Come ten minutes before your session so you have time to change and meet the photographer.'],
    ['When will I see the photos?', 'We email a private gallery link within five business days of the session. Check your spam folder before asking us to resend it.'],
    ['Which file should I use for prints?', 'Choose the full-size download in your gallery. The smaller web copy is for sharing on a screen.']
  ]}
];
export const limits={title:72,question:140,answer:900,contact:300,rows:20};
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const unescape=s=>s.replaceAll('&quot;','"').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&');

export function validate(model){
  const clean=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
  if(!clean(model.title,limits.title))return ['title','Enter a business or page name.'];
  if(!Array.isArray(model.pairs)||!model.pairs.length||model.pairs.length>limits.rows)return ['title','Include 1 to 20 questions.'];
  const seen=new Set();
  for(const [i,[q,a]] of model.pairs.entries()){
    if(!clean(q,limits.question))return ['q'+i,'Enter a question or remove this row.'];
    const key=q.trim().toLowerCase().replace(/\s+/g,' ');
    if(seen.has(key))return ['q'+i,'This question already appears above. Combine the two answers or change the question.'];
    seen.add(key);
    if(!clean(a,limits.answer))return ['a'+i,'Add an answer before sharing the page.'];
  }
  if(typeof model.contact!=='string'||model.contact.length>limits.contact)return ['contact','Use shorter contact instructions.'];
}

export function section(model){
  if(validate(model))throw new Error('Incomplete FAQ');
  const rows=model.pairs.map(([q,a],i)=>{
    const copy='<p style="margin:0 0 16px;white-space:pre-line">'+escape(a.trim())+'</p>';
    const question=escape(q.trim());
    return model.list
      ? '<div style="border-top:1px solid #ccd9d3"><h3 style="font:inherit;font-weight:700;margin:16px 0 8px">'+question+'</h3>'+copy+'</div>'
      : '<details style="border-top:1px solid #ccd9d3"'+(i?'':' open')+'><summary style="cursor:pointer;font-weight:700;padding:15px 0">'+question+'</summary>'+copy+'</details>';
  });
  return [
    '<section style="font:1rem/1.55 system-ui,sans-serif;color:#153933;background:#fff;padding:clamp(16px,4vw,32px);border-radius:20px;overflow-wrap:anywhere">',
    '<strong style="color:#09684e">'+escape(model.title.trim())+'</strong>',
    '<h2 style="font-size:1.55em;line-height:1.15;letter-spacing:-.035em;margin:6px 0 22px">Frequently asked questions</h2>',
    ...rows,
    ...(model.contact.trim()?['<p style="background:#ecf6ed;border-radius:12px;padding:14px;margin:12px 0 0;white-space:pre-line">'+escape(model.contact.trim())+'</p>']:[]),
    '</section>'
  ].join('\n');
}

export function downloadPage(model){
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(model.title.trim())+' | FAQ</title></head>\n'+
    '<body style="margin:0;background:#f5f6f2"><main style="max-width:46rem;margin:3vw auto">'+
    section(model).replace('<h2 ','<h1 ').replace('</h2>','</h1>')+'</main></body></html>';
}

// Read only our own exported text format. No browser HTML parser or DOM is
// needed to import a file. Reject changes outside the editable fields.
export function recover(html){
  if(typeof html!=='string'||html.length>512*1024)return null;
  const title=html.match(/<strong [^>]*>([^<]*)<\/strong>/)?.[1];
  if(!title)return null;
  const list=html.includes('<h3 ');
  const matches=html.matchAll(/<(?:summary|h3) [^>]*>([^<]*)<\/(?:summary|h3)><p [^>]*>([^<]*)<\/p>/g);
  const pairs=Array.from(matches,m=>[unescape(m[1]),unescape(m[2])]);
  const contact=html.match(/\n<p [^>]*>([^<]*)<\/p>\n<\/section>/)?.[1]??'';
  const model={title:unescape(title),list,pairs,contact:unescape(contact)};
  return !validate(model)&&downloadPage(model)===html?model:null;
}
