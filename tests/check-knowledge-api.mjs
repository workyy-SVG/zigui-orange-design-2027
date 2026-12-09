import api from '../deploy/knowledge-api.mjs';
import assert from 'node:assert/strict';
let calls=0;
const base={SITE_ORIGIN:'https://workyy-svg.github.io',FREE_ONLY_CONFIRMED:'true',DASHSCOPE_API_KEY:'test-key',QWEN_MODEL:'qwen-plus',FREE_ONLY_MODEL:'qwen-plus',FREE_QUOTA_EXPIRES_AT:'2099-01-01',QWEN_BASE_URL:'https://dashscope.aliyuncs.com/compatible-mode/v1',USER_LIMIT:{limit:async()=>({success:true})},SITE_LIMIT:{limit:async()=>({success:true})}};
const make=(body={question:'伦晚什么时候上市？'},origin=base.SITE_ORIGIN)=>new Request('https://test.example/ask',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify(body)});
const originalFetch=globalThis.fetch;
try{
globalThis.fetch=async(url,options)=>{calls++;const body=JSON.parse(options.body);assert.equal(body.model,'qwen-plus');assert.equal(body.enable_thinking,false);assert.equal(body.max_tokens,900);assert.equal(options.headers.Authorization,'Bearer test-key');assert(!options.body.includes('test-key'));return Response.json({choices:[{message:{content:JSON.stringify({answer:'伦晚参考上市期为3—5月，具体以当季供应为准。',sourceIds:['K2']})}}]})};
assert.equal((await api.fetch(make(),{...base,FREE_ONLY_CONFIRMED:'false'})).status,503);assert.equal(calls,0);
assert.equal((await api.fetch(make(),{...base,FREE_ONLY_MODEL:'other'})).status,503);assert.equal(calls,0);
assert.equal((await api.fetch(make(),{...base,FREE_QUOTA_EXPIRES_AT:'2000-01-01'})).status,503);assert.equal(calls,0);
assert.equal((await api.fetch(make(),'')).status,503);
assert.equal((await api.fetch(make({},'https://evil.example'),base)).status,403);
assert.equal((await api.fetch(make({question:'x'.repeat(161)}),base)).status,400);
assert.equal((await api.fetch(make({question:'x'.repeat(3000)}),base)).status,400);
assert.equal((await api.fetch(make(),{...base,QWEN_BASE_URL:'https://evil.example/compatible-mode/v1'})).status,503);
assert.equal((await api.fetch(make(),{...base,USER_LIMIT:{limit:async()=>({success:false})}})).status,429);
assert.equal(calls,0);
const response=await api.fetch(make(),base);assert.equal(response.status,200);const result=await response.json();assert.equal(result.mode,'ai');assert.equal(result.sources[0].id,'K2');assert.equal(calls,1);
globalThis.fetch=async()=>{calls++;return Response.json({choices:[{message:{content:JSON.stringify({answer:'通用知识回答',sourceIds:[]})}}]})};const unsupported=await api.fetch(make({question:'火星飞船怎么设计'}),base);assert.equal((await unsupported.json()).mode,'general');assert.equal(calls,2);
globalThis.fetch=async()=>Response.json({choices:[{message:{content:JSON.stringify({answer:'伪造',sourceIds:['FAKE']})}}]});assert.equal((await api.fetch(make(),base)).status,503);
globalThis.fetch=async()=>new Response('provider secret error',{status:401});const failure=await api.fetch(make(),base);assert.equal(failure.status,503);assert(!(await failure.text()).includes('provider secret'));
console.log('PASS: 免费保护/模型/到期门禁、来源限制、输入限制、限流、检索、出处校验、上游错误脱敏；全部使用模拟模型，未消耗阿里云额度。');
}finally{globalThis.fetch=originalFetch}
