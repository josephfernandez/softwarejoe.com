import type { APIRoute } from 'astro';
import cases from '../lib/python-quiz.json';
import { reviews } from '../lib/fourth-tests.mjs';
import { tag } from '../lib/python-lab.mjs';

export const GET: APIRoute = ({site}) => {
  const cells:object[]=[];
  function add(cell_type:'code'|'markdown',id:string,source:string){
    cells.push({cell_type,id,metadata:{},source,
      ...(cell_type==='code'?{outputs:[],execution_count:null}:{})});
  }
  const md=(id:string,s:string)=>add('markdown',id,s);
  const code=(id:string,s:string)=>add('code',id,s);
  const quiz=new URL('/python-quiz/?utm_source=python_notebook&utm_medium=referral&utm_campaign=python_quiz',site);
  const link=(part:string)=>quiz.href+'#'+part;

  md('welcome',`# Which input breaks the code?

**Joe Fernandez · [Software Joe](${quiz.href}) · Python 3.9+**

Start with the helper below. Then work through the 28 challenges in any order. Each code cell starts with **one intentional failure**. Predict it, run the cell, edit the return line and run that cell again. Aim for three passing tests. Add a fourth example of your own.

**For a group:** In pairs, have one person write a fix and the other try to break it. The four code reviews after challenge 28 start with three passing tests each. Your job is to find the missing test. The answer key is at the end.

The code uses only Python built-ins. It runs offline in a local Python notebook. The optional links open the corresponding exercises on the web.`);
  code('helper',`def run_tests(fn, examples):
    passed = 0
    for value, expected in examples:
        try:
            actual = fn(value)
            ok = type(actual) is type(expected) and actual == expected
            display = repr(actual)
        except Exception as err:
            ok = False
            display = type(err).__name__
        passed += int(ok)
        label = "PASS" if ok else "FAIL"
        print(f"{label}   {value!r}   expected {expected!r}   got {display}")
    print(f"{passed}/{len(examples)} passed")`);
  for(const [i,c] of cases.entries()){
    const id=tag(i);
    md('prompt-'+id,'## '+id+' · '+c.title+'\n\n'+c.rule+'\n\n[Open the browser challenge]('+link('case-'+id)+')');
    const samples=c.tests.map(t=>'    ('+t.arg+', '+t.expected+'),').join('\n');
    code('challenge-'+id,`def check_${id}(${c.name}):
    return ${c.before}

tests_${id} = [
${samples}
    # Add your own (input, expected) pair here.
]
run_tests(check_${id}, tests_${id})`);
  }

  md('review','## Four code reviews\n\nRun each candidate as written. It passes all three samples. Write a fourth input and expected result that will expose the bug. Try to explain what the original examples have in common.\n\n[Compare the four cases on Software Joe]('+link('fourth-test')+')');
  for(const r of reviews){
    const i=r.number-1,c=cases[i],id=tag(i);
    md('review-prompt-'+id,'### Review '+id+' · '+c.topic+'\n\n'+c.rule);
    const samples=c.tests.map(t=>'    ('+t.arg+', '+t.expected+'),').join('\n');
    code('candidate-'+id,`def candidate_${id}(${c.name}):
    return ${r.candidate}

review_${id} = [
${samples}
    # Add the missing (input, expected) pair here.
]
run_tests(candidate_${id}, review_${id})`);
  }
  md('key','## Answer key\n\nOne possible repair for each function follows. Try your own approach first.\n\n'+cases.map((c,i)=>
    '**'+tag(i)+' · '+c.title+'**\n\n`return '+c.after+'`\n\n'+c.reason).join('\n\n'));
  md('review-key','## Four missing tests\n\n'+reviews.map(r=>
    '**'+tag(r.number-1)+' · '+r.title+'**\n\nAdd `('+r.arg+', '+r.want+')` to the list. The candidate returns `'+r.got+'`. '+r.lesson).join('\n\n'));
  const book={nbformat:4,nbformat_minor:5,metadata:{kernelspec:{display_name:'Python 3',language:'python',name:'python3'}},cells};
  return new Response(JSON.stringify(book,null,1)+'\n',{headers:{'Content-Type':'application/x-ipynb+json'}});
};
