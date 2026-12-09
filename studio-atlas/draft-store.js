// One local draft, including generated image Blobs. Never uploads user content.
window.orangeDraftStore = (() => {
  let opened;
  function database(){
    if(!opened)opened=new Promise((resolve,reject)=>{
      const request=indexedDB.open('orange-studio-drafts',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(new Error('draft_blocked'));
    });
    return opened;
  }
  async function operation(mode,action){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const transaction=db.transaction('drafts',mode),request=action(transaction.objectStore('drafts'));
      transaction.oncomplete=()=>resolve(request.result);
      transaction.onerror=transaction.onabort=()=>reject(transaction.error||new Error('draft_storage'));
    });
  }
  return {read:()=>operation('readonly',s=>s.get('current')),write:draft=>operation('readwrite',s=>s.put(draft,'current')),clear:()=>operation('readwrite',s=>s.delete('current'))};
})();
