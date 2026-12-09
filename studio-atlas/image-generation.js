/* Only the AI maker is extended; the gallery, editor and visual styles stay intact. */
(() => {
  'use strict';
  const maker=document.getElementById('maker'),gen=document.getElementById('gen'),status=document.getElementById('status'),versions=document.getElementById('versions');
  const endpoint=window.orangeStudioImageConfig?.endpoint?.replace(/\/$/,'');
  const storageKey='orange-studio-image-task-v1';
  const note=maker.querySelector('.note');
  note.textContent='输入图片创意并设置参数，每次生成一张 AI 图片，可预览、保存。仅使用已核验免费额度，用完即停。创意及参数将发送至阿里云，请勿输入隐私信息。';
  const label=document.createElement('label'),input=document.createElement('input');
  label.textContent='图片创意';input.id='image-prompt';input.maxLength=600;input.required=true;input.placeholder='例如：雨后秭归橙园，枝头鲜橙挂着水珠，远处青山云雾，上方留白';label.append(input);note.after(label);
  input.placeholder='自己写下画面，或点选下方创意';
  const ideas=document.createElement('div');
  ideas.setAttribute('role','group');
  ideas.setAttribute('aria-label','预设图片创意');
  ideas.style.cssText='display:flex;flex-wrap:wrap;gap:.5rem;margin:.6rem 0 1rem';
  const presets=[
    ['雨后橙园','雨后的秭归橙园，枝头挂着水珠，远处山间浮着薄雾。'],
    ['鲜橙切面','微距拍摄刚切开的鲜橙，透亮的果肉上凝着果汁。'],
    ['橙汁餐桌','一杯鲜榨橙汁放在木桌上，旁边是半颗橙子，窗边晨光投下柔和的影子。'],
    ['采摘瞬间','一双手轻轻托起枝头的橙子，背景是虚化的果树和透过枝叶的阳光。']
  ];
  for(const [title,prompt] of presets){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=title;
    button.setAttribute('aria-controls',input.id);
    button.addEventListener('click',()=>{
      input.value=prompt;
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    ideas.append(button);
  }
  label.after(ideas);
  const resume=document.createElement('button');resume.type='button';resume.textContent='继续查看生成结果';resume.hidden=true;status.after(resume);
  let busy=false,pending=null,count=0;const results=[];
  const service=window.orangeServiceStatus?.mount({endpoint,host:maker,before:note,label:'AI 生图',fallbackLabel:'使用本地图库',onFallback:()=>document.getElementById('lib').click(),onChange:blocked=>{gen.disabled=busy||!endpoint||blocked;}});
  const messages={free_quota:'免费额度已用完或到期，已停止生成，不会转为付费调用。',free_only_not_ready:'免费生图服务尚未启用或已到期，请联系项目维护者。',busy:'请求较多，请稍后再试。',content:'图片创意未通过内容审核，请调整后重新生成。',generation_failed:'本次生成失败，请调整创意后再试。',invalid_input:'请填写图片创意并检查创作参数。',invalid_task:'任务凭证已失效，请重新生成。',task_expired:'该任务已过期，请重新生成。',not_ready:'生图服务暂未配置完成。',unavailable:'生图服务暂时不可用，请稍后再试。'};
  messages.service_expired='免费生图服务已到期，已暂停新任务。可使用本地图库制作作品；已有任务仍可继续取回。';
  function setBusy(value){busy=value;gen.disabled=value||!endpoint||Boolean(service?.blocked);resume.disabled=value;maker.setAttribute('aria-busy',String(value));gen.textContent=value?'正在生成图片…':count?'重新生成图片':'生成 AI 图片';}
  function remember(value){pending=value;resume.hidden=!value;try{if(value)sessionStorage.setItem(storageKey,JSON.stringify(value));else sessionStorage.removeItem(storageKey);}catch{}}
  async function request(path,options={}){
    let response;try{response=await fetch(endpoint+path,{...options,credentials:'omit',signal:AbortSignal.timeout(30000)});}catch{throw new Error('网络连接中断。若任务已提交，可继续查看结果；请勿反复生成。');}
    if(!response.ok){const data=await response.json().catch(()=>({}));if(['service_expired','free_quota','free_only_not_ready','not_ready'].includes(data.error))service?.setState(data.error==='service_expired'?'expired':['free_only_not_ready','not_ready'].includes(data.error)?'not_ready':'free_quota',data);const error=new Error(messages[data.error]||'生图服务暂时不可用，请稍后再试。');error.terminal=['invalid_task','task_expired','free_quota'].includes(data.error);throw error;}return response;
  }
  function showImage(blob,task){
    const objectURL=URL.createObjectURL(blob),entry=document.createElement('div'),preview=document.createElement('button'),image=new Image(),caption=document.createElement('span');
    count++;image.src=objectURL;image.alt='AI 生成：'+task.title;image.style.aspectRatio=task.ratio.replace(':','/');preview.className='card';caption.textContent='AI 生成图片 '+count+' · 点击预览';preview.append(image,caption);
    let expanded=false;const imageNumber=count;
    preview.onclick=()=>{expanded=!expanded;entry.style.gridColumn=expanded?'1 / -1':'';image.style.aspectRatio=expanded?'auto':task.ratio.replace(':','/');image.style.objectFit='contain';caption.textContent=expanded?'收起预览':'AI 生成图片 '+imageNumber+' · 点击预览';preview.setAttribute('aria-expanded',String(expanded));preview.scrollIntoView({block:'nearest'});};
    const save=document.createElement('button');save.textContent='保存图片';save.onclick=()=>{const a=document.createElement('a');a.href=objectURL;a.download='橙乡AI图片-'+imageNumber+({ 'image/jpeg':'.jpg','image/webp':'.webp'}[blob.type]||'.png');a.click();};
    entry.append(preview,save);versions.prepend(entry);window.dispatchEvent(new CustomEvent("orange-studio-generated",{detail:{blob,entry}}));results.push({entry,objectURL});if(results.length>4){const old=results.shift();old.entry.remove();URL.revokeObjectURL(old.objectURL);}
  }
  async function poll(task){
    setBusy(true);status.textContent='任务已提交，正在等待图片生成…';
    try{const start=Date.now();for(;;){
      const data=await (await request('/task?token='+encodeURIComponent(task.token))).json();
      if(data.status==='SUCCEEDED'){
        status.textContent='图片已生成，正在读取图片…';const response=await request('/image?token='+encodeURIComponent(task.token));
        if(!response.headers.get('Content-Type')?.startsWith('image/'))throw new Error('图片尚未就绪，请继续查看结果。');
        const blob=await response.blob();if(blob.size>10*1024*1024||!blob.size)throw new Error('图片大小异常，请继续查看结果。');
        // Decode before declaring success, keeping the task recoverable if downloading failed.
        const test=new Image(),url=URL.createObjectURL(blob);try{test.src=url;await test.decode();}finally{URL.revokeObjectURL(url);}
        showImage(blob,task);remember(null);status.textContent='生成完成。图片为 AI 创作，可点击预览或保存到设备。';break;
      }
      if(data.status==='FAILED'){remember(null);throw new Error(messages[data.error]||messages.generation_failed);}
      if(!['PENDING','RUNNING'].includes(data.status))throw new Error('任务状态暂不可用，请继续查看结果。');
      status.textContent=data.status==='RUNNING'?'正在生成图片，请稍候…':'正在排队，请稍候…';
      if(Date.now()-start>240000)throw new Error('生成时间较长，可稍后点击“继续查看生成结果”，不会再次生成或重复消耗额度。');
      await new Promise(resolve=>setTimeout(resolve,3500));
    }}catch(error){if(error.terminal)remember(null);status.textContent=error.message;}finally{setBusy(false);}
  }
  gen.onclick=async()=>{
    if(busy||!endpoint||service?.blocked)return;
    if(pending){status.textContent='已有任务尚未取回，请先点击“继续查看生成结果”。';return;}
    if(!input.value.trim()){input.reportValidity();input.focus();status.textContent='请先输入你想生成的图片创意。';return;}
    if(!navigator.onLine){status.textContent='AI 生图需要联网，请恢复网络后再试。';return;}
    setBusy(true);status.textContent='正在提交图片创意…';
    const values={theme,month,action,look,shot,angle,place,space,color,mood,use,ratio};
    const payload={prompt:input.value.trim()};for(const [key,select]of Object.entries(values))payload[key]=select.value;
    try{const data=await(await request('/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})).json();
      if(typeof data.token!=='string'||data.token.length>1000)throw new Error('未取得任务凭证，请稍后查看；不要反复点击生成。');
      const task={token:data.token,ratio:payload.ratio,title:payload.prompt.slice(0,80)};remember(task);await poll(task);
    }catch(error){status.textContent=error.message;}finally{setBusy(false);}
  };
  resume.onclick=()=>{if(!busy&&pending)poll(pending);};
  try{const saved=JSON.parse(sessionStorage.getItem(storageKey));if(saved&&typeof saved.token==='string'&&saved.token.length<=1000&&['3:4','1:1','9:16','16:9'].includes(saved.ratio))remember(saved);}catch{}
  if(pending)status.textContent='检测到尚未取回的任务，可继续查看生成结果。';
  if(!endpoint)status.textContent='AI 生图服务正在配置中。';
  setBusy(false);
})();
