// Charges are integer cents. The assessment is paid before a separate build decision.
export const proposal={assessment:60000,setup:320000,credit:60000,monthly:25000,minimum:3};

export function consultingCost({assessment,setup,credit,monthly,minimum}){
  if(![assessment,setup,credit,monthly].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000))
    throw RangeError('Enter each cost from $0 to $1,000,000, with up to two decimal places.');
  if(!Number.isInteger(minimum)||minimum<0||minimum>36)
    throw RangeError('Use 0 to 36 whole months for the minimum term.');
  if(credit>Math.min(assessment,setup))
    throw RangeError('The credit cannot exceed the assessment fee or the setup price.');
  const project=assessment+setup-credit;
  return {stop:assessment,project,committed:project+monthly*minimum,year:project+monthly*12};
}

export const price=cents=>(cents/100).toLocaleString('en-US',{
  style:'currency',currency:'USD',minimumFractionDigits:cents%100?2:0
});

export function questions(p){
  const totals=consultingCost(p);
  return [
    'Could you confirm these amounts in writing and correct any assumptions?',
    '1. If I stop after the assessment, do I owe only '+price(totals.stop)+'? What can I take to another provider?',
    '2. Is setup '+price(p.setup)+' before the '+price(p.credit)+' credit? When does the credit expire? Do I have to book, pay or start work by then?',
    '3. Is support '+price(p.monthly)+' per month with a '+p.minimum+'-month minimum? How do I cancel or avoid renewal?',
    '4. I get '+price(totals.committed)+' as the minimum total including the assessment, and '+price(totals.year)+' for setup and 12 months. Which costs for licenses, usage, training, taxes or handoff are missing?',
    '5. What needs to pass before I approve the build? Who owns the accounts and the work if I stop?'
  ].join('\n\n');
}
