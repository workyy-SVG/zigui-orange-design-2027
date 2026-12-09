// Dedicated image-generation backend. No changes to the map or knowledge Workers.
import {freeServiceStatus} from './free-service-status.mjs';
export const sizes = {'3:4':'768*1024','1:1':'1024*1024','9:16':'576*1024','16:9':'1024*576'};
const choices={
  theme:['果园','果实','餐桌'],month:['随季节',...Array.from({length:12},(_,i)=>`${i+1}月`)],
  action:['枝头挂果','伸手采摘','完整鲜橙','展示切面','倒入橙汁','摆放鲜橙'],
  look:['自然纪实','柔光静物','细颗粒胶片'],shot:['环境远景','中景','局部特写'],
  angle:['平视','俯拍','仰拍'],place:['居中','靠左','靠右'],space:['上方留白','左侧留白','右侧留白','满幅画面'],
  color:['自然橙绿','清透冷青','日落暖色','低饱和'],mood:['雨后清晨','晴日自然光','日落暖光'],use:['品牌海报','生活分享','品种观察卡']
};
const allowedActions={果园:['枝头挂果','伸手采摘'],果实:['完整鲜橙','展示切面'],餐桌:['倒入橙汁','摆放鲜橙']};
const textEncoder=new TextEncoder();
const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function decode(text){if(!/^[A-Za-z0-9_-]+$/.test(text))throw new Error('token');return Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));}
async function signingKey(secret){return crypto.subtle.importKey('raw',textEncoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
export async function signTask(task,secret){
  const body=encode(textEncoder.encode(JSON.stringify(task)));
  return body+'.'+encode(await crypto.subtle.sign('HMAC',await signingKey(secret),textEncoder.encode(body)));
}
export async function verifyTask(token,secret){
  if(typeof token!=='string'||token.length>1000)throw new Error('token');
  const [body,signature,...rest]=token.split('.');if(rest.length||!body||!signature)throw new Error('token');
  if(!await crypto.subtle.verify('HMAC',await signingKey(secret),decode(signature),textEncoder.encode(body)))throw new Error('token');
  const task=JSON.parse(new TextDecoder().decode(decode(body)));
  if(!/^[a-zA-Z0-9-]{20,80}$/.test(task.id)||!Number.isFinite(task.exp)||task.exp<=Date.now()||!sizes[task.ratio])throw new Error('token');
  return task;
}
export function buildPrompt(input){
  if(!input||typeof input.prompt!=='string'||!input.prompt.trim()||input.prompt.trim().length>600||!sizes[input.ratio])throw new Error('input');
  for(const [key,values] of Object.entries(choices))if(!values.includes(input[key]))throw new Error('input');
  if(!allowedActions[input.theme].includes(input.action))throw new Error('input');
  return `创作一张秭归脐橙主题图片。用户创意：${input.prompt.trim()}\n画面主题：${input.theme}；月份：${input.month}；主体与动作：${input.action}；摄影质感：${input.look}；景别：${input.shot}；拍摄视角：${input.angle}；主体位置：${input.place}；标题留白：${input.space}；色彩：${input.color}；光线氛围：${input.mood}；用途：${input.use}；画幅比例：${input.ratio}。\n这是AI创作示意，不是产地纪实证据；不要添加未经核验的品质数字、地理标志或认证标识。保留所选留白供后续排版，不要把这些指令画成文字。`;
}
async function readJson(request){
  if(!request.body)throw new Error('body');
  const reader=request.body.getReader();let length=0,parts=[];
  try{for(;;){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>6000)throw new Error('body');parts.push(value);}}
  catch(error){await reader.cancel().catch(()=>{});throw error;}
  const bytes=new Uint8Array(length);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
  return JSON.parse(new TextDecoder().decode(bytes));
}
function apiBase(env){
  const base=new URL(env.IMAGE_API_BASE);
  if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash||base.pathname!=='/'||!/^ws-[a-z0-9-]+\.cn-beijing\.maas\.aliyuncs\.com$/.test(base.hostname))throw new Error('config');
  return base;
}
function imageUrl(output){
  const value=output?.choices?.[0]?.message?.content?.find(item=>typeof item.image==='string')?.image || output?.results?.[0]?.url;
  const url=new URL(value);
  // Current Qwen results may use the provider's OSS acceleration host.
  if(url.protocol!=='https:'||url.username||url.password||url.port||! /^(?:dashscope-result-[a-z0-9-]+\.oss-[a-z0-9-]+|dashscope-[a-z0-9]+\.oss-accelerate)\.aliyuncs\.com$/.test(url.hostname))throw new Error('image');
  return url;
}
async function fetchProvider(base,path,env,options={}){
  const response=await fetch(new URL(path,base),{...options,headers:{'Authorization':'Bearer '+env.DASHSCOPE_API_KEY,...options.headers},signal:AbortSignal.timeout(15000),redirect:'manual'});
  const data=await response.json();
  if(!response.ok||data.code){
    console.warn('image_provider_rejected',response.status,String(data.code||'unknown').replace(/[^a-zA-Z0-9._-]/g,'').slice(0,100));
    const error=new Error('provider');
    error.kind=String(data.code||'').includes('FreeTierOnly')?'free_quota':/DataInspection|Content|Safety|Sensitive/i.test(String(data.code))?'content':response.status===429?'busy':'unavailable';throw error;
  }
  return data;
}
export default {
  async fetch(request,env){
    const url=new URL(request.url),origin=env.SITE_ORIGIN||'https://workyy-svg.github.io';
    const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin','Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8'};
    const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers});
    if(request.headers.get('Origin')!==origin)return reply(403,{error:'origin'});
    if(!['/generate','/task','/image','/status'].includes(url.pathname))return reply(404,{error:'not_found'});
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST, GET, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
    if((url.pathname==='/generate'&&request.method!=='POST')||(url.pathname!=='/generate'&&request.method!=='GET'))return reply(405,{error:'method'});
    let base;try{base=apiBase(env);}catch{base=null;}
    const configured=Boolean(base&&env.DASHSCOPE_API_KEY&&env.TASK_SIGNING_KEY&&env.CREATE_USER_LIMIT&&env.CREATE_SITE_LIMIT&&env.READ_LIMIT);
    const service=freeServiceStatus(env,env.IMAGE_MODEL,configured&&/^qwen-image-(?:2\.[01](?:-pro|-turbo)?|3\.0(?:-pro)?)$/.test(env.IMAGE_MODEL||''));
    if(url.pathname==='/status')return reply(200,service);
    if(!configured)return reply(503,{error:'not_ready'});
    try{
      if(url.pathname==='/generate'){
        if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply(415,{error:'content_type'});
        let input,prompt;try{input=await readJson(request);prompt=buildPrompt(input);}catch{return reply(400,{error:'invalid_input'});}
        if(service.state!=='ready')return reply(503,{error:service.state==='expired'?'service_expired':'free_only_not_ready',...service});
        const user=await env.CREATE_USER_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});
        const site=await env.CREATE_SITE_LIMIT.limit({key:'orange-studio-images'});
        if(!user.success||!site.success)return reply(429,{error:'busy'});
        // Submit once, one image. The client never retries a generation automatically.
        const data=await fetchProvider(base,'/api/v1/services/aigc/image-generation/generation',env,{method:'POST',headers:{'Content-Type':'application/json','X-DashScope-Async':'enable'},body:JSON.stringify({model:env.IMAGE_MODEL,input:{messages:[{role:'user',content:[{text:prompt}]}]},parameters:{n:1,size:sizes[input.ratio],prompt_extend:false,watermark:true}})});
        const id=data.output?.task_id;if(!/^[a-zA-Z0-9-]{20,80}$/.test(id||'')){console.warn('image_task_shape',Object.keys(data),Object.keys(data.output||{}));throw new Error('task');}
        const token=await signTask({id,ratio:input.ratio,exp:Date.now()+23*60*60*1000},env.TASK_SIGNING_KEY);
        return reply(202,{token,status:'PENDING',ratio:input.ratio});
      }
      let task;try{task=await verifyTask(url.searchParams.get('token'),env.TASK_SIGNING_KEY);}catch{return reply(403,{error:'invalid_task'});}
      if(!(await env.READ_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})).success)return reply(429,{error:'busy'});
      const data=await fetchProvider(base,'/api/v1/tasks/'+encodeURIComponent(task.id),env);
      const output=data.output,status=output?.task_status;
      if(status==='FAILED'||status==='CANCELED')return reply(200,{status:'FAILED',error:/DataInspection|Content|Safety/i.test(output.code||'')?'content':String(output.code||'').includes('FreeTierOnly')?'free_quota':'generation_failed'});
      if(['PENDING','RUNNING'].includes(status))return reply(200,{status});
      if(status!=='SUCCEEDED')return reply(410,{error:'task_expired'});
      if(url.pathname==='/task')return reply(200,{status:'SUCCEEDED',ratio:task.ratio});
      const image=await fetch(imageUrl(output),{redirect:'manual',signal:AbortSignal.timeout(20000)});
      if(!image.ok||!/^image\/(png|jpeg|webp)(;|$)/.test(image.headers.get('Content-Type')||''))throw new Error('image');
      const reader=image.body.getReader();let length=0,parts=[];
      try{for(;;){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>10*1024*1024)throw new Error('image_size');parts.push(value);}}
      catch(error){await reader.cancel().catch(()=>{});throw error;}
      const bytes=new Uint8Array(length);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}
      return new Response(bytes,{headers:{...headers,'Content-Type':image.headers.get('Content-Type'),'Content-Disposition':'inline; filename="orange-ai-image.png"'}});
    }catch(error){
      console.warn('image_request_failed',error.name,String(error.message||'').replace(/sk-\S+|Bearer\s+\S+|[A-Za-z0-9_-]{24,}/g,'[redacted]').slice(0,180));
      const kind=error.kind||'unavailable';return reply(kind==='free_quota'?403:kind==='content'?422:kind==='busy'?429:503,{error:kind});
    }
  }
};
