var PROBE_NAME = "tiny";
function probeReply(extra) {
  var names = ["$request","$done","$argument","$persistentStore","$prefs","$httpClient","$task","$notification","$environment","$rocket","$loon","$script","Egern","fetch","crypto","TextDecoder","setTimeout","Promise"];
  var globals = {};
  for (var i = 0; i < names.length; i++) globals[names[i]] = typeof globalThis[names[i]];
  var info = { probe: PROBE_NAME, globals: globals, argumentType: typeof globalThis.$argument, url: (globalThis.$request || {}).url };
  for (var k in extra) info[k] = extra[k];
  $done({ response: { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: JSON.stringify(info, null, 2) } });
}
probeReply({});
