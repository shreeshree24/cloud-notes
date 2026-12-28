// API Gateway (simulated)
import http from "node:http";
import { readFile, writeFile, appendFile } from "node:fs/promises";
import { handler } from "./lambda.mjs";

const db = {
  load: async () => JSON.parse(await readFile("data.json", "utf8").catch(() => "[]")),
  save: (notes) => writeFile("data.json", JSON.stringify(notes, null, 2)),
};
const log = (line) => { console.log(line); appendFile("cloudwatch.log", line + "\n"); };
const files = { "/": ["index.html", "text/html"], "/lambda.mjs": ["lambda.mjs", "text/javascript"] };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:3000");
  if (files[url.pathname]) {
    const [name, type] = files[url.pathname];
    res.writeHead(200, { "Content-Type": type });
    return res.end(await readFile(name));
  }
  if (url.pathname !== "/notes") return res.writeHead(404).end("Not found");
  let body = "";
  for await (const chunk of req) body += chunk;
  const event = { httpMethod: req.method, body, queryStringParameters: Object.fromEntries(url.searchParams) };
  const r = await handler(event, db, log);
  res.writeHead(r.statusCode, { "Content-Type": "application/json" });
  res.end(r.body);
}).listen(3000, () => console.log("Open http://localhost:3000"));
