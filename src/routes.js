import { randomUUID } from "crypto";
import { database } from "./utils/database.js";
import { buildRoutePath } from "./utils/build-route-path.js";
import { extractQueryParams } from "./utils/extract-query-params.js";

const routesDef = [
  { method: "POST", path: "/tasks" },
  { method: "GET", path: "/tasks" },
  { method: "PUT", path: "/tasks/:id" },
  { method: "DELETE", path: "/tasks/:id" },
  { method: "PATCH", path: "/tasks/:id/complete" },
];

const routes = routesDef.map((r) => ({
  ...r,
  matcher: buildRoutePath(r.path),
}));

export function handleRoute(req, res) {
  const { method, url } = req;

  for (const r of routes) {
    if (r.method !== method) continue;

    const match = url.match(r.matcher.regex);
    if (!match) continue;

    const query = extractQueryParams(match[1]);
    const params = match.groups ?? {};
    res.setHeader("Content-Type", "application/json");

    if (method === "POST" && r.path === "/tasks") {
      const { title, description } = req.body ?? {};
      if (!title || !description) {
        return res
          .writeHead(400)
          .end(
            JSON.stringify({ error: "title e description são obrigatórios" })
          );
      }
      const now = new Date().toISOString();
      const task = {
        id: randomUUID(),
        title,
        description,
        completed_at: null,
        created_at: now,
        updated_at: now,
      };
      database.insert(task);
      return res.writeHead(201).end(JSON.stringify(task));
    }

    if (method === "GET" && r.path === "/tasks") {
      const { title, description } = query;
      const search = title ?? description ?? "";
      const tasks = database.list({ search });
      return res.end(JSON.stringify(tasks));
    }

    if (method === "PUT" && r.path === "/tasks/:id") {
      const target = database.findById(params.id);
      if (!target)
        return res
          .writeHead(404)
          .end(JSON.stringify({ error: "Task não encontrada" }));

      const patch = {};
      if ("title" in req.body) patch.title = req.body.title;
      if ("description" in req.body) patch.description = req.body.description;
      patch.updated_at = new Date().toISOString();

      const updated = database.update(params.id, patch);
      return res.end(JSON.stringify(updated));
    }

    if (method === "DELETE" && r.path === "/tasks/:id") {
      const ok = database.delete(params.id);
      if (!ok)
        return res
          .writeHead(404)
          .end(JSON.stringify({ error: "Task não encontrada" }));
      return res.writeHead(204).end();
    }

    if (method === "PATCH" && r.path === "/tasks/:id/complete") {
      const t = database.findById(params.id);
      if (!t)
        return res
          .writeHead(404)
          .end(JSON.stringify({ error: "Task não encontrada" }));

      const completed_at = t.completed_at ? null : new Date().toISOString();
      const updated = database.update(params.id, {
        completed_at,
        updated_at: new Date().toISOString(),
      });
      return res.end(JSON.stringify(updated));
    }
  }

  res
    .writeHead(404, { "Content-Type": "application/json" })
    .end(JSON.stringify({ error: "Rota não encontrada" }));
}
