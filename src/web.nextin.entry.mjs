import { complete } from "./log.mjs";
import { run } from "./web.mjs";

/**
 * Nextin 专用的设置面板脚本：和 SiriLLM.web.js 相同，只是一律打开状态码兼容（Nextin 只认脚本返回的 200 响应，也不把 argument 传给脚本）。
 * 另有一个诊断地址 /siri-llm/?diag=1：返回脚本环境里有哪些全局对象、argument 是什么类型、有哪些参数名（不含参数值），用来排查 Nextin 的兼容问题。
 */
const url = globalThis.$request?.url ?? "";
if (/\/siri-llm\/\?(?:[^#]*&)?diag=1(?:&|#|$)/.test(url)) {
	const names = ["$request", "$done", "$argument", "$persistentStore", "$prefs", "$httpClient", "$task", "$notification", "$notify", "$environment", "$rocket", "$loon", "$script", "Egern", "fetch", "crypto", "TextDecoder", "TextEncoder", "setTimeout"];
	const argument = globalThis.$argument;
	const info = {
		ok: true,
		globals: Object.fromEntries(names.map(name => [name, typeof globalThis[name]])),
		argumentType: argument === null ? "null" : typeof argument,
		argumentKeys: argument && typeof argument === "object" ? Object.keys(argument) : [],
		argumentLength: typeof argument === "string" ? argument.length : undefined,
		environment: globalThis.$environment && typeof globalThis.$environment === "object" ? Object.keys(globalThis.$environment) : [],
		request: { method: globalThis.$request?.method, headerNames: Object.keys(globalThis.$request?.headers ?? {}) },
	};
	complete({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, body: JSON.stringify(info, null, 2) } });
} else {
	run({ statusCompat: true });
}
