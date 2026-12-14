"""Cross-check meeting suggestions against Python zoneinfo in both directions."""
import json,subprocess
from datetime import datetime,timedelta,timezone
from zoneinfo import ZoneInfo
from pathlib import Path

pairs=[
 ('2027-03-08','America/New_York','Europe/London'),
 ('2026-03-08','America/Los_Angeles','America/New_York'),
 ('2026-11-01','America/Los_Angeles','America/New_York'),
 ('2026-10-25','Europe/London','Australia/Sydney'),
 ('2026-04-05','Australia/Lord_Howe','Asia/Kathmandu'),
 ('2026-10-04','Australia/Lord_Howe','Australia/Eucla'),
 ('2026-04-05','Pacific/Chatham','Europe/London'),
 ('2011-12-23','Pacific/Apia','America/Chicago'),
 ('2028-02-29','Asia/Kathmandu','Asia/Tokyo'),
 ('2027-03-15','America/Los_Angeles','Asia/Tokyo')]
tests=[]
for d,a,b in pairs:
 for z,t in [(a,b),(b,a)]:
    for h,r,m,w in [([0,1440],[0,1440],30,1),([540,1020],[540,1020],30,12),([330,1320],[180,1140],90,12),([0,1440],[0,1440],45,12)]:
        tests.append([d,z,t,h,r,m,w])
def unique(dt):
    return dt.replace(fold=0).utcoffset()==dt.replace(fold=1).utcoffset()
def reference(test):
    date,a,b,(start,end),(opens,closes),length,weeks=test
    local,other=ZoneInfo(a),ZoneInfo(b)
    midnight=datetime.fromisoformat(date)
    for minute in range(start,end-length+1,15):
        targets=[]
        for week in range(weeks):
            t=(midnight+timedelta(weeks=week,minutes=minute)).replace(tzinfo=local)
            remote=t.astimezone(other)
            finish=t.astimezone(timezone.utc)+timedelta(minutes=length)
            stop=finish.astimezone(local)
            there=finish.astimezone(other)
            if not all(map(unique,[t,remote,stop,there])): break
            if t.utcoffset()!=stop.utcoffset() or remote.utcoffset()!=there.utcoffset():break
            m=remote.hour*60+remote.minute
            if not opens<=m<=closes-length: break
            targets.append(dict(minute=m,day=(remote.date()-t.date()).days))
        if len(targets)==weeks:yield dict(minute=minute,targets=targets)
code="""
import {overlaps} from './src/lib/zone-overlap.mjs';
import fs from 'node:fs';
const tests=JSON.parse(fs.readFileSync(0,'utf-8'));
console.log(JSON.stringify(tests.map(t=>overlaps(...t).slots)));
"""
run=subprocess.run(['node','--input-type=module','-e',code],cwd=Path(__file__).resolve().parents[1],text=True,input=json.dumps(tests),capture_output=True,check=True)
actual=json.loads(run.stdout)
for test,slots in zip(tests,actual,strict=True):
    expected=list(reference(test))
    if slots!=expected: raise ValueError((test,len(slots),len(expected),[s['minute'] for s in slots if s not in expected][:8],[s['minute'] for s in expected if s not in slots][:8]))
print(len(tests),'schedules,',sum(map(len,actual)),'starts and',sum(len(x['targets']) for slots in actual for x in slots),'individual meetings passed.')
