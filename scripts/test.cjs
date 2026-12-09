const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=path.resolve(__dirname,'..');
const tests=fs.readdirSync(path.join(root,'tests')).filter(name=>/^check-.*\.(cjs|mjs)$/.test(name)).sort();
const results=[];
for(const test of tests){const result=spawnSync(process.execPath,[path.join(root,'tests',test)],{cwd:root,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:2*1024*1024});const passed=result.status===0;results.push({test,passed,exitCode:result.status,error:result.error?.message});console.log((passed?'PASS ':'FAIL ')+test);if(!passed)console.error((result.stderr||result.stdout||result.error?.message||'Unknown failure').slice(-5000));}
fs.writeFileSync(path.join(root,'tests','summary.json'),JSON.stringify(results,null,2));
if(results.some(r=>!r.passed))process.exitCode=1;
console.log(`${results.filter(r=>r.passed).length}/${results.length} suites passed (simulated providers only)`);
