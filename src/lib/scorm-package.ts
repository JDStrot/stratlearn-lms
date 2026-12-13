import "server-only";

/**
 * Builds the tiny SCORM 1.2 zips a SCORM client uploads to their own system.
 * A zip holds only two small files and no course content:
 * - imsmanifest.xml: tells their system it is a SCORM 1.2 course.
 * - index.html: finds their system's SCORM API, reads the worker's ID and
 *   name, opens the real course from STRATLEARN in a full-page frame (via
 *   /scorm/launch), and passes the finish and score back to their system.
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function manifestXml(slug: string, title: string) {
  const t = esc(title);
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="stratlearn-${slug}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="stratlearn">
    <organization identifier="stratlearn">
      <title>${t}</title>
      <item identifier="item-${slug}" identifierref="res-${slug}" isvisible="true">
        <title>${t}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res-${slug}" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
    </resource>
  </resources>
</manifest>
`;
}

export function launcherHtml(opts: { base: string; key: string; slug: string; title: string }) {
  const t = esc(opts.title);
  const cfg = JSON.stringify({ base: opts.base, key: opts.key, course: opts.slug }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t}</title>
<!-- STRATLEARN course launcher. This file holds no course content: it opens
     the course from STRATLEARN for workers on your company's plan. -->
<style>html,body{margin:0;height:100%;overflow:hidden;background:#f6f1fa}iframe{display:block;border:0;width:100%;height:100%}</style>
</head>
<body>
<iframe name="stratlearn-course" title="${t}" allow="fullscreen; autoplay"></iframe>
<form id="sl" method="post" target="stratlearn-course" style="display:none">
<input type="hidden" name="key"><input type="hidden" name="course"><input type="hidden" name="sid"><input type="hidden" name="name"><input type="hidden" name="lang">
</form>
<script>
(function(){
var C=${cfg},api=null,done=false,ended=false,t0=Date.now();
function find(w){for(var n=0;w&&n<12;n++){try{if(w.API)return w.API}catch(e){return null}if(!w.parent||w.parent===w)break;w=w.parent}return null}
api=find(window);if(!api&&window.opener)api=find(window.opener);
function get(k){try{return api?String(api.LMSGetValue(k)||""):""}catch(e){return""}}
function set(k,v){try{if(api)api.LMSSetValue(k,String(v))}catch(e){}}
function commit(){try{if(api)api.LMSCommit("")}catch(e){}}
if(api){try{api.LMSInitialize("")}catch(e){}}
var status=get("cmi.core.lesson_status");done=status==="passed"||status==="completed";
if(api&&(!status||status==="not attempted")){set("cmi.core.lesson_status","incomplete");commit()}
window.addEventListener("message",function(e){
  if(e.origin!==C.base)return;var m=e.data||{};if(m.type!=="stratlearn:scorm")return;
  if(m.status==="passed"&&!done){done=true;
    if(typeof m.score==="number"){set("cmi.core.score.min",0);set("cmi.core.score.max",100);set("cmi.core.score.raw",m.score);set("cmi.core.lesson_status","passed")}
    else set("cmi.core.lesson_status","completed");
    commit()}
  if(m.event==="finished")commit()});
function pad(n){return(n<10?"0":"")+n}
function end(){if(ended||!api)return;ended=true;var s=Math.round((Date.now()-t0)/1000);
  set("cmi.core.session_time",pad(Math.floor(s/3600))+":"+pad(Math.floor(s/60)%60)+":"+pad(s%60));
  set("cmi.core.exit",done?"":"suspend");commit();try{api.LMSFinish("")}catch(e){}}
window.addEventListener("pagehide",end);window.addEventListener("beforeunload",end);
var f=document.getElementById("sl"),pl=get("cmi.student_preference.language")||navigator.language||"";
f.action=C.base+"/scorm/launch";f.key.value=C.key;f.course.value=C.course;
f.sid.value=get("cmi.core.student_id");f.name.value=get("cmi.core.student_name");f.lang.value=/^es/i.test(pl)?"es":"en";
f.submit();
})();
</script>
</body>
</html>
`;
}

/** One course's SCORM zip. */
export function courseZip(opts: { base: string; key: string; slug: string; title: string }) {
  return zip([
    { name: "imsmanifest.xml", data: Buffer.from(manifestXml(opts.slug, opts.title)) },
    { name: "index.html", data: Buffer.from(launcherHtml(opts)) },
  ]);
}

export const zipName = (slug: string) => `stratlearn-${slug}-scorm12.zip`;

// ---- Minimal zip writer (no compression; the files are tiny) ----

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(b: Buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function zip(files: { name: string; data: Buffer }[]): Buffer {
  const d = new Date();
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, "utf8");
    const crc = crc32(f.data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6); // UTF-8 names
    lh.writeUInt16LE(0, 8); // stored
    lh.writeUInt16LE(time, 10);
    lh.writeUInt16LE(date, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(f.data.length, 18);
    lh.writeUInt32LE(f.data.length, 22);
    lh.writeUInt16LE(name.length, 26);
    lh.writeUInt16LE(0, 28);
    locals.push(lh, name, f.data);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(0, 10);
    ch.writeUInt16LE(time, 12);
    ch.writeUInt16LE(date, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(f.data.length, 20);
    ch.writeUInt32LE(f.data.length, 24);
    ch.writeUInt16LE(name.length, 28);
    ch.writeUInt32LE(offset, 42);
    centrals.push(ch, name);
    offset += 30 + name.length + f.data.length;
  }
  const central = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, central, end]);
}
