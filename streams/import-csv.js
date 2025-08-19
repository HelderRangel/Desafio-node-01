import fs from "fs";
import readline from "readline";
import { randomUUID } from "crypto";
import { database } from "../src/utils/database.js";

const csvPath = new URL("./tasks.csv", import.meta.url);

async function importCSV() {
  if (!fs.existsSync(csvPath)) {
    console.error("❌ Arquivo tasks.csv não encontrado em /streams");
    process.exit(1);
  }

  const rl = readline.createInterface({
    input: fs.createReadStream(csvPath),
    crlfDelay: Infinity,
  });

  let count = 0;

  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("#")) continue;

    const [titleRaw, descriptionRaw] = trimmed.split(",");

    const title = (titleRaw ?? "").trim();
    const description = (descriptionRaw ?? "").trim();

    if (!title || !description) {
      console.warn(`⚠️ Linha ignorada (faltando campos): "${line}"`);
      continue;
    }

    const now = new Date().toISOString();
    database.insert({
      id: randomUUID(),
      title,
      description,
      completed_at: null,
      created_at: now,
      updated_at: now,
    });

    count++;
  }

  console.log(`✅ Importação finalizada: ${count} tasks inseridas`);
}

importCSV();
