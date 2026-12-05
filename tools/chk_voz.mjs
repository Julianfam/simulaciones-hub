import puppeteer from 'puppeteer';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const u of ['https://cuerpo-humano.vercel.app','https://cerebro-neuronas.vercel.app','https://sistema-digestivo-omega.vercel.app']){
 const p=await b.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>m.type()==='error'&&e.push(m.text()));p.on('requestfailed',r=>e.push('fail '+r.url()));
 await p.goto(u,{waitUntil:'networkidle2',timeout:60000});await new Promise(r=>setTimeout(r,4000));
 const n=await p.evaluate(()=>Object.keys(window.VOICE_CLIPS||{}).length);console.log(u,'clips',n,'errors',JSON.stringify(e));}
await b.close();
