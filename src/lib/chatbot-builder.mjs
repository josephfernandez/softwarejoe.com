export const examples=[
  {id:'bike',label:'Bike shop',name:'Harbor Cycles',intro:'Hi! What brings you in today?',contact:'Call the workshop at (805) 555-0142 with your bike model. We answer Tuesday through Saturday, 9 to 5.',
   pairs:[
    ['I have a flat tire','Bring the bike or wheel to the service counter. We check the tire for debris before fitting a new tube.'],
    ['Is my bike ready?','I can’t see repair tickets. Have your ticket number ready so the workshop can check.'],
    ['Do you rent bikes?','We rent city bikes by the day. Bring a photo ID. Call first to check sizes.']
   ]},
  {id:'bakery',label:'Bakery',name:'Fig & Flour',intro:'Welcome to the bakery. How can we help?',contact:'Email hello@example.com with the pickup day and number of boxes. Our baker will confirm availability.',
   pairs:[
    ['Can I reserve a box?','Reservations close at noon on Thursday for Friday pickup. A box is reserved once you get a confirmation.'],
    ['What’s in the box?','One country loaf, four rolls and a bag of shortbread. Ask the baker before ordering if you need ingredient details.'],
    ['When is pickup?','Collect confirmed orders on Friday from 3 to 6 pm at the front counter. Bring your confirmation.']
   ]},
  {id:'studio',label:'Photo studio',name:'Window Light Studio',intro:'Planning a photo session?',contact:'Send your session date to studio@example.com. The photographer will follow up directly.',
   pairs:[
    ['What should I bring?','Bring two outfits and a few examples of photos you like. There’s a changing room in the studio.'],
    ['Can I change my time?','Your existing slot stays on the schedule until the photographer confirms a change.'],
    ['Where are my photos?','Check the inbox you used to book for a gallery invitation. If it hasn’t arrived, contact the studio.']
   ]},
  {id:'cabinets',label:'Cabinet shop',name:'Channel Cabinets',intro:'Planning a visit or waiting for a delivery?',contact:'Call the office at (805) 555-0136 with your order number. We’ll check with dispatch.',
   pairs:[
    ['Do you serve Ventura?', 'Yes. We install cabinets in Oxnard and Ventura. For other cities, call us before booking.'],
    ['Should I empty the cabinets?', 'For a measuring visit, clear the counters. For installation, empty the cabinets we’re replacing before the crew arrives.'],
    ['Will my cabinets arrive by Friday?', 'I can’t see the delivery schedule. Check with the office before taking a day off.']
   ]}
];

const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

// Editable strings only enter text nodes. The chat copies text from the fallback.
export function page({name,intro,contact,pairs}){
  const items=pairs.map(([q,a])=>'<dt>'+escape(q)+'</dt><dd>'+escape(a)+'</dd>').join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(name)} · Quick answers</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#11392f;background:#fff;font:16px/1.45 system-ui,sans-serif;overflow-wrap:anywhere}
main{max-width:38rem;margin:auto}
header{display:flex;align-items:center;gap:12px;background:#123b32;color:white;padding:17px 18px}
header svg{flex:none;color:#ffdc87}
h1{font-size:1.1rem;line-height:1.25;margin:0}small{color:#c3ead8}
article{padding:18px}
p,dd{white-space:pre-line;margin:0 0 12px}dt{font-weight:700}dd{margin-top:4px}
.msg{padding:12px 15px;background:#eff4f1;border-radius:4px 17px 17px;max-width:95%}
.you{margin-left:auto;background:#d8f3e5;border-radius:17px 4px 17px 17px;width:fit-content}
button{display:block;border:1px solid #2b785f;color:#115a47;font:inherit;font-weight:600;cursor:pointer;
  min-height:44px;border-radius:20px;padding:8px 15px;margin:8px 0 0 auto;background:white;max-width:100%;overflow-wrap:anywhere}
button:hover{background:#ecfaf2}button:focus-visible{outline:3px solid #176846;outline-offset:2px}
.contact{border:none;text-decoration:underline;text-underline-offset:3px;font-size:.95rem}
</style></head>
<body><main><header><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M4 9Q4 4 10 4H22Q28 4 28 10V18Q28 24 22 24H14L7 29V24Q4 23 4 18Z"/><path d="M10 12h12M10 17h7"/></svg>
<div><h1>${escape(name)}</h1><small>Automated answers</small></div></header>
<article><p class="msg">${escape(intro)}</p>
<section><dl>${items}</dl><h2>Contact the team</h2><p>${escape(contact)}</p></section>
<div role="status" aria-atomic="true" tabindex="-1"></div><div id="choices"></div></article></main>
<script>
const source=document.querySelector('section'), thread=document.querySelector('[role=status]'), options=document.getElementById('choices');
const help=source.querySelector('p').textContent;
function bubble(text,person=false){
 const p=document.createElement('p'); p.className=person?'msg you':'msg'; p.textContent=text; thread.append(p);
}
function option(text,go,secondary=false){
 const b=document.createElement('button');b.type='button';b.textContent=text;
 if(secondary)b.className='contact';
 b.onclick=()=>{options.replaceChildren();go();thread.focus({preventScroll:true});window.scrollTo(0,0)};
 options.append(b);
}
function restart(){thread.replaceChildren();menu()}
function contact(){bubble('Contact the team',true);bubble(help);option('Start over',restart)}
function menu(){
 for(const q of source.querySelectorAll('dt'))option(q.textContent,()=>{
   bubble(q.textContent,true);bubble(q.nextElementSibling.textContent);
   option('Ask another question',restart);option('Contact the team',contact,true);
 });
 option('Contact the team',contact,true);
}
menu();source.hidden=true;
</script></body></html>`;
}

export function embed(model){
  return '<iframe title="Quick answers from '+escape(model.name)+'" sandbox="allow-scripts" style="width:100%;height:500px;border:0" srcdoc="'+escape(page(model))+'"></iframe>';
}
