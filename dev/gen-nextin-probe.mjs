import { readFileSync, writeFileSync } from "node:fs";
const root = process.argv[2];
const BASE = "https://raw.githubusercontent.com/Kiki2049/siri-llm/nextin-compat/probe";
const head = name => `var PROBE_NAME = ${JSON.stringify(name)};
function probeReply(extra) {
  var names = ["$request","$done","$argument","$persistentStore","$prefs","$httpClient","$task","$notification","$environment","$rocket","$loon","$script","Egern","fetch","crypto","TextDecoder","setTimeout","Promise"];
  var globals = {};
  for (var i = 0; i < names.length; i++) globals[names[i]] = typeof globalThis[names[i]];
  var info = { probe: PROBE_NAME, globals: globals, argumentType: typeof globalThis.$argument, url: (globalThis.$request || {}).url };
  for (var k in extra) info[k] = extra[k];
  $done({ response: { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: JSON.stringify(info, null, 2) } });
}
`;
const pad = (text, kb) => text + "\n/*" + "x".repeat(Math.max(0, kb * 1024 - text.length - 6)) + "*/\n";
const files = {};
files["tiny.js"] = head("tiny") + "probeReply({});\n";
for (const kb of [64, 128, 192]) files[`pad${kb}.js`] = pad(head(`pad${kb}`) + "probeReply({});\n", kb);
const bundle = readFileSync(`${root}/dist/SiriLLM.web.nextin.js`, "utf8");
files["wrap.js"] = head("wrap") + `var probeDone = globalThis.$done;
var probeCalled = false;
globalThis.$done = function (o) { probeCalled = true; probeDone(o); };
try {
  var probeReq = {}; for (var rk in globalThis.$request) probeReq[rk] = globalThis.$request[rk];
  probeReq.url = "https://oauth2-open.qianwen.com/siri-llm/";
  globalThis.$request = probeReq;
  new Function(${JSON.stringify(bundle)})();
  setTimeout(function () { if (!probeCalled) { globalThis.$done = probeDone; probeReply({ error: "bundle ran but never called $done within 5s" }); } }, 5000);
} catch (e) {
  globalThis.$done = probeDone;
  probeReply({ error: String(e && e.stack || e), name: e && e.name, message: e && e.message });
}
`;
for (const [name, text] of Object.entries(files)) writeFileSync(`${root}/probe/${name}`, text);
const rule = (name, path) => `SiriLLM.probe.${name} = type=http-request,pattern=^https:\\/\\/oauth2-open\\.qianwen\\.com\\/siri-llm\\/probe\\/${path}(?:\\?.*)?$,script-path=${BASE}/${name}.js,timeout=30`;
const module = ["#!name=Siri 大模型 · Nextin 探测", "#!desc=只用来排查 Nextin 能跑多大的脚本、面板脚本为什么不运行。测完删掉。", "#!category=AI", "", "[Script]",
  rule("tiny", "tiny"), rule("pad64", "pad64"), rule("pad128", "pad128"), rule("pad192", "pad192"), rule("wrap", "wrap"), "", "[MITM]", "hostname = oauth2-open.qianwen.com", ""].join("\n");
writeFileSync(`${root}/probe/Siri.LLM.nextin-probe.sgmodule`, module);
for (const name of Object.keys(files)) console.log(name, readFileSync(`${root}/probe/${name}`).length);
