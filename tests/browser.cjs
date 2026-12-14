const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ftc-browser-'));
const server = http.createServer((req,res) => {
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(fs.readFileSync('index.html'));
});
(async () => {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const url = process.argv[2] || 'http://127.0.0.1:' + server.address().port;
  const chrome = spawn(process.env.CHROME_PATH || (process.platform === 'win32'
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome'),
    ['--headless=new','--remote-debugging-port=0','--user-data-dir='+temp,'--no-first-run','about:blank'],
    {windowsHide:true,stdio:'ignore'});
  try {
    let port;
    for(let i=0;i<100&&!port;i++){
      try {port=fs.readFileSync(path.join(temp,'DevToolsActivePort'),'utf8').split('\n')[0].trim();}
      catch {await wait(100);}
    }
    assert(port,'Chrome debugging port');
    const targets = await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    const ws = new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise((yes,no)=>{ws.onopen=yes;ws.onerror=no;});
    let id=0;
    const pending=new Map(), errors=[];
    ws.onmessage=e=>{
      const m=JSON.parse(e.data);
      if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails);
      if(m.method==='Page.javascriptDialogOpening') void call('Page.handleJavaScriptDialog',{accept:true});
      if(m.id && pending.has(m.id)){
        const {yes,no}=pending.get(m.id); pending.delete(m.id);
        if(m.error) no(Error(JSON.stringify(m.error))); else yes(m.result);
      }
    };
    const call=(method,params={})=>new Promise((yes,no)=>{
      pending.set(++id,{yes,no});ws.send(JSON.stringify({id,method,params}));
    });
    const evaluate=async expression=>{
      const response=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description || 'Browser exception');
      return response.result.value;
    };
    await call('Page.enable'); await call('Runtime.enable');
    await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:temp});
    async function viewport(width,height,mobile){
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
      await call('Emulation.setTouchEmulationEnabled',{enabled:mobile});
    }
    async function navigate() {
      const load=await call('Page.navigate',{url});
      assert(!load.errorText,load.errorText);
      for(let i=0;i<100;i++){
        if(await evaluate("document.readyState==='complete' && !!document.getElementById('total')")) return;
        await wait(100);
      }
      throw Error('App did not load: '+url);
    }
    await viewport(1280, 800, false);
    await navigate();
    async function check(name, fn){await fn();console.log('PASS '+name);}
    const setup = `globalThis.el=id=>document.getElementById(id);
    globalThis.set=(id,v)=>{el(id).value=v;el(id).dispatchEvent(new Event('input'));};
    globalThis.click=id=>el(id).click();
    globalThis.tab=id=>document.querySelector('[data-tab='+id+']').click();
    globalThis.fill=(i,values)=>Array.from(el('rows').rows[i].querySelectorAll('input')).slice(0,5).forEach((input,j)=>{input.value=values[j];input.dispatchEvent(new Event('input'));});`;
    await evaluate(setup);
    await check('desktop, default and max score', async()=>{
      assert.equal(await evaluate("el('total').textContent"),'16');
      assert.equal(await evaluate("set('draft',1);set('play',40);set('award',60);el('total').textContent"),'136');
      assert(await evaluate("document.documentElement.scrollWidth===document.documentElement.clientWidth && document.querySelector('footer').textContent.includes('v1.0.2')"));
    });
    await check('all bracket boundaries, draft, playoff and award dropdowns',async()=>{
      for(const [n,a] of [[4,2],[10,2],[11,4],[20,4],[21,6],[40,6],[41,8],[64,8]]){
        assert.deepEqual(await evaluate(`set('n',${n});[el('alliances').value,el('draft').length,el('play').length,el('award').length]`),
          [String(a),a+1,a===2?3:5,n<=10?3:n<=20?4:n<=40?6:7]);
      }
      assert.equal(await evaluate("set('n',28);el('preset').value='0';el('preset').dispatchEvent(new Event('change'));el('total').textContent"),'63');
      assert.equal(await evaluate("set('draft',0);[el('play').disabled,el('play').value].join('/')"),'true/0');
      assert.equal(await evaluate("set('rank',29);el('total').textContent"),'–');
      assert.equal(await evaluate("set('rank',28);set('award',0);el('total').textContent"),'4');
      assert.equal(await evaluate("set('target','');el('gap').textContent"), '');
      assert.equal(await evaluate("set('target',137);el('gap').textContent"), 'Enter a target from 0 to 136.');
    });

    await check('eight league presets, displayed allocations, and total of 48', async () => {
      const expected = [['KC East', 6], ['KC West', 6], ['KC Metro', 7], ['SW', 5],
        ['SE', 4], ['STL North', 6], ['STL Mid', 7], ['STL South', 7]];
      const names = await evaluate("Array.from(el('league').options).slice(1).map(option => option.value)");
      assert.deepEqual(names, expected.map(([name]) => name));
      await evaluate("set('slots', 2); set('target', '')");
      let total = 0;
      for (const [league, slots] of expected) {
        const seen = await evaluate(`el('league').value = ${JSON.stringify(league)};
          el('league').dispatchEvent(new Event('change'));
          [Number(el('slots').value), el('slots').readOnly, el('target').value, el('configNote').textContent]`);
        assert.deepEqual(seen.slice(0, 3), [slots, true, '']);
        assert.match(seen[3], new RegExp(slots + ' confirmed advancement slots'));
        if (league === 'KC West') assert.match(seen[3], /60 points.*58 points/);
        else assert.doesNotMatch(seen[3], /60 points|58 points/);
        total += seen[0];
      }
      assert.equal(total, 48);
      const table = await evaluate(`Array.from(el('leagueAllocations').rows,
        row => [row.cells[0].textContent, Number(row.cells[1].textContent)])`);
      assert.deepEqual(table, expected);
      assert.equal(await evaluate("el('allocationTotal').textContent"), '48');
      assert.match(await evaluate("Array.from(el('history').rows[5].cells, cell => cell.textContent).join(' ')"), /^6 58$/);
      await evaluate("set('target', 73)");
      await call('Page.reload');
      await wait(500);
      await evaluate(setup);
      assert.deepEqual(await evaluate("[el('league').value, el('slots').value, el('target').value]"), ['STL South', '7', '73']);
      assert.deepEqual(await evaluate(`el('league').value = ''; el('league').dispatchEvent(new Event('change'));
        [el('slots').value, el('slots').readOnly, el('target').value]`), ['2', false, '73']);
    });
    await check('actual entries, sorting, eligibility, cutoff tie, invalid and partial rows',async()=>{
      await evaluate("set('n',4);set('slots',1);tab('track');for(let i=0;i<4;i++) click('add');fill(0,['Alpha',16,0,0,0]);fill(1,['Beta',12,0,0,0]);fill(2,['Gamma',9,20,40,0]);fill(3,['Delta',7,20,40,0]);click('sort');");
      assert.equal(await evaluate("el('rows').rows[0].querySelector('input').value"),'Gamma');
      assert.match(await evaluate("el('trackStatus').textContent"),/Calculated cutoff: 69/);
      await evaluate("fill(1,['Delta',9,20,40,0]);click('sort');");
      assert.match(await evaluate("el('trackStatus').textContent"),/Cutoff tie/);
      await evaluate("el('rows').rows[0].querySelector('[type=checkbox]').click();");
      assert.match(await evaluate("el('trackStatus').textContent"),/Calculated cutoff: 69/);
      await evaluate("fill(2,['Alpha',16,0,40,0]);");
      assert.match(await evaluate("el('rows').rows[2].textContent"),/Invalid/);
      await evaluate("fill(2,['Alpha',16,0,'',0]);");
      assert.match(await evaluate("el('rows').rows[2].textContent"),/Partial/);
      await evaluate("fill(0,['  =Team, \"A\"',9,20,40,0]);click('csv');");
    });
    await check('CSV download and escaping',async()=>{
      const dest=path.join(temp,'ftc-advancement-results.csv');
      for(let i=0;i<50&&!fs.existsSync(dest);i++) await wait(100);
      const csv=fs.readFileSync(dest,'utf8');
      assert(csv.includes("\"'  =Team, \"\"A\"\"\""),csv);
      assert(csv.includes('"Ineligible to advance"'));
      assert(csv.includes('"Alpha","16","0","","0","16","false","false"'));
    });
    await check('local storage through reload',async()=>{
      await call('Page.reload');
      await wait(500);
      await evaluate(setup);

      assert.deepEqual(await evaluate("[el('n').value,el('slots').value,el('rows').rows.length,el('rows').rows[0].querySelector('[type=checkbox]').checked]"),['4','1',4,true]);
    });
    await check('390px mobile layout, tracker scrolling and resources',async()=>{
      await viewport(390,844,true);
      await evaluate("tab('plan');window.scrollTo(0,0)");
      await evaluate("tab('track');window.scrollTo(0,0)");
      assert(await evaluate("document.querySelector('footer a').href==='https://github.com/nmcleod/FTC-Advancement-Lab'"));
      assert(await evaluate("tab('plan');innerWidth===390&&document.documentElement.scrollWidth===390"));
      assert(await evaluate("tab('track');document.documentElement.scrollWidth===390&&document.querySelector('#track .scroll').scrollWidth>390"));
      assert(await evaluate("tab('ref');document.documentElement.scrollWidth===390&&el('history').rows.length===33"));
      const links=await evaluate("Array.from(new Set(Array.from(document.querySelectorAll('main a:not(footer a)'),a=>a.href)))");
      assert.deepEqual(links.sort(), [
        'https://ftc-events.firstinspires.org/2026/region/USMOKS/league/KCW',
        'https://ftc-resources.firstinspires.org/ftc/game',
        'https://ftc-resources.firstinspires.org/ftc/game/cm-html',
        'https://www.firstinmissouri.org/ftc-season-overview'
      ].sort());
      console.log('Links '+links.join(' '));
    });
    await check('remove, load KC West sample, and reset',async()=>{
      await evaluate("tab('track');el('rows').rows[0].querySelector('button').click();click('load-kc');click('load-kc');");
      assert.equal(await evaluate("el('rows').rows.length"),7);
      await evaluate("setTimeout(()=>click('reset'),0)");
      await wait(400);
      assert.equal(await evaluate("el('rows').rows.length"),0);
    });
    assert.deepEqual(errors,[]);
    ws.close();
  } finally { chrome.kill(); server.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;server.close();});
