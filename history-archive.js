window.orangeHistoryArchive=(()=>{
 let promise;
 function db(){return promise||(promise=new Promise((resolve,reject)=>{const r=indexedDB.open('orange-chat-archive',1);r.onupgradeneeded=()=>r.result.createObjectStore('sessions');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('archive_blocked'));}));}
 async function run(action){const database=await db();return new Promise((resolve,reject)=>{const t=database.transaction('sessions','readwrite'),store=t.objectStore('sessions');let value;action(store,v=>value=v);t.oncomplete=()=>resolve(value);t.onerror=t.onabort=()=>reject(t.error||new Error('archive_storage'));});}
 return {
  append:(id,title,offset,messages)=>run((store,done)=>{const request=store.get(id);request.onsuccess=()=>{const entry=request.result||{id,title,chunks:[]};const previous=entry.chunks.find(c=>c.offset===offset);if(previous&&JSON.stringify(previous.messages)!==JSON.stringify(messages)){request.transaction.abort();return;}if(!previous)entry.chunks.push({offset,messages});entry.title=title;store.put(entry,id);done(entry);};}),
  read:id=>run((store,done)=>{const r=store.get(id);r.onsuccess=()=>done(r.result);}),
  remove:id=>run(store=>store.delete(id)),clear:()=>run(store=>store.clear())
 };
})();
