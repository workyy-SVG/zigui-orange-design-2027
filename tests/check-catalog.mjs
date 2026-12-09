import assert from 'node:assert/strict';import fs from 'node:fs';import '../variety-data.js';import {records} from '../deploy/knowledge-data.mjs';import {retrieve} from '../deploy/knowledge-api.mjs';
const catalog=globalThis.orangeVarietyCatalog;
assert.equal(catalog.length,4);assert(Object.isFrozen(catalog));
for(const [index,v] of catalog.entries()){assert.equal(records.find(r=>r.id==='K'+(index+2)).text.includes(v.time),true);for(const file of [`${v.key}/index.html`,`${v.key}/${v.key}.html`])assert(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8').includes('../variety-data.js'));}
assert.equal(retrieve('它什么时候上市',[{role:'user',content:'我想了解伦晚'}])[0].id,'K2');assert.equal(retrieve('它口味怎样',[{role:'assistant',content:'可看看纽荷尔'}])[0].id,'K8');assert.equal(retrieve('帮我学英语',[{role:'user',content:'伦晚'}]).length,0);
console.log('PASS shared catalogue, four archives, knowledge periods and contextual retrieval');
