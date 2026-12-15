import {projects,rate} from './project-costs.mjs';
import {wordDocument} from './word-document.mjs';

const examples={
  internal:{
    owner:'Order desk lead',
    goal:'Track how many duplicate orders become a second job each week.',
    sync:'Replay an import after a timeout. The same order should still have only one job.',
    manual:'Have two people enter the same order. The second person should see the existing job.',
    later:'Automatic dispatch and invoicing'
  },
  mvp:{
    owner:'Dispatcher',
    goal:'Measure the time from a customer request to an assignment.',
    sync:'Move a visit twice. The shared calendar should contain only the final appointment.',
    manual:'Compare the calendar to the assignment list after a change. Flag any stale appointment.',
    later:'Online payments and billing'
  },
  portal:{
    owner:'Estimating lead',
    goal:'Count the estimates approved against an outdated price each month.',
    sync:'Import revision three before revision two. The customer should still see revision three.',
    manual:'Upload an older estimate by mistake. The customer should still see the latest price.',
    later:'Payment collection and scheduling'
  }
};
const usd=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:cents%100?2:0});
export function sampleValues(project,sync){
  return [project.core,sync?project.link:0,project.testHours,rate,0,project.monthly];
}

// For an edited estimate, the presence or absence of paid hours alone cannot
// establish which systems will be connected. Ask the buyer to confirm.
export function projectBrief(id,values,edited=false){
  const p=projects.find(project=>project.id===id);
  if(!p||!Array.isArray(values)||values.length!==6||values.some((v,i)=>
    !Number.isFinite(v)||v<0||v>(i===4?10000000:i===5?1000000:100000)||(i<3&&!Number.isInteger(v))||
    Math.abs(Math.round(v*100)-v*100)>1e-6))throw new RangeError('Check your project and costs.');
  const [core,link,test,hourly,other,monthly]=values;
  const matches=sync=>sampleValues(p,sync).every((v,i)=>v===values[i]);
  const mode=edited?'edited':matches(true)?'sync':matches(false)?'manual':'edited';
  const sample=examples[id];
  const hours=core+link+test, cents=Math.round(hourly*100),setup=Math.round(other*100);
  const upfront=hours*cents+setup,recurring=Math.round(monthly*100);
  const access=mode==='edited'?'[Confirm what connects to another app and what stays manual.]':
    mode==='manual'?p.manual:p.sync+'.';
  const check=mode==='edited'?'[Add a second test for a missing, late or repeated update.]':sample[mode];
  return wordDocument({
    title:p.name+' project brief',
    sections:[
      ['First release',p.first+' '+access+'\nLeave for later · '+sample.later+'.'],
      ['Who checks the result?',sample.owner+' · [Replace with a name and review date.]\n'+sample.goal+' [Current figure] → [Target]'],
      ['What must work before launch?',p.test+'\n'+check],
      [mode==='edited'?'Your planning figures in USD':'Sample budget in USD',
       core+' core hours + '+link+' integration hours + '+test+' hours for testing and handoff.\n'+
       hours+' hours × '+usd(cents)+' per hour + '+usd(setup)+' setup = '+usd(upfront)+' upfront.\n'+
       usd(upfront)+' upfront + 12 months × '+usd(recurring)+' = '+usd(upfront+12*recurring)+' in year one.'],
      ['Before requesting a quote','Replace the sample workflow and tests with your own. Confirm the budget assumptions with your developer. Ask who owns deployment access, support and the recovery plan.'],
      ['Handoff','[Who will run the tests?]    [Where will issues be recorded?]\n[Who can stop the rollout?]    [How will the team return to the previous process?]']
    ],
    source:'Software Joe  ·  Planning worksheet  ·  softwarejoe.com/custom-software-development/'
  });
}
