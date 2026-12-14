"""Cross-check local wall clocks against Python's independent timezone database."""
import json,subprocess
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from pathlib import Path
from collections import Counter

locations={
    'Australia/Lord_Howe':['2026-04-05','2026-10-04'],
    'America/New_York':['2026-03-08','2026-11-01'],
    'America/Los_Angeles':['2026-03-08','2026-11-01'],
    'Europe/London':['2026-03-29','2026-10-25'],
    'Pacific/Apia':['2011-12-30'],
    'Asia/Kathmandu':['2028-02-29'],
    'Australia/Eucla':['2026-03-08'],
    'Pacific/Chatham':['2026-04-05','2026-09-27']
}
cases=[]
for zone,dates in locations.items():
    try:
        tz=ZoneInfo(zone)
    except ZoneInfoNotFoundError as exc:
        raise SystemExit('Install IANA time zone data with python -m pip install tzdata') from exc
    for date in dates:
        for s in range(0,86400,900):
            local=datetime.fromisoformat(date)+timedelta(seconds=s)
            # Test each possible occurrence, then discard instants that map back to a different wall time.
            candidates={int(local.replace(tzinfo=tz,fold=f).timestamp()) for f in [0,1]}
            matches=sorted(t for t in candidates if datetime.fromtimestamp(t,tz).replace(tzinfo=None)==local)
            cases.append([date,s,zone,matches])
code="""
import {resolveTime} from './src/lib/duration-zone.mjs';
import fs from 'node:fs';
const tests=JSON.parse(fs.readFileSync(0,'utf-8'));
console.log(JSON.stringify(tests.map(([d,s,z])=>{
 const r=resolveTime(d,s,z);
 if (r.error&&!r.error.includes('skipped'))throw Error(r.error);
 return r.options?.map(v=>v.instant)||[];
})));
"""
run=subprocess.run(['node','--input-type=module','-e',code],cwd=Path(__file__).resolve().parents[1],text=True,input=json.dumps(cases),capture_output=True,check=True)
results=json.loads(run.stdout)
for item,got in zip(cases,results,strict=True):
    if item[3]!=got:raise ValueError((item,got))
proof={'zones':locations,'cases':len(cases),'matches_per_time':dict(Counter(len(r) for r in results))}
if proof['matches_per_time']!={1:1116,2:18,0:114}:raise ValueError(proof)
print(len(cases),'Python zone comparisons passed',proof['matches_per_time'])
