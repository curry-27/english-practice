const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const app=fs.readFileSync('index.html','utf8').match(/data-subject="([^"]+)"/)[1];
function device(){
 const map=new Map(),window={};
 vm.runInNewContext(fs.readFileSync('study.js','utf8'),{window,document:{currentScript:{dataset:{subject:app}}},TextDecoder,crypto,localStorage:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}});
 return window.Study;
}
test('UTF-8、带 BOM 的 UTF-16、GBK 和已损坏文字',()=>{
 const s=device();
 const value='中文 / café / 🧠';
 for(const bytes of [Buffer.from(value),Buffer.from('\ufeff'+value),Buffer.from('\ufeff'+value,'utf16le'),Buffer.from('\ufeff'+value,'utf16le').swap16()]) assert.equal(s.decode(bytes),value);
 assert.equal(s.decode(Buffer.from('d6d0cec4','hex')),'中文');
 assert.throws(()=>s.decode(Buffer.from('\ufffd')));
});
test('同题连刷、异题迁移、跨天复测与猜对重置',()=>{
 const s=device(),one={id:'1',q:'a',ok:true,mode:'choice',at:100,edit:100};
 const two={...one,id:'2',q:app==='english'?'a':'b',mode:'spell',at:200};
 assert.equal(s.level([one,one]),3);
 assert.equal(s.level([two,one]),4);
 assert.equal(s.level([{...two,at:86400100},one]),5);
 assert.equal(s.level([{...two,conf:'纯猜'},one]),1);
 assert.equal(s.level([{...two,conf:'提示'},one]),2);
});
test('双端独立练习合并、重复同步、改分与撤销',()=>{
 const a=device(),b=device(),id=a.record({id:'x'},false);
 a.record({id:'x'},true,'spell',id);b.record({id:'z'},false);
 b.importLog(a.exportLog());a.importLog(b.exportLog());b.importLog(a.exportLog());
 assert.equal(a.exportLog().length,2);assert(a.exportLog().find(e=>e.id===id).ok);
 a.undo(id);b.importLog(a.exportLog());assert(b.exportLog().find(e=>e.id===id).deleted);
});
test('离线清单完整，入口、题库与脚本均为有效 UTF-8',()=>{
 const code=fs.readFileSync('sw.js','utf8');
 const assets=vm.runInNewContext(code.match(/const CORE_ASSETS = (\[[\s\S]*?\]);/)[1]);
 for(const path of assets){
   assert(fs.existsSync(path),path);
   if(/\.(html|css|js|json)$/.test(path)){
    const t=new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(path));
    assert(!t.includes('\ufffd'),path);
   }
 }
 assert(assets.includes('./study.js'));assert(assets.some(f=>f.endsWith('.woff2')));
});

test('刷新保留选项和截止时间，后台超时后只能交卷一次',()=>{
  const data=new Map(), label={};
  let time=1000, submitted=0;
  function open(){
    const window={}, hooks={};
    vm.runInNewContext(fs.readFileSync('study.js','utf8'),{
      window, document:{currentScript:{dataset:{subject:app}},getElementById:()=>label,
        addEventListener:(k,f)=>{hooks[k]=f;}},
      Date:{now:()=>time}, setInterval:()=>1,clearInterval(){},
      sessionStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
      localStorage:{getItem:()=>null},crypto,TextDecoder
    });
    return {clock:window.Study.exam,hooks};
  }
  const paper=app==='cpp'?{index:0,items:[{q:{},opts:['x','y'],picked:1}]}:
    {questions:[{options:['x','y']}],idx:0,index:0,answers:[1]};
  const first=open();
  first.clock.run(paper,120,()=>assert.fail());
  assert.equal(label.textContent,'02:00');
  time+=35000;
  const {clock,hooks}=open(),saved=clock.restore();
  assert.equal(JSON.stringify(saved.paper),JSON.stringify(paper));
  clock.run(saved.paper,120,()=>{submitted++;clock.stop();},saved.deadline);
  assert.equal(label.textContent,'01:25');
  assert.ok(clock.canAnswer());
  time+=85000;
  assert.equal(clock.canAnswer(),false);
  hooks.visibilitychange();
  assert.equal(submitted,1);
  assert.equal(clock.restore(),null);
});
