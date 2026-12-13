export const tag=i=>String(i+1).padStart(2,'0');
export const challengeHash=i=>'#case-'+tag(i);
export const challengeUrl=i=>'https://softwarejoe.com/python-quiz/?utm_source=python_friend&utm_medium=referral&utm_campaign=python_quiz'+challengeHash(i);
export const utcDay=(date=Date.now())=>Math.floor(date/86400000);
export function featured(day,n){
  const offset=day-utcDay(Date.UTC(2026,11,13));
  return ((offset%n)+n)%n;
}
export function fromHash(hash,n,today){
  const match=/^#case-(\d{2})$/.exec(hash);
  const number=match?Number(match[1]):0;
  return number>0&&number<=n?number-1:today;
}
export function testFile(row,i){
  const tests=row.tests.map(t=>'    ('+t.arg+', '+t.expected+'),').join('\n');
  return [
    '# Software Joe   /   Python quiz '+tag(i)+'   /   '+row.title,
    '# '+row.rule,
    '# Python 3.9 or later. Predict the failure, run this file, then edit check.',
    '# https://softwarejoe.com/python-quiz/?utm_source=python_file&utm_medium=referral&utm_campaign=python_quiz'+challengeHash(i),
    '',
    'def check('+row.name+'):',
    '    return '+row.before,
    '',
    'tests = [', tests, ']',
    'for value, expected in tests:',
    '    try:',
    '        result = check(value)',
    '        status = "PASS" if result == expected and type(result) is type(expected) else "FAIL"',
    '    except (IndexError, ValueError, KeyError, ZeroDivisionError) as error:',
    '        result, status = type(error).__name__, "FAIL"',
    '    print(f"{status}  {value!r} -> {result!r}  expected {expected!r}")',
    ''
  ].join('\n');
}
export function progress(raw,n){
  const empty={solved:[],day:null,streak:0};
  try{
    const data=JSON.parse(raw);
    if(!Array.isArray(data.solved)||!data.solved.every(x=>Number.isInteger(x)&&x>=0&&x<n)
      ||!Number.isInteger(data.day)||!Number.isInteger(data.streak)||data.streak<1)return empty;
    return {solved:[...new Set(data.solved)],day:data.day,streak:data.streak};
  }catch{return empty}
}
export function complete(data,i,day){
  const solved=[...new Set([...data.solved,i])];
  const streak=day===data.day?data.streak:day===data.day+1?data.streak+1:1;
  return {solved,day,streak};
}
