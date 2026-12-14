import "server-only";

/**
 * A small script put at the top of every Lottie course file when the app
 * serves it. Its jobs:
 *
 * 1. Gives each learner their own saved progress. Lottie courses save progress
 *    in the browser, so on a shared tablet the next person would see the last
 *    person's progress. The script files each learner's saves under their own
 *    name (and the course version).
 * 2. Tells the app when the learner passes the final check. The course marks
 *    itself passed in its saved progress; when that flips from "not passed" to
 *    "passed", the script sends "stratlearn:complete" with the score to the
 *    player around it, which records the completion, certificate and badge.
 *    If a pass was saved but never reached the app (signal lost), it is sent
 *    again the next time the course opens.
 * 3. Tells the app about each failed final check. Every Lottie course shows a
 *    "Try again" button (id="again") under "You got X of Y" when the final
 *    check is not passed; the script spots it and sends "stratlearn:try" with
 *    that score, so managers can see how many tries a course took.
 * 4. Hands the end of the course to the app. The course's own pearl and
 *    certificate page (renderBadge) is replaced: its "Get my pearl and
 *    certificate" button sends "stratlearn:finished", and the player shows the
 *    app's finish screen (back to My courses, certificate, share).
 * 5. Hands "Ask a trainer" to the app. Some courses have their own
 *    "Ask a trainer" button (id="askT"); when the course needs a trainer, a tap
 *    sends "stratlearn:ask" and the app opens its own question box, which
 *    reaches the team's real trainer.
 * 6. Adds the course's fine print (src/lib/disclaimers.ts) under the Start
 *    button on the course's start screen, in the language the course is
 *    showing. Courses without fine print get nothing.
 * 7. Reports script errors in the course file to error alerts (at most two per
 *    visit), so a broken course is noticed before a client reports it.
 * 8. Sends the course's XP to the app. Lottie courses keep a running XP
 *    number in their saved progress and add to it after each finished lesson;
 *    when it goes up, the script sends "stratlearn:xp" with the new number and
 *    the learner's calendar day. It sends it once more when the course opens,
 *    in case a send was lost. The app saves only what's new (see xp.ts).
 * 9. Lets the learner pick up on another device. Every save the course makes is
 *    also sent to the app (/api/progress, a few seconds after the last change),
 *    and when the course opens, the app's copy is put back in this browser if
 *    it is newer than the one already here (or this browser has none). So a
 *    practice test started on a phone can be finished on a laptop.
 */
export function courseHook(opts: {
  learnerId: string;
  slug: string;
  courseVersion: number;
  completed: boolean;
  /**
   * Retraining round. When a course comes back for retraining (or a manager
   * asks for a retake), saves go under a fresh name, so last time's "passed"
   * can't count as this time's finish. Empty for a first attempt and for
   * reviewing a finished course.
   */
  round?: string;
  /** This course has Ask a trainer (src/lib/trainer.ts). */
  ask?: boolean;
  /** Fine print for the start screen, in both languages (src/lib/disclaimers.ts). */
  fine?: { en: string; es: string } | null;
  /** This learner's saves from the app (see savesFor), to put back in this browser. */
  saved?: SavedItem[];
}) {
  const prefix = hookPrefix(opts);
  const saved = JSON.stringify(opts.saved ?? []).replace(/</g, "\\u003c");
  const js = `(function(){
var P=${JSON.stringify(prefix)},DONE=${opts.completed ? "true" : "false"},sent=false,SAVED=${saved},SLUG=${JSON.stringify(opts.slug)};
var proto=Storage.prototype,g=proto.getItem,s=proto.setItem,r=proto.removeItem,ls=null;
try{ls=window.localStorage}catch(e){}
var errSent=0;window.addEventListener("error",function(ev){
  if(errSent>=2||!ev||!ev.message||/^Script error/.test(ev.message))return;errSent++;
  try{fetch("/api/client-error",{method:"POST",headers:{"content-type":"application/json"},keepalive:true,
    body:JSON.stringify({source:"course",slug:${JSON.stringify(opts.slug)},message:String(ev.message).slice(0,500),line:ev.lineno,path:location.pathname})})}catch(e){}});
if(!ls)return;
function mine(st){return st===ls}
var AT="@at:";
try{SAVED.forEach(function(x){var here=g.call(ls,P+x.k),hereAt=+g.call(ls,P+AT+x.k)||0;
  if(here==null||x.at>hereAt){s.call(ls,P+x.k,x.v);s.call(ls,P+AT+x.k,String(x.at))}})}catch(e){}
var upQ={},upT=null;
function upload(keep){upT=null;var ks=Object.keys(upQ);if(!ks.length)return;var q=upQ;upQ={};
  ks.forEach(function(k){var body=JSON.stringify({slug:SLUG,save:{key:P+k,value:q[k].v,at:q[k].at}});
    try{fetch("/api/progress",{method:"POST",headers:{"content-type":"application/json"},keepalive:keep&&body.length<60000,body:body})}catch(e){}})}
function queue(k,v){if(k.indexOf(AT)===0||typeof v!=="string"||v.length>200000)return;var at=Date.now();
  s.call(ls,P+AT+k,String(at));upQ[k]={v:v,at:at};if(upT)clearTimeout(upT);upT=setTimeout(upload,4000)}
window.addEventListener("pagehide",function(){upload(true)});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")upload(true)});
function report(st){if(sent||DONE)return;sent=true;var f=st&&st.final||{};
  var score=f.qs?Math.round(f.first/f.qs*100):undefined;
  try{window.parent.postMessage({type:"stratlearn:complete",score:score,lang:window.LOTTIE_LANG||"en"},location.origin)}catch(e){}}
function parse(v){try{var o=JSON.parse(v);return o&&typeof o==="object"?o:null}catch(e){return null}}
proto.getItem=function(k){return g.call(this,mine(this)?P+k:k)};
proto.removeItem=function(k){return r.call(this,mine(this)?P+k:k)};
function today(){var d=new Date(),z=function(n){return("0"+n).slice(-2)};return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}
function xpOf(o){return o&&typeof o.xp==="number"&&o.done&&typeof o.done==="object"?o.xp:null}
function sendXp(x){try{window.parent.postMessage({type:"stratlearn:xp",xp:x,day:today()},location.origin)}catch(e){}}
proto.setItem=function(k,v){
  if(mine(this)){var n=parse(v);if(n){var o=parse(g.call(this,P+k)),nx=xpOf(n),ox=xpOf(o);
    if(nx!=null&&(ox==null||nx>ox))sendXp(nx);
    if(!sent&&n.passed===true&&!(o&&o.passed===true))report(n)}}
  var out=s.call(this,mine(this)?P+k:k,v);if(mine(this))queue(String(k),String(v));return out};
if(!DONE&&window.MutationObserver){var seen=[];new MutationObserver(function(){
  var b=document.getElementById("again");if(!b||seen.indexOf(b)>=0)return;seen.push(b);
  var w=b.closest(".band"),q=w&&w.querySelector(".sub"),t=q?q.textContent||"":"",m=t.match(/(\\d+)\\D+?(\\d+)/),sc;
  if(m&&+m[2]>0)sc=Math.round(+m[1]/+m[2]*100);
  try{window.parent.postMessage({type:"stratlearn:try",score:sc,lang:window.LOTTIE_LANG||"en"},location.origin)}catch(e){}
}).observe(document.documentElement,{childList:true,subtree:true})}
if(${opts.ask ? "true" : "false"})document.addEventListener("click",function(e){var t=e.target;
  if(!t||!t.closest||!t.closest("#askT"))return;e.preventDefault();e.stopPropagation();
  try{window.parent.postMessage({type:"stratlearn:ask"},location.origin)}catch(x){}},true);
${finePrintJs(opts.fine)}
function finished(){try{window.parent.postMessage({type:"stratlearn:finished"},location.origin)}catch(e){}}
function takeEnd(){if(typeof window.renderBadge==="function"&&window.renderBadge!==finished){try{window.renderBadge=finished}catch(e){}}}
document.addEventListener("DOMContentLoaded",takeEnd);window.addEventListener("load",takeEnd);
try{for(var j=0;j<ls.length;j++){var kk=ls.key(j);if(kk&&kk.indexOf(P)===0){var xo=xpOf(parse(g.call(ls,kk)));
  if(xo){var xs=xo;setTimeout(function(){sendXp(xs)},2000);break}}}}catch(e){}
if(!DONE){try{for(var i=0;i<ls.length;i++){var k=ls.key(i);if(k&&k.indexOf(P)===0){var o=parse(g.call(ls,k));
  if(o&&o.passed===true){var st=o;setTimeout(function(){report(st)},1500);break}}}}catch(e){}}
})();`;
  return `<script id="stratlearn-hook">${js}</script>\n`;
}

