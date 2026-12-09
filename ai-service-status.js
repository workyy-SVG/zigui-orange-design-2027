// Reads server time and configuration only; never invokes an AI model.
window.orangeServiceStatus = {
  mount({endpoint,host,before=null,label,fallbackLabel,onFallback,onChange=()=>{}}) {
    const panel=document.createElement('div');panel.className='ai-service-status';
    panel.style.cssText='padding:10px 12px;margin:8px 0;border:1px solid #c8d9cb;border-radius:10px;background:#f7faf3;font-size:13px;line-height:1.65';
    const message=document.createElement('p');message.setAttribute('role','status');message.style.margin='0 0 6px';
    const fallback=document.createElement('button');fallback.type='button';fallback.textContent=fallbackLabel;fallback.onclick=onFallback;
    const refresh=document.createElement('button');refresh.type='button';refresh.textContent='重新检查';refresh.style.marginLeft='8px';
    panel.append(message,fallback,refresh);if(before)before.before(panel);else host.append(panel);
    let blocked=false,loading=false,timer;
    const texts={expired:`${label}服务已到期，已暂停新请求。`,free_quota:`${label}免费额度已用完或到期，已暂停新请求。`,not_ready:`${label}暂未开放。`};
    function setState(state,data={}) {
      clearTimeout(timer);blocked=state!=='ready'&&state!=='unknown';
      const deadline=Date.parse(data.expiresAt),checked=Date.parse(data.checkedAt);
      if(state==='ready'&&Number.isFinite(deadline)&&Number.isFinite(checked)) {
        const date=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(deadline);
        message.textContent=`${label}免费保护截止：${date}（北京时间），额度用完即停。`;
        if(deadline-checked<=7*86400000)message.textContent+=' 即将到期，届时仍可使用本地内容。';
        timer=setTimeout(check,Math.max(1000,Math.min(deadline-checked,2147483647)));
      }else message.textContent=(texts[state]||'暂时无法确认在线服务状态。')+` 可使用「${fallbackLabel}」。`;
      onChange(blocked,state);
    }
    async function check() {
      if(loading)return;loading=true;refresh.disabled=true;
      try {
        if(!endpoint||!navigator.onLine)throw new Error('offline');
        const response=await fetch(new URL('status',endpoint.endsWith('/')?endpoint:endpoint+'/').href,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)});
        if(!response.ok)throw new Error('status');const data=await response.json();
        if(!['ready','expired','not_ready'].includes(data.state)||!Number.isFinite(Date.parse(data.checkedAt)))throw new Error('status');
        setState(data.state,data);
      }catch{if(!blocked)setState('unknown');}
      finally{loading=false;refresh.disabled=false;}
    }
    refresh.onclick=check;window.addEventListener('online',check);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
    message.textContent='正在检查在线服务状态…';check();
    return {get blocked(){return blocked},setState};
  }
};
