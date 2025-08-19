import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";

const DB_FILE = fileURLToPath(new URL("../../db.json", import.meta.url));
function ensureDbFile() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ tasks: [] }, null, 2));
  }
}

function readFile() {
  ensureDbFile();
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function writeFile(db) {
  ensureDbFile();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

let db = readFile();

export const database = {
  list({ search } = {}) {
    db = readFile(); // <<-- recarrega do arquivo
    let tasks = db.tasks;
    if (search) {
      const q = search.toLowerCase();
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }
    return tasks;
  },

  findById(id) {
    db = readFile(); // <<-- recarrega do arquivo
    return db.tasks.find((t) => t.id === id);
  },

  insert(task) {
    db.tasks.push(task);
    writeFile(db);
    return task;
  },

  update(id, patch) {
    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    db.tasks[idx] = { ...db.tasks[idx], ...patch };
    writeFile(db);
    return db.tasks[idx];
  },

  delete(id) {
    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    db.tasks.splice(idx, 1);
    writeFile(db);
    return true;
  },
};
