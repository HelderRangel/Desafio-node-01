export async function json(req, res) {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.includes("application/json")) return;

  let body = "";
  for await (const chunk of req) body += chunk;

  try {
    req.body = body ? JSON.parse(body) : {};
  } catch {
    res
      .writeHead(400, { "Content-Type": "application/json" })
      .end(JSON.stringify({ error: "JSON inválido" }));
  }
}
