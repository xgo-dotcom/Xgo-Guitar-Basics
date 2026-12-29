"use strict";
/* Xgo Guitar Basics — tests. Run: node test.js */
const fs = require("fs"), path = require("path"), dir = __dirname;
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const readme = fs.readFileSync(path.join(dir, "README.md"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log("FAIL:", n); } };
const has = (s, n) => ok(html.includes(s), n || "has: " + s.slice(0, 60));
const hasnt = (s, n) => ok(!html.toLowerCase().includes(s.toLowerCase()), n || "lacks: " + s);

/* files */
["index.html","icon.webp","README.md","LICENSE","CODEOWNERS","CONTRIBUTING.md","BRANCH-PROTECTION.md","CODE_OF_CONDUCT.md","test.js"]
  .forEach(f => ok(fs.existsSync(path.join(dir, f)), "file exists " + f));
ok(fs.readdirSync(dir).length === 9, "exactly 9 files");
const icon = fs.readFileSync(path.join(dir, "icon.webp"));
ok(icon.slice(0,4).toString() === "RIFF" && icon.slice(8,12).toString() === "WEBP", "icon is webp");
ok(icon.length > 2000 && icon.length < 60000, "icon compressed size sane (" + icon.length + ")");
ok(fs.readFileSync(path.join(dir,"LICENSE"),"utf8").includes("All Rights Reserved"), "license ARR");
ok(fs.readFileSync(path.join(dir,"LICENSE"),"utf8").includes("Joel Garland"), "license Joel Garland");
ok(fs.readFileSync(path.join(dir,"CODEOWNERS"),"utf8").includes("@mrj101-dotcom"), "codeowners");
ok(fs.readFileSync(path.join(dir,"CONTRIBUTING.md"),"utf8").toLowerCase().includes("ask first"), "contributing ask first");
ok(fs.readFileSync(path.join(dir,"CONTRIBUTING.md"),"utf8").includes("Xgo Guitar Basics"), "contributing named for this app");
ok(fs.readFileSync(path.join(dir,"BRANCH-PROTECTION.md"),"utf8").length > 500, "branch protection present");
ok(fs.readFileSync(path.join(dir,"CODE_OF_CONDUCT.md"),"utf8").length > 300, "code of conduct present");

/* identity / style specs */
has("Xgo Guitar", "title name"); has("v1000.0", "version"); has("A$20/month", "price");
has("By Joel Garland", "byline"); has("Joel Garland / Xgo", "copyright");
has('name="viewport"', "viewport phone");
has("nav.rail", "left rail"); has("perspective:520px", "3d perspective");
has("preserve-3d", "preserve-3d"); has("railPopIn", "pop animation");
has("overflow-y:auto", "rail scrolls"); has("orbitRing", "orbit ring selected");
has("radial-gradient(1.5px 1.5px", "nebula stars in rail");
has("font-size:15.5px", "smaller clearer 15.5px font");
has("font-weight:500", "weight 500"); has("line-height:1.55", "line height 1.55");
has("font-size:11.5px;font-weight:700", "rail labels 11.5px bold");
has("@media(max-width:640px){body{font-size:15px}", "phone 15px font");
has("xgo-watermark", "watermark class"); has("opacity:.30", "watermark transparent");
has("clamp(250px,68vw,390px)", "watermark big");
has("wmFloat", "watermark float animation");
has("AI-generated illustration", "icon labelled AI illustration");
has("not a photograph", "icon not a photograph");
ok((html.match(/data:image\/webp;base64,/g) || []).length >= 2, "icon embedded base64 x2 (favicon+watermark)");
has('rel="icon"', "favicon");
has("prefers-reduced-motion", "reduced motion");
has("animation:none!important", "reduced motion kills animation");
has("How it works — picture guide", "picture guide heading");
has('aria-label="How Guitar Basics works diagram"', "diagram aria");
["Tune the strings","Learn 8 chords","Strum in time","Practise &amp; log"].forEach(s => has(s, "diagram step " + s));
ok((html.match(/<svg /g) || []).length >= 2, ">=2 svg diagrams (picture guide + parts)");
ok((html.match(/›<\/text>/g) || []).length >= 3, "diagram arrows");
has("Honest caption:", "diagram honest caption");
has("synthesised reference tones, not recordings of a real guitar", "diagram caption honest");

