export function initNdjsonStream(res) {
  res.status(200);
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();
}

export function writeNdjson(res, obj) {
  res.write(JSON.stringify(obj) + "\n");
}

export function writeStatus(res, message) {
  writeNdjson(res, { type: "status", message });
}

export function writeResult(res, data) {
  writeNdjson(res, { type: "result", data });
}

export function writeDone(res, summary) {
  writeNdjson(res, { type: "done", summary });
}
