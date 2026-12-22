import http from 'k6/http';
import { check } from 'k6';
import exec from 'k6/execution';
const profile = __ENV.PROFILE || 'smoke';
const base = __ENV.BASE || 'http://127.0.0.1:18723';
const mode = __ENV.MODE || 'faq';
if (!['faq','stream','asset'].includes(mode)) throw Error('Invalid MODE');
if (base !== 'http://127.0.0.1:18723' && (__ENV.STAGING !== 'yes' || !base.startsWith('https://'))) throw Error('Use authorized HTTPS staging only');
const plans = {
  smoke: [[2,'10s']],
  stress: [[10,'1m'],[25,'2m'],[50,'2m'],[100,'2m'],[0,'1m']],
  spike: [[5,'30s'],[100,'5s'],[100,'30s'],[5,'5s'],[5,'1m']],
  soak: [[5,'1m'],[5,'1h'],[0,'1m']]
};
if (!plans[profile]) throw Error('Unknown PROFILE');
export const options = {
  scenarios:{traffic:{executor:'ramping-arrival-rate',startRate:profile==='smoke'?2:1,timeUnit:'1s',
    stages:plans[profile].map(([target,duration])=>({target,duration})),
    preAllocatedVUs:profile==='smoke'?12:60,maxVUs:profile==='smoke'?25:600,gracefulStop:'25s'}},
  thresholds:{checks:['rate>0.995'],http_req_failed:['rate<0.005'],dropped_iterations:['count==0'],
    http_req_duration:mode==='stream'?['p(95)<12000','p(99)<20000']:['p(95)<250','p(99)<600']},
  summaryTrendStats:['avg','p(95)','p(99)','max']
};
const run = __ENV.RUN_ID || String(Date.now());
export default function(){
  const id = run+'-'+exec.vu.idInTest+'-'+exec.scenario.iterationInTest;
  const headers = {'Content-Type':'application/json','Idempotency-Key':id};
  if (__ENV.TOKEN) headers.Authorization='Bearer '+__ENV.TOKEN;
  const r = mode==='asset' ? http.get(base+'/widget.v1.js') :
    http.post(base+'/v1/messages',JSON.stringify({conversation_id:'test-'+exec.vu.idInTest,
      text:mode==='faq'?'ما سياسة الشحن؟':'اشرح خيارات التوصيل بالتفصيل'}),{headers,timeout:'22s',redirects:0});
  check(r,{'correct response':x=>x.status===200 && (mode==='stream'?
    /event: done/.test(x.body):mode==='asset'?x.body.includes('ChatWidget'):x.json('source')==='faq')});
}
