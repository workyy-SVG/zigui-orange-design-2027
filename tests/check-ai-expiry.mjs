import assert from 'node:assert/strict';
import fs from 'node:fs';
import knowledge from '../deploy/knowledge-api.mjs';
import images,{signTask} from '../deploy/studio-image-api.mjs';
const origin='https://workyy-svg.github.io',limit={limit:async()=>({success:true})};
const expiry=Date.parse('2026-12-18T00:00:00+08:00');
const common={SITE_ORIGIN:origin,DASHSCOPE_API_KEY:'dummy-secret',FREE_ONLY_CONFIRMED:'true',FREE_QUOTA_EXPIRES_AT:new Date(expiry).toISOString()};
const k={...common,QWEN_MODEL:'qwen3.7-plus',FREE_ONLY_MODEL:'qwen3.7-plus',QWEN_BASE_URL:'https://dashscope.aliyuncs.com/compatible-mode/v1',USER_LIMIT:limit,SITE_LIMIT:limit};
const i={...common,IMAGE_MODEL:'qwen-image-2.1-turbo',FREE_ONLY_MODEL:'qwen-image-2.1-turbo',IMAGE_API_BASE:'https://ws-test.cn-beijing.maas.aliyuncs.com',TASK_SIGNING_KEY:'dummy-signature',CREATE_USER_LIMIT:limit,CREATE_SITE_LIMIT:limit,READ_LIMIT:limit};
const input={prompt:'橙园',theme:'果园',month:'随季节',action:'枝头挂果',look:'自然纪实',shot:'环境远景',angle:'平视',place:'居中',space:'上方留白',color:'自然橙绿',mood:'雨后清晨',use:'品牌海报',ratio:'3:4'};
const request=(path,body,o=origin)=>new Request('https://test.invalid'+path,{method:body?'POST':'GET',headers:{Origin:o,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
const originalFetch=globalThis.fetch,originalNow=Date.now;let calls=0;
try {
 globalThis.fetch=async()=>{calls++;throw new Error('Provider must not be called')};
 for(const [worker,env,route,body] of [[knowledge,k,'/ask',{question:'伦晚上市时间'}],[images,i,'/generate',input]]) {
  for(const [now,state] of [[expiry-1,'ready'],[expiry,'expired'],[expiry+1,'expired']]) {Date.now=()=>now;const response=await worker.fetch(request('/status'),env);assert.equal(response.status,200);const data=await response.json();assert.equal(data.state,state);assert(!JSON.stringify(data).includes('dummy-secret'));if(state==='expired'){const blocked=await worker.fetch(request(route,body),env);assert.equal(blocked.status,503);assert.equal((await blocked.json()).error,'service_expired');}}
  assert.equal((await worker.fetch(request('/status',null,'https://other.invalid'),env)).status,403);
  assert.equal((await worker.fetch(request('/status',{}),env)).status,405);
  for(const override of [{FREE_QUOTA_EXPIRES_AT:'invalid'},{FREE_ONLY_CONFIRMED:'false'},{FREE_ONLY_MODEL:'other'},{DASHSCOPE_API_KEY:''}])assert.equal((await (await worker.fetch(request('/status'),{...env,...override})).json()).state,'not_ready');
 }
 assert.equal(calls,0);
 Date.now=()=>expiry+1;const token=await signTask({id:'12345678-1234-1234-1234-123456789012',ratio:'3:4',exp:expiry+100000},i.TASK_SIGNING_KEY);
 globalThis.fetch=async()=>{calls++;return Response.json({output:{task_status:'SUCCEEDED'}})};
 assert.equal((await (await images.fetch(request('/task?token='+token),i)).json()).status,'SUCCEEDED');assert.equal(calls,1);
 Date.now=()=>expiry-1;globalThis.fetch=async()=>Response.json({error:{code:'AllocationQuota.FreeTierOnly'}},{status:403});
 assert.equal((await (await knowledge.fetch(request('/ask',{question:'伦晚上市'}),k)).json()).error,'free_quota');
 console.log('PASS: both services before/at/after expiry, invalid configuration, origin/method guards, no provider calls on expiry/status, existing image task retrieval after expiry, quota-specific failure.');
 fs.writeFileSync(new URL('./ai-expiry-api-results.json',import.meta.url),JSON.stringify({passed:true,realModelCalls:0,checks:['到期前一毫秒','到期时刻','到期后一毫秒','配置缺失','来源限制','方法限制','状态查询零模型调用','到期新请求零模型调用','到期后旧任务可查询','问答额度耗尽提示']},null,2));
}finally{globalThis.fetch=originalFetch;Date.now=originalNow;}