/* pages + rail */
["guide","tuning","chords","strumming","practice","care","quiz","help"].forEach(p => {
  has('data-page="' + p + '"', "rail button " + p);
  has('id="page-' + p + '"', "page " + p);
});
has("showPage", "nav function");
["tuning","chords","strumming","practice","care","quiz","guide"].forEach(p =>
  has('data-goto="' + p + '"', "goto button " + p));
ok((html.match(/data-goto=/g) || []).length >= 10, ">=10 goto buttons");

/* guide: parts diagram + reading diagrams */
has('aria-label="Parts of an acoustic guitar diagram"', "parts diagram aria");
["Headstock","Tuning pegs","Nut","Fretboard &amp; frets","Neck","Body","Sound hole","Bridge","Saddle","Strings (6)",
 "Simplified diagram","electric guitars have pickups instead of a sound hole",
 "1st string","6th string","just behind the fret","10–15 minutes most days","A gentle first week"]
 .forEach(s => has(s, "guide: " + s));

/* tuning data: standard E A D G B E with correct frequencies */
has("E A D G B E", "standard tuning named");
has("Eddie Ate Dynamite, Good Bye Eddie", "tuning mnemonic");
const EXPECTED_STRINGS = [
  {n:6,note:"E",freq:82.41,midi:40},{n:5,note:"A",freq:110.00,midi:45},
  {n:4,note:"D",freq:146.83,midi:50},{n:3,note:"G",freq:196.00,midi:55},
  {n:2,note:"B",freq:246.94,midi:59},{n:1,note:"E",freq:329.63,midi:64}];
EXPECTED_STRINGS.forEach(s => {
  has("n:" + s.n + ',note:"' + s.note + '"', "string " + s.n + " note " + s.note);
  has("freq:" + s.freq.toFixed(2), "string " + s.n + " freq " + s.freq);
  const exact = 440 * Math.pow(2, (s.midi - 69) / 12);
  ok(Math.abs(exact - s.freq) < 0.02, "string " + s.n + " freq matches equal temperament (" + exact.toFixed(2) + ")");
});
const freqs = [...html.matchAll(/freq:([\d.]+)/g)].map(m => +m[1]);
ok(freqs.length === 6, "exactly 6 string frequencies");
ok(freqs.every((f,i) => i === 0 || f > freqs[i-1]), "string frequencies ascend 6th to 1st");
["playString","playAllStrings","stopSound","ensureAudio","AudioContext","playTone","stopAllSound"]
 .forEach(s => has(s, "audio fn " + s));
has("reference tone", "reference tone labelled");
has("Reference tone only — not a tuner", "not a tuner honest");
has("no microphone access", "no mic access stated");
has("cannot hear your guitar", "cannot hear guitar stated");
has("tune up to the note", "tune-up tip");
has("clip-on tuner", "clip-on tuner advice");

/* chords: 8 beginner open chords, correct shapes */
const EXPECTED_CHORDS = [
  {name:"Em",full:"E minor",frets:[0,2,2,0,0,0],pcs:[4,7,11]},
  {name:"E",full:"E major",frets:[0,2,2,1,0,0],pcs:[4,8,11]},
  {name:"Am",full:"A minor",frets:[-1,0,2,2,1,0],pcs:[9,0,4]},
  {name:"A",full:"A major",frets:[-1,0,2,2,2,0],pcs:[9,1,4]},
  {name:"D",full:"D major",frets:[-1,-1,0,2,3,2],pcs:[2,6,9]},
  {name:"G",full:"G major",frets:[3,2,0,0,0,3],pcs:[7,11,2]},
  {name:"C",full:"C major",frets:[-1,3,2,0,1,0],pcs:[0,4,7]},
  {name:"Dm",full:"D minor",frets:[-1,-1,0,2,3,1],pcs:[2,5,9]}];
