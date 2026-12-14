// A small, deterministic substitute for a model choosing tools.
// The ticket desk knows what it recorded. The planner only gets its replies.
export const rows = [
  {id:'A', price:9,  free:[1,3,6]},
  {id:'B', price:12, free:[1,3,4,6]},
  {id:'C', price:15, free:[2,3,5,6]},
  {id:'D', price:10, free:[2,4,6]}
];

export function findPair(map,limit){
  const pairs=[];
  for(const row of map){
    for(const seat of row.free){
      if(row.free.includes(seat+1) && 2*row.price<=limit){
        pairs.push({seats:[row.id+seat,row.id+(seat+1)],total:2*row.price,offset:Math.abs(seat-3)});
      }
    }
  }
  return pairs.sort((a,b)=>a.total-b.total || a.offset-b.offset)[0] ?? null;
}

export const outcomes=['confirmed','failed','pending'];
export function start({limit=30,race=true,lost=true,desk='confirmed'}={}){
  if(!outcomes.includes(desk))throw new RangeError('Unknown ticket desk outcome');
  if(![20,24,30].includes(limit))throw new RangeError('Choose a listed limit');
  let map=rows.map(r=>({...r,free:[...r.free]}));
  let receipt=null;
  let conflict=race;
  const log=[];
  const reference='J-104';
  function reserve(pair){
    if(conflict){
      conflict=false;
      map=map.map(r=>({...r,free:r.free.filter(n=>r.id+n!==pair.seats[0])}));
      return 'taken';
    }
    if(lost && desk!=='confirmed')return 'timeout';
    receipt={...pair,reference};
    map=map.map(r=>({...r,free:r.free.filter(n=>!pair.seats.includes(r.id+n))}));
    return lost?'timeout':'booked';
  }
  function propose(changed){
    const pair=findPair(map,limit);
    if(!pair){
      log.push('Search · No adjacent pair within $'+limit+'. Stop and ask you.');
      return {stage:'stop',map,pair:null,title:'No pair within $'+limit,
        detail:(changed?'B3 was taken. ':'')+'The agent stops. It cannot split you up or spend more.'};
    }
    const [a,b]=pair.seats;
    log.push('Search · '+a+' and '+b+' are available for $'+pair.total+'.');
    return {stage:'approve',map,pair,title:a+' + '+b+' for $'+pair.total,
      detail:changed?'B3 was taken. The new seats need your approval.':'The cheapest open pair. The agent needs your permission to book.'};
  }
  function confirmed(pair){
    log.push('Receipt · '+reference+' confirms one booking for two seats.');
    return {stage:'done',map,pair,title:pair.seats.join(' + ')+' confirmed',
      detail:reference+' · One simulated booking for $'+pair.total+'. No second order.'};
  }
  let current=propose(false);
  function view(){
    return {...current,log:[...log]};
  }
  function step(action){
    if(action==='decline' && current.stage==='approve'){
      log.push('Declined · No booking request for '+current.pair.seats.join(' + ')+'.');
      current={stage:'declined',map,pair:null,title:'You said no',
        detail:'The agent stops. No tickets were booked. It cannot pick other seats without asking.'};
    }else if(action==='approve' && current.stage==='approve'){
      const pair=current.pair;
      const response=reserve(pair);
      if(response==='taken'){
        log.push('Reserve · Seat '+pair.seats[0]+' was just taken. No booking.');
        current=propose(true);
      }else if(response==='timeout'){
        log.push('Reserve · No reply for '+reference+'. Outcome unknown.');
        // Keep the last observed seat map until a tool confirms what happened.
        current={...current,stage:'check',title:'The reply went missing',
          detail:'Did the booking go through? Check '+reference+' before trying again. The map shows the last search.'};
      }else current=confirmed(pair);
    }else if(action==='check' && current.stage==='check'){
      log.push('Look up · Check the ticket desk for '+reference+'.');
      if(desk==='pending'){
        log.push('Pending · The desk is still processing '+reference+'. Hand it to a person.');
        current={...current,stage:'pending',title:'Still waiting on '+reference,
          detail:'The desk is still processing this request. Ask a person to check the same reference. A second order could book twice.'};
      }else if(desk==='failed'){
        log.push('Failed · The desk confirmed that '+reference+' failed. No tickets. Stop.');
        current={stage:'failed',map,pair:null,title:'No tickets booked',
          detail:'The desk says '+reference+' failed. Check availability again and ask before making another attempt.'};
      }else current=confirmed(receipt);
    }
    return view();
  }
  return {view,step};
}
