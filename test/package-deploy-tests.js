'use strict';
const fs=require('fs'); const path=require('path');
const root=path.resolve(__dirname,'..'); let pass=0, fail=0;
function t(name, fn){try{fn(); console.log('PASS',name); pass++;}catch(e){console.error('FAIL',name,'-',e.message); fail++;}}
function ok(v,m){if(!v)throw new Error(m)}
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
t('Next.js 15.5.21 dependency declared',()=>ok(pkg.dependencies?.next==='15.5.21','next must be 15.5.21'));
t('React dependency declared',()=>ok(pkg.dependencies?.react,'missing react'));
t('React DOM dependency declared',()=>ok(pkg.dependencies?.['react-dom'],'missing react-dom'));
t('TypeScript dependency declared for next.config.ts',()=>ok(pkg.devDependencies?.typescript,'missing typescript'));
t('Next build script declared',()=>ok(pkg.scripts?.build==='next build','bad build script'));
t('Next start script declared',()=>ok(pkg.scripts?.start==='next start','bad start script'));
t('App Router page exists',()=>ok(fs.existsSync(path.join(root,'app/page.js')),'missing app/page.js'));
t('API status route exists',()=>ok(fs.existsSync(path.join(root,'app/api/ai-status/route.js')),'missing api route'));
t('Controlled preview exists in public',()=>ok(fs.existsSync(path.join(root,'public/index.html')),'missing public/index.html'));
t('next.config.ts exists',()=>ok(fs.existsSync(path.join(root,'next.config.ts')),'missing next.config.ts'));
t('Legacy vercel config absent',()=>ok(!fs.existsSync(path.join(root,'vercel.json')),'vercel.json should be absent'));
console.log(`\nPackage deploy tests: ${pass} passed, ${fail} failed`); process.exitCode=fail?1:0;