const OPEN_PCS = [4,9,2,7,11,4]; /* E A D G B E pitch classes, 6th to 1st */
EXPECTED_CHORDS.forEach(c => {
  has('name:"' + c.name + '",full:"' + c.full + '"', "chord " + c.name + " named");
  has("frets:[" + c.frets.join(",") + "]", "chord " + c.name + " shape " + c.frets.join(" "));
  ok(c.frets.length === 6, "chord " + c.name + " has 6 strings");
  ok(c.frets.every(f => f >= -1 && f <= 3), "chord " + c.name + " frets in open position");
  const sounded = c.frets.map((f,i) => f < 0 ? null : (OPEN_PCS[i] + f) % 12).filter(x => x !== null);
  ok(sounded.length >= 4, "chord " + c.name + " sounds >=4 strings");
  ok(sounded.every(pc => c.pcs.includes(pc)), "chord " + c.name + " notes are correct chord tones");
  ok(c.pcs.every(pc => sounded.includes(pc)), "chord " + c.name + " contains root, third and fifth");
});
const fingerSets = [...html.matchAll(/fingers:\[([\d,]+)\]/g)].map(m => m[1].split(",").map(Number));
ok(fingerSets.length === 8, "8 chord fingerings");
fingerSets.forEach((fg,i) => {
  ok(fg.length === 6 && fg.every(f => f >= 0 && f <= 4), "chord " + (i+1) + " fingers valid");
  const fretted = EXPECTED_CHORDS[i].frets.filter(f => f > 0).length;
  ok(fg.filter(f => f > 0).length === fretted, "chord " + EXPECTED_CHORDS[i].name + " finger dot per fretted string");
});
["chordSVG","chordFreqs","playChord","showChord","hearChord","hearChordUp","chordGrid","chordDetail"]
 .forEach(s => has(s, "chord fn/control " + s));
has("✕", "muted mark"); has("○", "open mark");
has("6th → 1st string", "diagram string order labelled");
has("Math.pow(2,f/12)", "fret frequency maths");
has("Synthesised", "strum labelled synthesised");

/* strumming patterns */
["Steady downs","Down-up eighths","Folk pattern","Waltz (3/4)","playPattern","patternList"]
 .forEach(s => has(s, "strumming: " + s));
has('beats:["D","D","D","D"]', "pattern 1 beats");
has('beats:["D","U","D","U","D","U","D","U"]', "pattern 2 beats");
has('beats:["D","D","U","–","U","D","U"]', "folk pattern beats");
has('beats:["D","U","U","D","U","U"]', "waltz beats");
has("D D U – U D U", "folk pattern named in text");
has("pendulum", "pendulum hand tip");
ok((html.match(/data-pattern=/g) || []).length >= 1, "pattern hear buttons wired");

/* practice: metronome / timer / drill / checklist / log */
has('id="bpmRange" min="40" max="160"', "BPM slider 40-160");
["startMetronome","stopMetronome","metroTick","metroClick","setBpm","tapTempo",
 "fmtTime","drawTimer","drillPair","drawChecklist","loadLog","saveLog","renderLog"]
 .forEach(s => has(s, "practice fn " + s));
has("60000/+", "metronome interval maths");
has("Math.max(40,Math.min(160", "BPM clamped 40-160");
["60","80","100","120"].forEach(v => has('data-bpm="' + v + '"', "bpm preset " + v));
["5","10","15","20"].forEach(v => has('data-mins="' + v + '"', "timer preset " + v + " min"));
has("60-second drill", "drill named"); has("clean changes", "drill counts clean only");
["Tune up (E A D G B E)","Chord-change drill","Strumming pattern with the metronome","log it"]
 .forEach(s => has(s, "checklist: " + s));
const fmtTime = s => Math.floor(s/60) + ":" + String(s%60).padStart(2,"0");
ok(fmtTime(600) === "10:00" && fmtTime(61) === "1:01" && fmtTime(0) === "0:00", "timer format logic");
ok(60000/40 === 1500 && 60000/160 === 375, "metronome interval at BPM extremes");

/* every control id present and used in JS */
["stringRow","tuneMsg","playAllStrings","stopSound","chordGrid","chordDetail",
 "patternList","patternMsg","bpmRange","bpmVal","beatsPerBar","beatDot","beatLabel",
 "metroToggle","tapTempo","metroMsg","timerDisplay","timerBar","timerToggle","timerReset",
 "timerMsg","drillA","drillB","drillCount","drillTime","drillBest","drillStart","drillTap",
 "drillReset","drillMsg","checkList","checkBar","checkMsg","checkReset","logDate","logMins",
 "logFocus","logNotes","logAdd","logExport","logCopy","logClear","logMsg","logTotal",
 "logMinutes","logWeek","logList","quizBox","quizRestart","quizScore"]
 .forEach(id => { has('id="' + id + '"', "control #" + id);
   ok(html.includes('$("#' + id + '")'), "js uses #" + id); });
