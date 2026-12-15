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
  const preview = process.env.CAPTURES && req.url==='/preview.html';
  res.end(fs.readFileSync(preview ? path.join(process.env.CAPTURES,'preview.html') : 'index.html'));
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
    globalThis.change=(selector,value)=>{const input=document.querySelector(selector);input.value=value;
      if(input.value!==String(value))throw Error(selector+' rejected '+value);
      input.dispatchEvent(new Event('change',{bubbles:true}));};`;
    await evaluate(setup);
    await check('desktop, default and max score', async()=>{
      assert.equal(await evaluate("el('total').textContent"),'16');
      assert.equal(await evaluate("set('draft',1);set('play',40);set('award',60);el('total').textContent"),'136');
      assert(await evaluate("document.documentElement.scrollWidth===document.documentElement.clientWidth && document.querySelector('footer').textContent.includes('v1.1.1')"));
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
        assert.match(seen[3], new RegExp(slots + ' advancement slots.*Verify with event staff'));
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
    // Independent 26-team fixture. Points are fixed by the equation and Table 4-1.
    const q=[16,15,14,14,13,13,12,12,11,11,11,10,10,9,9,9,8,8,8,7,7,6,6,5,5,4];
    const ids=q.map((_,i)=>41001+i);
    const roster=ids.map((id,i)=>id+','+(['Orbit','Blue Shift','Catalyst','Vector','Copper Circuit','Momentum','Redwood','Nova','Night Owls','Apex','Ion Drive','Pioneers','Torque','Vortex','Zephyr','Atlas','Photon','Pivot','Voyagers','Eclipse','Lynx','Matrix','Echo','Zenith','Pulse','"=Test, ""A"""'][i])).join('\n');
    const expected=ids.map(id=>({id,p:[null,null,null,null]}));
    let finalRanks=false;
    async function verify(stage) {
      // Count the individual opponents ahead of each team rather than
      // using the browser's sorting/grouping implementation.
      const scores=expected.map(({id,p,skip})=>{
        const sum=a=>a.every(x=>x===null)?null:a.reduce((s,x)=>s+(x||0),0);
        return {id,p,skip,total:sum(p),earned:sum(finalRanks?p:p.slice(1))};
      });
      function ahead(a,b) {
        if (!!a.skip!==!!b.skip) return !a.skip;
        if (a.total!==b.total) return (a.total??-1)>(b.total??-1);
        for (const index of [3,2,1,0]) {
          if (a.p[index]===b.p[index]) continue;
          if (a.p[index]===null || b.p[index]===null) return false;
          return a.p[index]>b.p[index];
        }
        return false;
      }
      for (const r of scores) r.position=1+scores.filter(other=>ahead(other,r)).length;
      const wanted=scores.sort((a,b)=>a.position-b.position).map(r=>{
        const pos=r.skip||r.total===null?'—':String(r.position);
        const mark=!finalRanks&&r.p[0]!=null?'~':'';
        return [pos,String(r.id),mark+(r.p[0]??'—'),...r.p.slice(1).map(x=>String(x??'—')),String(r.earned??'—'),mark+(r.total??'—'),
          (r.skip?'Ineligible':'Eligible')+' · '+(finalRanks&&!r.p.includes(null)?'Final':'Provisional')];
      });
      const actual=await evaluate(`Array.from(el('rows').rows,row=>Array.from(row.cells,(c,i)=>i===1?c.querySelector('b').textContent.replace('★ ',''):c.textContent.split(' · Cutoff')[0]))`);
      assert.deepEqual(actual,wanted,stage);
      console.log('PASS '+stage+' · 26 rows');
    }
    async function screenshot(name) {
      if (!process.env.CAPTURES) return;
      await evaluate('scrollTo(0,0)');
      await wait(100);
      const shot=await call('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(process.env.CAPTURES,name+'.png'),Buffer.from(shot.data,'base64'));
    }
    const change=(selector,value)=>evaluate(`change(${JSON.stringify(selector)},${JSON.stringify(value)})`);
    const stage=name=>evaluate(`document.querySelector('[data-stage="${name}"]').click()`);
    const pair=(n,field,id)=>change(`[data-pair="${n}"][data-field="${field}"]`,id);
    const prize=(name,id)=>change(`[data-prize="${name}"]`,id);
    const feedback=async re=>assert.match(await evaluate("el('feedback').textContent"),re);
    await evaluate(`el('league').value='KC West';el('league').dispatchEvent(new Event('change'));tab('track');set('title','Winter Invitational');set('bulk','100\\n101\\n102\\n0100');click('apply')`);
    await feedback(/Duplicate team/);
    const file=path.join(temp,'teams.csv');
    fs.writeFileSync(file,'Team Number,Name\n'+roster);
    const {root}=await call('DOM.getDocument');
    const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#file'});
    await call('DOM.setFileInputFiles',{nodeId,files:[file]});
    for(let retry=0;retry<50 && !await evaluate("el('bulk').value.includes('41026')");retry++) await wait(50);
    assert.equal(await evaluate("el('bulk').value"),'Team Number,Name\n'+roster);
    await evaluate("click('apply')");
    await verify('roster');
    await stage('Ranks');
    await change('[data-team="41001"][data-field="rank"]',1);
    await change('[data-team="41002"][data-field="rank"]',1);
    await feedback(/Duplicate qualification/);
    expected[0].p[0]=16;
    await verify('partial rankings');
    await evaluate("click('ranked')");
    await feedback(/all rankings/);
    await evaluate("document.querySelector('[data-field=skip]').click();document.querySelector('[data-team=\"41008\"][data-field=mine]').click()");
    expected[0].skip=true;
    for (const order of [[...ids].reverse(),ids]) {
      await evaluate(`set('order','${order.join(' ')}');click('updateRanks')`);
      expected.forEach(t=>t.p[0]=q[order.indexOf(t.id)]);
      await verify('provisional update');
    }
    await evaluate("click('ranked')");
    finalRanks=true;
    await verify('final rankings');
    assert.match(await evaluate("el('trackStatus').textContent"),/Cutoff tied/);
    await stage('Selection');
    assert.equal(await evaluate("document.querySelectorAll('[data-field=captain]').length"),6);
    await evaluate("click('selected')");
    await feedback(/Complete all alliances/);
    const alliances=[[0,1],[2,3],[6,7],[4,5],[10,11],[12,13]];
    await pair(0,'captain',ids[0]);
    await pair(1,'partner',ids[0]);
    await feedback(/already assigned/);
    expected[0].p[1]=20;
    await verify('selection in progress');
    for (const [i,[a,b]] of alliances.entries()) {
      if(i) await pair(i,'captain',ids[a]);
      await pair(i,'partner',ids[b]);
      expected[a].p[1]=expected[b].p[1]=[20,19,18,17,16,15][i];
    }
    await evaluate("click('selected')");
    for (const t of expected) if(t.p[1]===null) t.p[1]=t.p[2]=0;
    await verify('selection complete');
    await stage('Finishes');
    for(const [i,place,points] of [[5,5,0],[4,5,0],[3,4,5],[2,3,10],[1,2,20],[0,1,40]]) {
      await pair(i,'finish',place);
      for(const j of alliances[i]) expected[j].p[2]=points;
      await verify('playoffs A'+(i+1));
      if(i===3) {
        await pair(2,'finish',4);
        await feedback(/already assigned/);
        await evaluate("click('closePanel');click('csv')");
        await screenshot('playoffs');
        await stage('Finishes');
      }
    }
    await check('CSV download and escaping',async()=>{
      const dest=path.join(temp,'ftc-advancement-results.csv');
      for(let i=0;i<50&&!fs.existsSync(dest);i++) await wait(100);
      const csv=fs.readFileSync(dest,'utf8');
      assert(csv.includes("\"'=Test, \"\"A\"\"\""));
      assert(csv.includes('"41001","Orbit","1","true","16","20","","","36","36","false","false"'));
    });
    await stage('Awards');
    assert.equal(await evaluate("document.querySelectorAll('[data-prize]').length"),18);
    await change('#blocked',String(ids[0]));
    assert(await evaluate(`!document.querySelector('[data-prize="Inspire 1"] option[value="41001"]')`));
    assert.equal(await evaluate(`document.querySelectorAll('[data-prize="Think 1"]').length`),1);
    assert.equal(await evaluate(`document.querySelectorAll('[data-prize="Think 3"]').length`),0);
    await prize('Think 1',ids[15]);
    await prize('Think 1',ids[14]);
    await feedback(/Clear the current recipient/);
    await prize('Think 1','');
    await prize('Think 1',ids[14]);
    expected[14].p[3]=12;
    await verify('award placement corrected');
    await prize('Design 1',ids[14]);
    await feedback(/already has/);
    for (const [name,i,points] of [['Inspire 1',8,60],['Inspire 2',9,30],['Inspire 3',16,15],['Control 1',17,12]]) {
      await prize(name,ids[i]);
      expected[i].p[3]=points;
      await verify(name);
    }
    await evaluate("click('judged')");
    expected.forEach(t=>t.p[3]??=0);
    await verify('final points');
    assert.match(await evaluate("el('trackStatus').textContent"),/Cutoff tied at 40/);
    await screenshot('standings');
    if(process.env.CAPTURES) {
      const demo=await evaluate("localStorage.getItem('ftc-tournaments-v11')");
      const page=fs.readFileSync('index.html','utf8')
        .replace("const key = 'ftc-tournaments-v11'","const key = 'ftc-preview-v11'")
        .replace('let book = {events:[], current:0}',()=> 'let book = '+demo)
        .replace("if(location.hash==='#track') ","")
        .replace('Single-division events','Simulation · Review preview');
      fs.writeFileSync(path.join(process.env.CAPTURES,'preview.html'),page);
    }
    await check('separate events and reload',async()=>{
      await evaluate("click('newEvent');set('title','Other');set('bulk','41001\\n41002\\n41003\\n41004');change('#region','');set('places',1);click('apply')");
      assert.equal(await evaluate("el('rows').rows.length"),4);
      await change('#events',0);
      await call('Page.reload'); await wait(500); await evaluate(setup);
      await evaluate("tab('track')");
      await verify('restored tournament');
      assert.equal(await evaluate("document.querySelector('#rows .mine b').textContent"),'★ 41008');
    });
    await check('390px mobile layout, responsive leaderboard and resources',async()=>{
      await viewport(390,844,true);
      await evaluate("tab('plan');window.scrollTo(0,0)");
      await evaluate("tab('track');window.scrollTo(0,0)");
      assert(await evaluate("document.querySelector('footer a').href==='https://github.com/nmcleod/FTC-Advancement-Lab'"));
      assert(await evaluate("tab('plan');innerWidth===390&&document.documentElement.scrollWidth===390"));
      assert(await evaluate("tab('track');document.documentElement.scrollWidth===390&&el('board').scrollWidth<=390"));
      assert(await evaluate("tab('ref');document.documentElement.scrollWidth===390&&el('history').rows.length===33"));
      const links=await evaluate("Array.from(new Set(Array.from(document.querySelectorAll('main a:not(footer a)'),a=>a.href)))");
      assert.deepEqual(links.sort(), [
        'https://ftc-events.firstinspires.org/2025/USMOKSKCWLT1/advancementpoints',
        'https://ftc-events.firstinspires.org/2026/region/USMOKS/league/KCW',
        'https://ftc-resources.firstinspires.org/ftc/game',
        'https://ftc-resources.firstinspires.org/ftc/game/cm-html',
        'https://www.firstinmissouri.org/ftc-season-overview'
      ].sort());
      console.log('Links '+links.join(' '));
    });
    await evaluate("tab('track')");
    await screenshot('mobile');
    await evaluate("document.querySelector('.tie').scrollIntoView({block:'center'})");
    if(process.env.CAPTURES) {
      const shot=await call('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(process.env.CAPTURES,'cutoff.png'),Buffer.from(shot.data,'base64'));
    }
    for(const name of ['Roster','Ranks','Selection','Finishes','Awards']){
      await stage(name);
      assert(await evaluate("document.documentElement.scrollWidth===390 && el('editor').scrollWidth<=el('editor').clientWidth"),name);
    }
    await check('mobile corrections and tiebreakers',async()=>{
      await prize('Design 1',ids[7]);
      expected[7].p[3]=12;
      // Reopening awards leaves all other unannounced scores pending.
      expected.forEach(t=>{if(t.p[3]===0)t.p[3]=null;});
      await verify('mobile live update');
      await evaluate("click('judged')");
      expected.forEach(t=>t.p[3]??=0);
      await verify('mobile corrected final');
      assert.equal(await evaluate("document.querySelectorAll('#rows .cut').length"),1);
      assert.equal(await evaluate("document.querySelectorAll('#rows .tie').length"),0);
      await stage('Finishes');
      await pair(0,'finish',5);
      await feedback(/already assigned/);
      await pair(0,'finish',0);
      expected[0].p[2]=expected[1].p[2]=null;
      await verify('reopened playoff');
      await pair(0,'finish',1);
      expected[0].p[2]=expected[1].p[2]=40;
      await verify('restored playoff');
    });
    await check('touch navigation and starred team',async()=>{
      const tap=async selector=>{
        const point=await evaluate(`(()=>{
          const target=document.querySelector(${JSON.stringify(selector)});
          target.scrollIntoView({block:'center'});
          const r=target.getBoundingClientRect();
          return {x:r.left+r.width/2,y:r.top+r.height/2};
        })()`);
        await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
        await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await wait(150);
      };
      await tap('[data-stage=Ranks]');
      await tap('[data-team="41026"][data-field=mine]');
      assert.equal(await evaluate("document.querySelectorAll('#rows .mine').length"),2);
      await tap('#closePanel');
      assert.equal(await evaluate("el('editor').childElementCount"),0);
    });
    await check('small-event award groups, exclusions and check-ins',async()=>{
      await change('#events',1);
      await stage('Selection');
      await pair(0,'captain',41001);
      await pair(0,'partner',-1);
      await pair(1,'captain',41002);
      await pair(1,'partner',41003);
      await evaluate("click('selected')");
      await stage('Finishes');
      await pair(0,'finish',2);
      assert.equal(await evaluate("el('rows').rows[0].cells[4].textContent"),'20');
      await stage('Awards');
      await prize('Connect 1',41001);
      await prize('Reach 1',41002);
      await feedback(/Only one/);
      await prize('Design 1',41002);
      await prize('Control 1',41003);
      await feedback(/Only one/);
      await prize('Judges’ Choice 1',41003);
      await change('#absent','41003');
      await feedback(/conflicting/);
      await change('#absent','41004');
      assert(!await evaluate("document.querySelector('[data-prize] option[value=\"41004\"]')!==null"));
      await change('#absent','');
      await change('#portfolio','41004');
      const available=id=>evaluate(`Array.from(document.querySelectorAll('[data-prize]')).filter(s=>s.querySelector('option[value="${id}"]')).map(s=>s.dataset.prize)`);
      for(const name of ['Think 1','Control 1','Inspire 1']) assert(!(await available(41004)).includes(name));
      await stage('Roster');
      await evaluate("set('checkins',3);click('apply')");
      await feedback(/Check-ins/);
      await evaluate("set('checkins',11);click('apply')");
      await stage('Awards');
      await change('#prior','41001');
      assert(!(await available(41001)).includes('Inspire 1'));
      assert((await available(41001)).includes('Inspire 2'));
      await prize('Reach 1',41004);
      await stage('Roster');
      await evaluate("set('checkins',4);click('apply')");
      await feedback(/Only one/);
      await evaluate("set('checkins',41);click('apply')");
      await stage('Awards');
      assert.equal(await evaluate("document.querySelectorAll('[data-prize]').length"),25);
      await viewport(320,720,true);
      for(const name of ['Roster','Ranks','Selection','Finishes','Awards']){
        await stage(name);
        assert(await evaluate("document.documentElement.scrollWidth===320 && el('editor').scrollWidth<=el('editor').clientWidth"),name);
      }
    });
    await check('DECODE KC West · 33 teams, all scores, positions and direct slots',async()=>{
      await viewport(390,844,true);
      const [columns,...data]=fs.readFileSync(path.join(__dirname,'kc-west.tsv'),'utf8').trim().split(/\r?\n/).map(line=>line.split('\t'));
      const official=data.map(values=>Object.fromEntries(columns.map((name,i)=>[name,values[i]])));
      assert.equal(official.length,33);
      // Do not use published advancement order for any input.
      const teams=official.slice().sort((a,b)=>a.number-b.number);
      const table=['Number\tName\tCity\tState/Province\tCountry',...teams.map(t=>[t.number,t.name,'City','KS','USA'].join('\t'))].join('\n');
      await evaluate(`click('newEvent');set('title','KC West · DECODE');change('#region','');set('places',3);set('bulk',${JSON.stringify(table)});click('apply')`);
      await stage('Ranks');
      const order=teams.slice().sort((a,b)=>a.rank-b.rank).map(t=>t.number);
      await evaluate(`set('order','${order.join(' ')}');click('updateRanks');click('ranked')`);
      await stage('Selection');
      for(const t of teams) if(t.seed) await pair(t.seed-1,t.role,t.number);
      await evaluate("click('selected')");
      await stage('Finishes');
      for(const t of teams) if(t.role==='captain') await pair(t.seed-1,'finish',t.finish);
      await stage('Awards');
      for(const t of teams) if(t.award) await prize(t.award,t.number);
      await evaluate("click('judged')");
      const stats=async lines=>{
        await stage('Ranks');
        await evaluate(`set('stats',${JSON.stringify(lines.join('\n'))});click('saveStats')`);
      };
      const positions=()=>evaluate("Array.from(el('rows').rows,r=>r.cells[0].textContent)");
      assert.equal(new Set(await positions()).size,25);
      // Match ties reach AUTO, high and second high in that order.
      await stats(['5422,50,10,70,59','27589,50,10,70,60','30528,50,10,69,65']);
      const group=()=>evaluate("Array.from(el('rows').rows,r=>r.cells[1].querySelector('b').textContent).slice(18,21)");
      assert.deepEqual(await group(),['27589','5422','30528']);
      await stats(['5422,50,11','27589,50,10,70,60','30528,50,10,69,65']);
      assert.deepEqual(await group(),['5422','27589','30528']);
      await stats(['5422,50,10','27589,50,10,70,60','30528,50,10,69,65']);
      assert.deepEqual((await positions()).slice(18,21),['19','19','19']);
      await stats(teams.map(t=>[t.number,t.match,t.auto].join(',')));
      const actual=await evaluate(`Array.from(el('rows').rows,r=>{
        const cells=Array.from(r.cells,c=>c.textContent);
        return [cells[0],cells[1],...cells.slice(2),+cells[0]<=3?cells[0]:'-'];
      })`);
      assert.deepEqual(actual,official.map(t=>[t.position,t.number+' '+t.name,t.qual,t.selection,t.playoff,t.judging,t.total,t.total,'Eligible · Final',t.advanced]));
      assert.deepEqual(await evaluate("Array.from(el('history').rows,r=>r.cells[1].textContent)"),official.map(t=>t.total));
      assert.match(await evaluate("el('trackStatus').textContent"),/Current cutoff 78/);
      assert.equal(await evaluate("document.querySelector('#rows .cut b').textContent"),'20181');
      await screenshot('kc-west');
    });
    await check('guided setup, ranking paste and award announcements on mobile',async()=>{
      await evaluate("click('newEvent');change('#region','');set('places',2)");
      const table='Rank\tTeam\tRS\n2\t2222 Blue\t3.5\n1\t1111 Red\t4.0\n3\t3333 Gold\t3.0\n4\t4444 Green\t2.0';
      await evaluate(`set('bulk',${JSON.stringify(table)})`);
      assert.equal(await evaluate("el('rankMode').value"),'live');
      await screenshot('start');
      await evaluate("click('apply')");
      assert.equal(await evaluate("el('rows').rows[0].cells[1].textContent"),'1111 Red');
      assert.equal(await evaluate("el('rows').rows[0].cells[2].textContent"),'~16');
      const next=async id=>{
        assert(await evaluate("el('next').offsetWidth>0"));
        await evaluate("click('next')");
        assert(await evaluate(`!!el('${id}')`));
      };
      await next('order');
      await evaluate(`set('order',${JSON.stringify(table)});click('updateRanks');click('ranked')`);
      await next('selected');
      for(const [i,first,second] of [[0,1111,3333],[1,2222,4444]]){
        await pair(i,'captain',first);
        await pair(i,'partner',second);
      }
      await evaluate("click('selected')");
      await next('closePanel');
      await pair(0,'finish',1);
      await pair(1,'finish',2);
      await evaluate("click('closePanel')");
      await next('announcement');
      await evaluate("set('recipient','9999');click('record')");
      await feedback(/Choose the award/);
      await evaluate("set('announcement','Inspire 1');click('record')");
      await feedback(/team number/);
      await evaluate("set('recipient','4444');click('record')");
      assert.equal(await evaluate("el('rows').rows[0].cells[5].textContent"),'60');
      await screenshot('announce');
      await evaluate("set('announcement','Think 1');set('recipient','4444');click('record')");
      await feedback(/already has/);
      await evaluate("el('placements').open=true");
      await prize('Inspire 1','');
      await evaluate("set('announcement','Think 1');set('recipient','2222');click('record');click('judged')");
      assert(await evaluate("el('next').hidden && el('trackStatus').textContent.includes('Final points')"));
      await evaluate("click('newEvent');change('#region','');set('places',2);set('bulk','1000 2000 3000 4000');set('rankMode','final');click('apply')");
      assert.equal(await evaluate("el('rows').rows[0].cells[2].textContent"),'16');
      await next('selected');
    });
    if(process.env.CAPTURES) {
      const result=await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/preview.html'});
      assert(!result.errorText,result.errorText);
      await wait(500);
      assert.match(await evaluate("document.querySelector('#trackStatus').textContent"),/Cutoff tied at 40/);
      assert.equal(await evaluate("document.querySelectorAll('#rows tr').length"),26);
      console.log('PASS standalone preview');
    }
    assert.deepEqual(errors,[]);
    ws.close();
  } finally { chrome.kill(); server.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;server.close();});
