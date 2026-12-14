// An office revision and a device copy can advance separately. Acknowledgment
// only applies to the exact revision the crew reviewed.
export const original={revision:1,city:'Ventura',time:'10 AM'};
export const current={revision:2,city:'Oxnard',time:'3 PM'};
export const initial={phone:original,online:false,seen:null,step:'offline'};
export function updateStop(state,action){
  if(action==='reset')return initial;
  if(!state.online){
    if(action==='start')return {...state,step:'blocked'};
    if(action==='sync')return {...state,online:true,phone:current,step:'review'};
    return state;
  }
  if(action==='confirm'&&state.phone.revision===current.revision)
    return {...state,seen:state.phone.revision,step:'ready'};
  if(action==='late'&&original.revision<state.phone.revision)
    return {...state,step:'ignored'};
  return state;
}
export function canLeave({phone,online,seen}){
  return online&&phone.revision===current.revision&&seen===phone.revision;
}
export const cue={
  offline:'The phone has an old copy. Can the crew start the trip?',
  blocked:'The app pauses the trip until the crew checks with dispatch or reconnects.',
  review:'The phone has the new stop. The office is waiting for the crew to confirm they saw it.',
  ready:'The office can see that the crew confirmed the new stop. What if an old update arrives late?',
  ignored:'The app ignored the older version. The trip to Oxnard is still confirmed.'
};
