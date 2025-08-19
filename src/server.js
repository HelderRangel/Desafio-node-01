import http from "http";
import { json } from "./middlewares/json.js";
import { handleRoute } from "./routes.js";

const server = http.createServer(async (req, res) => {
  await json(req, res);
  handleRoute(req, res);
});

server.listen(3333, () => console.log("🚀 http://localhost:3333"));
