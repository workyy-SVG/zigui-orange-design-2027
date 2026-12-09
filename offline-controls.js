(() => {
  if(!('serviceWorker' in navigator))return;
  let registration,reloading=false,hadController=Boolean(navigator.serviceWorker.controller),updateRequested=false;
  const dialog=document.createElement('dialog');dialog.innerHTML='<h2>离线资源与版本</h2><p role="status">正在检查…</p><button class="download-offline">下载／重试离线资源</button><button class="update-offline" hidden>更新并刷新</button><button class="close-offline">关闭</button>';
  dialog.style.cssText='max-width:420px;width:calc(100% - 32px);padding:22px;border:1px solid #bad2c4;border-radius:14px;color:#24493e';document.body.append(dialog);
  const status=dialog.querySelector('p'),update=dialog.querySelector('.update-offline'),download=dialog.querySelector('.download-offline');
  const hint=document.createElement('button');hint.textContent='发现新版本 · 更新并刷新';hint.hidden=true;hint.style.cssText='position:fixed;z-index:100;top:65px;left:50%;transform:translateX(-50%);padding:10px;border:1px solid #8cb39d;border-radius:12px;background:#fff9e9;color:#175842';document.body.append(hint);
  function render(data){status.textContent=data.complete?'离线资源已准备完成。在线AI、在线地图和外部链接仍需联网。':`核心页面已缓存；扩展资源 ${data.done} / ${data.total}。${data.failed?'部分资源未能下载，请联网后重试。':'正在后台下载，可继续使用页面。'}`;}
  async function message(type){await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(new Error('offline_install')),10000))]);const worker=navigator.serviceWorker.controller||registration?.active;if(!worker)return {done:0,total:0,complete:false,failed:0};return new Promise((resolve,reject)=>{const channel=new MessageChannel(),timer=setTimeout(()=>reject(new Error('offline_status')),60000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};worker.postMessage({type},[channel.port2]);});}
  window.orangeOffline={getState:()=>message('STATE'),show:async()=>{dialog.showModal();try{render(await message('STATE'));}catch{status.textContent='暂时无法读取离线状态，请联网后刷新重试。';}}};
  dialog.querySelector('.close-offline').onclick=()=>dialog.close();download.onclick=async()=>{download.disabled=true;try{render(await message('CACHE_EXTRAS'));}catch{status.textContent='下载未完成，请恢复网络后重试。';}finally{download.disabled=false;}};
  update.onclick=hint.onclick=()=>{if(registration?.waiting){updateRequested=true;registration.waiting.postMessage({type:'SKIP_WAITING'});}};
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)return;if(!hadController&&!updateRequested){hadController=true;return;}reloading=true;location.reload();});
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='OFFLINE_PROGRESS')render(e.data)});
  navigator.serviceWorker.register('offline-worker.js').then(r=>{registration=r;const waiting=()=>{if(r.waiting&&r.active&&navigator.serviceWorker.controller){update.hidden=false;hint.hidden=false;}};waiting();r.addEventListener('updatefound',()=>{r.installing?.addEventListener('statechange',waiting)});}).catch(()=>{status.textContent='离线缓存未安装成功，请联网刷新重试。';});
})();
