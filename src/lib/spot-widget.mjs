import {dailyRound} from './spot-daily.mjs';
import {puzzle,harborShort,count} from './spot-scenes.mjs';

export function widgetRound(hash,date=new Date()){
 const key=/^#p=([1-9]\d{0,2})$/.exec(hash);
 if(hash==='#harbor-short')return {game:harborShort(),label:'Harbor bonus'};
 if(key&&Number(key[1])<=count)return {game:puzzle(Number(key[1])),label:'Puzzle #'+key[1]};
 const today=dailyRound(date);
 return {game:puzzle(today.id),label:today.label};
}

export function widgetSource(game){
 return 'https://softwarejoe.com/embed/spot-the-difference/'+
  (!game?'':game.short?'#harbor-short':'#p='+puzzle(game.id).id);
}

export function fullGame(game,done){
 const root='https://softwarejoe.com/spot-the-difference/?via=widget';
 if(game.short)return root+(done?'&p=3':'#harbor-short');
 return root+'&p='+(done?game.id%count+1:game.id);
}