/** One saved value of a course, as the hook puts it back: key without the learner's prefix. */
export type SavedItem = { k: string; v: string; at: number };

/** Where a learner's saves for one course (and version and round) live in the browser. */
export function hookPrefix(opts: { learnerId: string; slug: string; courseVersion: number; round?: string }) {
  return `sl:${opts.learnerId}:${opts.slug}:v${opts.courseVersion}:${opts.round ? `r${opts.round}:` : ""}`;
}

/** The app's copy of course saves (course_progress.state.saves), keyed by the full browser key. */
export type CloudSaves = Record<string, { v: string; at: number }>;

/** The saves that belong to this prefix, ready for courseHook({ saved }). */
export function savesFor(saves: CloudSaves | null | undefined, prefix: string): SavedItem[] {
  if (!saves || typeof saves !== "object") return [];
  return Object.entries(saves)
    .filter(([key, x]) => key.startsWith(prefix) && x && typeof x.v === "string" && typeof x.at === "number")
    .map(([key, x]) => ({ k: key.slice(prefix.length), v: x.v, at: x.at }));
}

/**
 * Fine print (src/lib/disclaimers.ts) under the Start button on a Lottie
 * course's start screen, in the language the course is showing. Shared by the
 * platform hook and the SCORM hook (scorm-hook.ts).
 */
export function finePrintJs(fine: { en: string; es: string } | null | undefined) {
  return `var FINE=${fine ? JSON.stringify(fine).replace(/</g, "\\u003c") : "null"};
if(FINE&&window.MutationObserver){var fineCss=false;function fine(){
  var w=document.querySelector("#app .th-welcome");if(!w||w.querySelector(".sl-fine"))return;
  if(!fineCss){fineCss=true;var st=document.createElement("style");st.textContent=".sl-fine{margin:14px auto 0;max-width:40ch;padding:10px 14px;border-radius:14px;border:1.5px dashed var(--line,#D6E6E6);background:rgba(255,255,255,.82);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:var(--muted,#557079);font:600 12.5px/1.5 Nunito,system-ui,sans-serif;text-align:left}.sl-fine b{display:block;font-weight:800;font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:2px}";document.head.appendChild(st)}
  var es=String(window.LOTTIE_LANG||document.documentElement.lang||"en").slice(0,2)==="es";
  var d=document.createElement("p");d.className="sl-fine";d.setAttribute("role","note");
  var b=document.createElement("b");b.textContent=es?"Letra pequeña":"Fine print";d.appendChild(b);
  d.appendChild(document.createTextNode(es?FINE.es:FINE.en));w.appendChild(d)}
  new MutationObserver(fine).observe(document.documentElement,{childList:true,subtree:true})}`;
}
