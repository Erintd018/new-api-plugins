export const meta = {
  apiVersion: 1,
  key: "querit",
  name: "Querit",
  version: "1.0.0",
  author: { name: "Erin Xie", url: "https://github.com/Erintd018" },
  website: "https://querit.ai",
  icon: "text:Q",
  description: {
    en: "Steerable web search and batch page extraction for AI agents",
    zh: "面向 AI Agent 的可控网页搜索与批量正文提取"
  },
  baseUrl: "https://api.querit.ai",
  auth: "api_key",
  models: ["querit-search", "querit-contents"],
  fetchMode: "per_task",
  routes: [
    {method:"POST", path:"/querit/v1/search", type:"submit", action:"search",
      decode:"search", render:"reply", retainResult:false},
    {method:"POST", path:"/querit/v1/contents", type:"submit", action:"contents",
      decode:"contents", render:"reply", retainResult:false}
  ],
  usageSchema: {
    units: {type:"number", unit:"count", description:{
      en:"Unit price per search or successfully fetched page",
      zh:"每次搜索或每个成功获取页面的单价"
    }}
  }
};

function object(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function operation(ctx) {
  const name = ctx.upstreamModel || ctx.model;
  if (name === "querit-search") return "search";
  if (name === "querit-contents") return "contents";
  throw new Error("Unknown Querit model");
}

function validInt(value, max) {
  return Number.isInteger(value) && value >= 1 && value <= max;
}

function validate(op, data) {
  if (!object(data)) throw new Error("Expected a JSON object");
  if (op === "search") {
    if (typeof data.query !== "string" || !data.query.trim()) throw new Error("Enter a search query");
    if (data.count !== undefined && !validInt(data.count, 20)) throw new Error("Use count 1–20");
    if (data.chunksPerDoc !== undefined && !validInt(data.chunksPerDoc, 3)) throw new Error("Use chunksPerDoc 1–3");
  } else {
    if (!Array.isArray(data.urls) || !validInt(data.urls.length, 10)) throw new Error("Supply 1–10 URLs");
    for (const url of data.urls) {
      if (typeof url !== "string" || !/^https?:\/\/[^\s/?#@]+(?:[/?#]\S*)?$/i.test(url)) {
        throw new Error("Supply absolute HTTP or HTTPS URLs without credentials");
      }
    }
    if (data.format !== undefined && !["markdown","text","html"].includes(data.format)) throw new Error("Invalid format");
    if (data.crawlTimeout !== undefined && !validInt(data.crawlTimeout, 60)) throw new Error("Use crawlTimeout 1–60");
  }
}

function decode(ctx, op) {
  if (!ctx.body || ctx.body.kind !== "json") throw new Error("Send JSON");
  const input = ctx.body.value;
  validate(op, input);
  const model = "querit-" + op;
  if (input.model !== undefined && input.model !== model) throw new Error("Model does not match endpoint");
  const fields = op === "search"
    ? ["query","count","chunksPerDoc","highlights","needContent","contentMaxChars","needMarkdown","filters","rank","sort"]
    : ["urls","format","crawlTimeout","extrasMeta","contentMaxChars","highlights"];
  const payload = {};
  for (const key of Object.keys(input)) {
    if (key === "model") continue;
    if (!fields.includes(key)) throw new Error("Unsupported Querit request field");
    payload[key] = input[key];
  }
  return {kind:"submit", action:op, model, requestBody:payload};
}

export const native = {
  search(ctx) { return decode(ctx, "search"); },
  contents(ctx) { return decode(ctx, "contents"); },
  reply(ctx, task) {
    if (!task || !object(task.data)) throw new Error("Missing Querit response");
    // Wholesale account cost is distinct from the gateway's retail price.
    const {cost, ...data} = task.data;
    return {__status:200, __body:data};
  }
};

export function buildSubmitRequest(ctx) {
  const op = operation(ctx);
  validate(op, ctx.requestBody);
  const key = (ctx.authHeader || "").trim().replace(/^Bearer(?:\s+|$)/i, "").trim();
  if (!/^https:\/\/api\.querit\.ai\/?$/.test(ctx.baseUrl) || !key || /\s/.test(key)) {
    throw new Error("Configure the Querit HTTPS base URL and channel key");
  }
  return {
    method:"POST", url:"https://api.querit.ai/v1/" + op,
    headers:{"Content-Type":"application/json", Authorization:"Bearer " + key},
    body:ctx.requestBody
  };
}

function units(op, data) {
  if (op === "search") {
    if (!object(data.results) || !Array.isArray(data.results.result)) throw new Error("Invalid search results");
    return 1;
  }
  if (!Array.isArray(data.results) || !Array.isArray(data.statuses) || !validInt(data.statuses.length, 10)) {
    throw new Error("Missing page results or statuses");
  }
  let count = 0;
  for (const page of data.statuses) {
    if (!object(page) || !["success","failed"].includes(page.status)) throw new Error("Invalid page status");
    if (page.status === "success") count++;
  }
  return count;
}

export function parseSubmitResponse(ctx, response) {
  if (response.statusCode !== 200) throw new Error("Querit HTTP " + response.statusCode);
  const data = response.body;
  if (!object(data) || (data.error_code !== undefined && data.error_code !== 200)) {
    throw new Error("Querit did not return a successful response");
  }
  const op = operation(ctx);
  units(op, data);
  if (op === "contents" && ctx.requestBody && data.statuses.length !== ctx.requestBody.urls.length) {
    throw new Error("Incomplete page statuses");
  }
  if (!ctx.publicTaskId) throw new Error("Missing gateway task ID");
  return {taskId:ctx.publicTaskId, taskData:data, immediate:{status:"SUCCESS", progress:"100%"}};
}

export function extractUsage(ctx) {
  const op = operation(ctx);
  validate(op, ctx.requestBody);
  return {units:op === "search" ? 1 : ctx.requestBody.urls.length};
}

export function extractUsageOnComplete(ctx, result, data) {
  return {units:units(operation(ctx), data)};
}

export function buildQueryRequest() {
  throw new Error("Querit returns results in the original request");
}

export function parseTaskResult() {
  return {status:"UNKNOWN", reason:"Synchronous requests only"};
}
