import "server-only";
import { finePrintJs } from "@/lib/course-hook";

/**
 * The script put at the top of a Lottie course when it plays inside a
 * client's own system (SCORM export, see scorm.ts). The platform version is
 * course-hook.ts; this one has no app around it, so it:
 *
 * 1. Saves the worker's place on our server. Lottie courses save progress in
 *    the browser, which inside another company's system can be wiped or
 *    differ by device. Every save is also sent to /api/scorm/save, and the
 *    saved place is put back when the course opens.
 * 2. Reports the finish. When the course marks itself passed, it tells our
 *    server and sends "stratlearn:scorm" with the score to the SCORM zip
 *    around it, which passes it on to the client's system. A finished course
 *    sends it again each time it opens, in case it was lost.
 * 3. Replaces the course's own pearl and certificate page with a simple
 *    "All done, you can close this" screen (badges and certificates live in
 *    the full STRATLEARN platform; the client's system keeps the record here).
 * 4. Hides "Ask a trainer" (that needs the full platform) and shows the
 *    course's fine print.
 * 5. Reports script errors in the course to error alerts.
 */
export function scormHook(opts: {
  pass: string;
  learnerId: string;
  slug: string;
  courseVersion: number;
  completed: boolean;
  score: number | null;
  /** Saved place from scorm_progress.state: { v: course version, items: { key: value } }. */
  saved: unknown;
  fine?: { en: string; es: string } | null;
}) {
  const st = opts.saved as { v?: number; items?: Record<string, string> } | null;
  const items = st && st.v === opts.courseVersion && st.items && typeof st.items === "object" ? st.items : {};
  const prefix = `sls:${opts.learnerId}:${opts.slug}:v${opts.courseVersion}:`;
  const data = JSON.stringify({ pass: opts.pass, v: opts.courseVersion, items, done: opts.completed, score: opts.score }).replace(/</g, "\\u003c");
  const js = `(function(){
var D=${data},P=${JSON.stringify(prefix)},sent=D.done;
function tell(m){try{window.parent.postMessage(m,"*")}catch(e){}}
var errSent=0;window.addEventListener("error",function(ev){
  if(errSent>=2||!ev||!ev.message||/^Script error/.test(ev.message))return;errSent++;
  try{fetch("/api/client-error",{method:"POST",headers:{"content-type":"application/json"},keepalive:true,
    body:JSON.stringify({source:"course",slug:${JSON.stringify(opts.slug)},message:"[SCORM] "+String(ev.message).slice(0,490),line:ev.lineno,path:"/scorm"})})}catch(e){}});
var cs=document.createElement("style");cs.textContent="#askT{display:none!important}";(document.head||document.documentElement).appendChild(cs);
var proto=Storage.prototype,g=proto.getItem,s=proto.setItem,r=proto.removeItem,ls=null;
try{ls=window.localStorage}catch(e){}
function mine(x){return ls?x===ls:false}
if(ls)for(var k0 in D.items){try{s.call(ls,P+k0,D.items[k0])}catch(e){}}
var pending={},timer=null;
function body(extra){var b={pass:D.pass,v:D.v,items:pending};for(var x in extra)b[x]=extra[x];pending={};return JSON.stringify(b)}
function flush(beacon,extra){if(timer){clearTimeout(timer);timer=null}
  var empty=true;for(var x in pending){empty=false;break}if(empty&&!extra)return;
  var b=body(extra||{});
  if(beacon&&navigator.sendBeacon){navigator.sendBeacon("/api/scorm/save",new Blob([b],{type:"application/json"}));return}
  try{fetch("/api/scorm/save",{method:"POST",headers:{"content-type":"application/json"},body:b,keepalive:true})}catch(e){}}
function queue(k,v){pending[k]=v;if(!timer)timer=setTimeout(function(){flush(false)},1500)}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")flush(true)});
window.addEventListener("pagehide",function(){flush(true)});
function parse(v){try{var o=JSON.parse(v);return o&&typeof o==="object"?o:null}catch(e){return null}}
function report(n){if(sent)return;sent=true;var f=n&&n.final||{};
  var score=f.qs?Math.round(f.first/f.qs*100):undefined;var lang=String(window.LOTTIE_LANG||"en").slice(0,2);
  flush(false,{complete:{score:score,lang:lang}});
  tell({type:"stratlearn:scorm",status:"passed",score:score})}
if(ls){
proto.getItem=function(k){return g.call(this,mine(this)?P+k:k)};
proto.removeItem=function(k){if(mine(this))queue(k,null);return r.call(this,mine(this)?P+k:k)};
proto.setItem=function(k,v){if(mine(this)){v=String(v);var n=parse(v);
  if(n&&!sent&&n.passed===true){var o=parse(g.call(this,P+k));if(!(o&&o.passed===true))setTimeout(function(){report(n)},0)}
  queue(k,v)}
  return s.call(this,mine(this)?P+k:k,v)};
}
if(D.done)setTimeout(function(){tell({type:"stratlearn:scorm",status:"passed",score:D.score==null?undefined:D.score})},800);
else tell({type:"stratlearn:scorm",status:"incomplete"});
${finePrintJs(opts.fine)}
function finished(){flush(false);tell({type:"stratlearn:scorm",event:"finished"});
  var es=String(window.LOTTIE_LANG||document.documentElement.lang||"en").slice(0,2)==="es";
  var w=document.createElement("div");w.setAttribute("role","dialog");w.setAttribute("aria-label",es?"Curso completado":"Course complete");
  w.style.cssText="position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:20px;background:rgba(246,241,250,.96);font:600 18px/1.5 Nunito,system-ui,sans-serif;color:#2c4650;text-align:center";
  w.innerHTML='<div style="max-width:30rem;background:#fff;border-radius:24px;padding:32px 24px;box-shadow:0 12px 40px rgba(64,2,101,.12)"><div style="font-size:44px">\\u2726</div>'+
    '<h1 style="font-size:28px;margin:8px 0 6px;color:#400265">'+(es?"\\u00a1Listo!":"All done!")+'</h1><p style="margin:0">'+
    (es?"Terminaste este curso y qued\\u00f3 guardado en el sistema de capacitaci\\u00f3n de tu empresa. Ya puedes cerrar esta ventana.":"You finished this course, and it\\u2019s saved in your company\\u2019s training system. You can close this window now.")+'</p></div>';
  document.body.appendChild(w)}
function takeEnd(){if(typeof window.renderBadge==="function"&&window.renderBadge!==finished){try{window.renderBadge=finished}catch(e){}}}
document.addEventListener("DOMContentLoaded",takeEnd);window.addEventListener("load",takeEnd);
if(!D.done&&ls){try{for(var i=0;i<ls.length;i++){var k=ls.key(i);if(k&&k.indexOf(P)===0){var o=parse(g.call(ls,k));
  if(o&&o.passed===true){var po=o;setTimeout(function(){report(po)},1500);break}}}}catch(e){}}
})();`;
  return `<script id="stratlearn-scorm-hook">${js}</script>\n`;
}
