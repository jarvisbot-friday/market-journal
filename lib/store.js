import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');
const POSITIONS_FILE = join(DATA_DIR, 'positions.json');
const CONFIG_FILE = join(DATA_DIR, 'config.json');

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

function loadPositions() {
  ensureDataDir();
  if (!existsSync(POSITIONS_FILE)) return [];
  return JSON.parse(readFileSync(POSITIONS_FILE, 'utf-8'));
}

function savePositions(positions) {
  ensureDataDir();
  writeFileSync(POSITIONS_FILE, JSON.stringify(positions, null, 2));
}

function loadConfig() {
  ensureDataDir();
  if (!existsSync(CONFIG_FILE)) {
    const defaults = { defaultPlatform: 'polymarket', currency: 'USD' };
    writeFileSync(CONFIG_FILE, JSON.stringify(defaults, null, 2));
    return defaults;
  }
  return JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export { loadPositions, savePositions, loadConfig, generateId, DATA_DIR };
