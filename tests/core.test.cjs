const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const script = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const Core = new Function(script + "\nreturn Core;")();
const f = (name,relative,type="") => ({name,webkitRelativePath:relative,type});
const course = Core.buildCourse([
  f("10. final.mp4","Course/02 Basics/10. final.mp4"),
  f("2. start.mp4","Course/02 Basics/2. start.mp4"),
  f("notes.pdf","Course/01 Intro/notes.pdf"),
  f("ignore.txt","Course/ignore.txt"),
]);
test("recursive import, numeric sort and ignored files",()=>{
  assert.equal(course.name,"Course");
  assert.deepEqual([...course.sections.keys()],["01 Intro","02 Basics"]);
  assert.deepEqual(course.lessons.map(l=>l.title),["notes","2. start","10. final"]);
  assert.equal(course.skipped,1);
});
test("root files and duplicate filenames",()=>{
  const x=Core.buildCourse([f("a.mp4",""),f("a.mp4",""),f("b.PDF","")],"files");
  assert.equal(x.sections.size,1);assert.equal(x.lessons.length,2);assert.equal(x.skipped,1);
  assert.equal(x.lessons[1].kind,"pdf");
});
test("completion at the exact threshold or later only",()=>{
  assert.equal(Core.qualifies(100,89.9,10),false);
  assert.equal(Core.qualifies(100,90,10),true);
  assert.equal(Core.qualifies(100,99,10),true);
  assert.equal(Core.qualifies(100,100,0),false);
  assert.equal(Core.qualifies(NaN,90,10),false);
  assert.equal(Core.qualifies(5,0,10),false);
});
test("settings are validated",()=>{
  assert.deepEqual(Core.cleanSettings({threshold:-1,speed:3,theme:"pink",resume:7}),Core.defaults);
  assert.equal(Core.cleanSettings({threshold:0,autoNext:true,theme:"light"}).threshold,0);
});
test("clean progress ignores invalid and unrelated entries",()=>{
  const id=course.lessons[0].id;
  const state=Core.cleanProgress({completed:{[id]:true,extra:true},positions:{[id]:12,extra:99},last:"missing"},new Set([id]));
  assert.deepEqual(Object.keys(state.completed),[id]);
  assert.equal(state.positions[id],12);assert.equal(state.last,null);
  assert.deepEqual(Core.stats(course.lessons,state),{total:3,done:1,percent:33});
});
test("backup round trip and wrong-course protection",()=>{
  const ids=new Set(course.lessons.map(l=>l.id));
  const original=Core.cleanProgress({title:"My lectures",completed:{[course.lessons[1].id]:true},last:course.lessons[1].id},ids);
  const copy=Core.readBackup(JSON.parse(JSON.stringify(Core.backup(course,original))),course);
  assert.deepEqual(copy,original);
  assert.throws(()=>Core.readBackup({app:"OpenCourse Player",version:1,courseKey:"wrong",progress:{}},course),/matching/);
});
test("progress paths including prototype-like names are safe",()=>{
  const state=Core.cleanProgress(JSON.parse('{"completed":{"__proto__":true},"positions":{"constructor":3}}'),new Set(["__proto__","constructor"]));
  assert.equal(Object.getPrototypeOf(state.completed),null);
  assert.equal(state.completed.__proto__,true);assert.equal(state.positions.constructor,3);
});
test("UI script syntax parses",()=>{
  const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  assert.equal(scripts.length,2);
  for(const s of scripts)assert.doesNotThrow(()=>new Function(s));
});

test("10-second seeking is clamped at both ends and rejects invalid metadata",()=>{
  assert.equal(Core.seekTarget(120,50,10),60);
  assert.equal(Core.seekTarget(120,50,-10),40);
  assert.equal(Core.seekTarget(120,3,-10),0);
  assert.equal(Core.seekTarget(120,115,10),120);
  assert.equal(Core.seekTarget(NaN,0,10),null);
  assert.equal(Core.seekTarget(Infinity,20,10),null);
  assert.equal(Core.seekTarget(120,50,NaN),null);
});
test("left and right arrows map to exact 10-second skips",()=>{
  assert.equal(Core.skipDelta("ArrowLeft"),-10);
  assert.equal(Core.skipDelta("ArrowRight"),10);
  assert.equal(Core.skipDelta("ArrowUp"),0);
  assert.equal(Core.skipDelta(" "),0);
});
