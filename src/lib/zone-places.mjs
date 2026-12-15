// Keep the selected city in copies and links. Only pass the clock ID to Temporal.
export const places=new Map();
for(const [zone,region,names] of [
  ['Asia/Kolkata','India',['Mumbai','New Delhi','Bengaluru','Chennai','Hyderabad','Pune']],
  ['America/Los_Angeles','Pacific',['San Francisco','Seattle','San Diego','Las Vegas','Oxnard']],
  ['America/New_York','Eastern',['Boston','Miami','Atlanta','Philadelphia','Washington DC']]
]){
  for(const name of names){
    places.set('city:'+name.toLowerCase().replaceAll(' ','-'),{zone,name,region});
  }
}

const keywords=new Map([
  ['Asia/Kolkata','IST India Indian Standard Time Calcutta'],
  ['city:bengaluru','Bangalore'],['city:mumbai','Bombay'],['city:chennai','Madras'],
  ['city:san-francisco','SF California'],['city:oxnard','California Ventura County'],
  ['America/New_York','NYC Eastern Time ET EDT EST'],['America/Los_Angeles','LA Pacific Time PT PDT PST California'],
  ['Europe/London','UK United Kingdom'],['Asia/Tokyo','Japan'],['Asia/Kathmandu','Nepal'],
  ['-05:00','Eastern Standard Time'],['-08:00','Pacific Standard Time']
]);
export const zoneFor=id=>places.get(id)?.zone??id;
export const cityName=id=>places.get(id)?.name;
export const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/[_/·,.\s]+/g,' ').trim().toLowerCase();
export function locationIndex(options){
  return Array.from(options,({value,text})=>{
    const place=places.get(value);
    if(place)text=place.name+' · '+place.region;
    const name=clean(text);
    const words=clean([text,places.has(value)?'':value,keywords.get(value)||''].join(' '));
    return {value,text,name,words};
  });
}
export function searchPlaces(entries,input){
  const phrase=clean(input);
  const parts=phrase.split(/\s+/);
  // A short zone abbreviation can also appear inside an unrelated city name.
  const preferred=new Map([['ist','Asia/Kolkata'],['est','-05:00'],['pst','-08:00'],['edt','America/New_York'],['pdt','America/Los_Angeles']]).get(phrase);
  function score(e){
    if(e.value===preferred)return -1;
    if(e.name===phrase)return 0;
    if(e.area?.includes(phrase))return 1;
    if(e.name.startsWith(phrase))return 2;
    if(phrase.startsWith(e.name+' ')&&e.words.includes(' '+parts.at(-1)+' '))return 3;
    return e.name.includes(' '+phrase)?4:5;
  }
  return entries.filter(e=>parts.every(part=>e.words.includes(part))).sort((a,b)=>score(a)-score(b));
}
