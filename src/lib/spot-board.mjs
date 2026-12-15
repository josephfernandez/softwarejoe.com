// Keep pointer hit areas, keyboard targets and text clues identical on both boards.
export const words=[
 [['Sun with rays','Sun without rays'],['Cloud','Clear sky'],['Red','Yellow stripes'],['Points left','Points right'],['Solid door','Round window'],['Both eyes open','One eye closed'],['Three portholes','Two portholes'],['Empty','Shovel inside'],['No mustache','Mustache']],
 [['Ring','No ring'],['Tail','No tail'],['Full','Crescent'],['Empty','Passenger'],['Five lights','Four lights'],['Smile','Round mouth'],['Bare','Flower'],['Red ribbon','No ribbon'],['Star','Heart']],
 [['Minute hand up','Minute hand right'],['Cream stripe','Green stripe'],['Glowing','Dark'],['Heart','Plain'],['Visible','Sunglasses'],['Three lights','Two lights'],['Sprinkles','No sprinkles'],['Plain','Cherry'],['Empty','Coin inside']]
];
function position(node,[x,y,r],pad=0){
 node.style.left=x/720*100+'%';
 node.style.top=y/480*100+'%';
 node.style.width=(r+pad)/360*100+'%';
 return node;
}
export function markBoards(boards,game,found,clue){
 for(const board of boards){
  const rings=board.querySelector('.rings');
  rings.replaceChildren();
  game.spots.forEach((spot,i)=>{
   if(!found.has(i)&&clue!==i)return;
   const ring=position(document.createElement('i'),spot,clue===i?14:1);
   ring.className=clue===i?'mark clue':'mark';
   rings.append(ring)
  })
 }
}
export function createTargets(boards,game,choose){
 boards[0].querySelectorAll('.target').forEach(n=>n.remove());
 game.spots.forEach((spot,i)=>{
  const target=position(document.createElement('button'),spot);
  target.className='target';
  target.setAttribute('aria-label','Check '+spot[3]);
  target.onclick=()=>choose(i);
  boards[0].append(target);
 });
}
export function bindPictures(pictures,getGame,choose){
 for(const pic of pictures)pic.onclick=e=>{
  const game=getGame();
  const r=pic.getBoundingClientRect();
  const x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*480/r.height;
  choose(game.spots.findIndex(([cx,cy,radius])=>Math.hypot(x-cx,y-cy)<=Math.max(radius,Math.min(57,22*720/r.width))))
 };
}
