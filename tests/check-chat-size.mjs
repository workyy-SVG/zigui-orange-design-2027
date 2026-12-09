import assert from 'node:assert/strict';import fs from 'node:fs';import api from '../deploy/knowledge-api.mjs';
const origin='https://workyy-svg.github.io',limit={limit:async()=>({success:true})};
const env={SITE_ORIGIN:origin,DASHSCOPE_API_KEY:'dummy',QWEN_MODEL:'qwen3.7-plus',FREE_ONLY_MODEL:'qwen3.7-plus',FREE_ONLY_CONFIRMED:'true',FREE_QUOTA_EXPIRES_AT:'2099-01-01',QWEN_BASE_URL:'https://dashscope.aliyuncs.com/compatible-mode/v1',USER_LIMIT:limit,SITE_LIMIT:limit};
const request=body=>new Request('https://test.invalid/ask',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body});
const original=globalThis.fetch;let calls=0;
try{globalThis.fetch=async()=>{calls++;return Response.json({choices:[{message:{content:JSON.stringify({answer:'测试回答',sourceIds:[]})}}]})};
const body=JSON.stringify({question:'继续'}),exact=body+' '.repeat(16000-Buffer.byteLength(body));
assert.equal((await api.fetch(request(exact),env)).status,200);assert.equal(calls,1);
for(const text of [exact+' ',JSON.stringify({question:'继续',history:Array.from({length:8},(_,i)=>({role:i%2?'assistant':'user',content:'橙'.repeat(1000)}))})]){const response=await api.fetch(request(text),env);assert.equal(response.status,413);assert.deepEqual(await response.json(),{error:'context_too_large',maxBytes:16000});assert.equal(calls,1);}
const streamed=new ReadableStream({start(c){c.enqueue(new TextEncoder().encode(exact));c.enqueue(new Uint8Array([32]));c.close()}});
const streamRequest=new Request('https://test.invalid/ask',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:streamed,duplex:'half'});assert.equal((await api.fetch(streamRequest,env)).status,413);assert.equal(calls,1);
for(const invalid of ['{',JSON.stringify({question:'x'.repeat(161)}),JSON.stringify({question:'继续',history:[{role:'system',content:'x'}]})])assert.equal((await api.fetch(request(invalid),env)).status,400);
console.log('PASS: 16000 bytes accepted, 16001 bytes / Chinese history / streamed overflow return 413 without provider calls; malformed input remains 400.');fs.writeFileSync(new URL('./chat-size-api-results.json',import.meta.url),JSON.stringify({passed:true,maxBytes:16000,overflowStatus:413,realModelCalls:0},null,2));
}finally{globalThis.fetch=original}