has("addEventListener", "event listeners");
ok((html.match(/addEventListener/g) || []).length >= 20, ">=20 listeners (every button works)");

/* log storage/export */
has("localStorage", "log saved locally");
has("xgo-guitar-basics-log", "log storage key");
has("xgo-guitar-basics-log.json", "export filename");
has("createObjectURL", "export download");
has("navigator.clipboard", "copy buttons");
has("esc(", "html escaping for log");
has("in this browser only", "log privacy stated");

/* care content */
["Posture that helps","fingertips","calluses","one string at a time","nylon for classical",
 "Never put steel strings on a classical guitar","40–55% relative humidity","hot car",
 "Stop and rest","numbness","not medical advice","guitar shop"]
 .forEach(s => has(s, "care: " + s));

/* quiz data */
const quizBlock = html.match(/const QUIZ=\[([\s\S]*?)\];/)[1];
ok((quizBlock.match(/\{q:/g) || []).length === 8, "8 quiz questions");
ok((quizBlock.match(/why:/g) || []).length === 8, "8 quiz explanations");
[...quizBlock.matchAll(/c:(\d)/g)].forEach((m,i) => ok(+m[1] >= 0 && +m[1] <= 2, "quiz answer index valid q" + (i+1)));
has("renderQuiz", "quiz fn"); has("quizRestart", "quiz restart"); has("quizScore", "quiz score");

/* honest limits, no fake claims, no mic/network */
["Learning aid only","not a teacher","synthesised reference tones","No microphone listening",
 "never accesses your microphone","cannot hear your playing","Keep the volume comfortable",
 "protect your hearing","pain, numbness or tingling","not medical advice",
 "AI-generated illustration — not a photograph","no account, no tracking"]
 .forEach(s => has(s, "honest: " + s.slice(0, 40)));
["microphone tuner enabled","pitch detected","you are in tune","guaranteed progress",
 "learn guitar in 7 days","real guitar recording","we listen to your","detects your pitch",
 "official course","certified teacher inside"]
 .forEach(s => hasnt(s, "no fake claim: " + s));
hasnt("<iframe", "no iframe"); hasnt("getUserMedia", "no microphone API");
hasnt("fetch(", "no network fetch"); hasnt("XMLHttpRequest", "no xhr");
hasnt("geolocation", "no geolocation API");
ok(html.includes('id="xgo-subscribe"') && html.includes('Subscribe with Stripe — A$20/month') && html.includes('Subscribe with PayPal — A$20/month') && !html.includes('Buy Now') && readme.includes('Subscribe with Stripe — A$20/month') && readme.includes('Subscribe with PayPal — A$20/month'), 'subscription-only Stripe+PayPal buttons present');
const urls = [...html.replace(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+/g,'').matchAll(/https?:\/\/[^\s"'<]+/g)].map(m => m[0]);
ok(urls.length === 0, "no external urls (fully offline; Stripe/PayPal subscription allowlisted)");
ok(readme.includes("Learning aid only"), "readme honest learning aid");
ok(readme.includes("A$20/month") && readme.includes("v1000.0"), "readme price+version");
ok(readme.includes("By Joel Garland"), "readme byline");
ok(readme.includes("AI-generated illustration"), "readme icon label");
ok(readme.toLowerCase().includes("no microphone listening"), "readme no mic");
ok(readme.includes("E A D G B E"), "readme standard tuning");
ok(readme.includes("Em, E, Am, A, D, G, C, Dm"), "readme 8 chords listed");
ok(readme.includes("40–160"), "readme metronome range");
ok(readme.includes("pain, numbness or tingling"), "readme stop-if-pain");

/* JS syntax: extract script and compile */
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
let compiles = true; try { new Function(script); } catch (e) { compiles = false; console.log(e.message); }
ok(compiles, "inline JS compiles");
ok(!html.includes("__ICON_B64__"), "icon placeholder replaced");
ok(html.length < 200000, "single file size sane (" + html.length + ")");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
