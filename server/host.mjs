import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {WebSocketServer, WebSocket} from 'ws';
import {
  getFallbackCatalogJson,
  getFallbackAssetSvg,
  getAnimatedCharacterItems,
} from './fallback-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');
const ASSETS_DIR = path.resolve(
  process.env.ASSETS_DIR || path.join(DIST_DIR, 'assets', 'drawing'),
);
const ROOMS_DIR = path.resolve(
  process.env.ROOMS_DIR || path.join(ROOT_DIR, 'data', 'rooms'),
);
const SAVES_DIR = path.resolve(
  process.env.SAVES_DIR || path.join(ROOT_DIR, 'data', 'saves'),
);

const ALLOWED_LAYERS = new Set(['bg-stickers', 'drawing', 'fg-stickers']);
const ALLOWED_TYPES = new Set([
  'stroke',
  'eraser',
  'line',
  'rect',
  'ellipse',
  'text',
  'sticker',
  'fill',
  'animStampTrail',
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function sanitizeRoomId(raw) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 64);
  return cleaned || 'maya';
}

function sanitizeDeviceId(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);
  return cleaned || `dev-${crypto.randomBytes(6).toString('hex')}`;
}

function createDefaultRoomState(roomId) {
  return {
    roomId,
    schemaVersion: 1,
    updatedAt: Date.now(),
    settingsVersion: 1,
    settings: {
      drawingEnabled: true,
      animationsPlaying: true,
      boardWidth: 1600,
      boardHeight: 1000,
      backgroundColor: '#000000',
    },
    studentLinks: [],
    objects: {},
    tombstones: {},
  };
}

function normalizeLoadedState(raw, roomId) {
  const base = createDefaultRoomState(roomId);
  if (!raw || typeof raw !== 'object') return base;
  return {
    roomId,
    schemaVersion: 1,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
    settingsVersion:
      typeof raw.settingsVersion === 'number' && raw.settingsVersion >= 1
        ? raw.settingsVersion
        : 1,
    settings: {
      drawingEnabled:
        typeof raw.settings?.drawingEnabled === 'boolean'
          ? raw.settings.drawingEnabled
          : true,
      animationsPlaying:
        typeof raw.settings?.animationsPlaying === 'boolean'
          ? raw.settings.animationsPlaying
          : true,
      boardWidth:
        typeof raw.settings?.boardWidth === 'number'
          ? raw.settings.boardWidth
          : 1600,
      boardHeight:
        typeof raw.settings?.boardHeight === 'number'
          ? raw.settings.boardHeight
          : 1000,
      backgroundColor:
        typeof raw.settings?.backgroundColor === 'string'
          ? raw.settings.backgroundColor
          : '#000000',
    },
    studentLinks: Array.isArray(raw.studentLinks)
      ? raw.studentLinks.filter(
          (l) => l && typeof l.token === 'string' && l.token.length >= 6,
        )
      : [],
    objects:
      raw.objects && typeof raw.objects === 'object' && !Array.isArray(raw.objects)
        ? raw.objects
        : {},
    tombstones:
      raw.tombstones &&
      typeof raw.tombstones === 'object' &&
      !Array.isArray(raw.tombstones)
        ? raw.tombstones
        : {},
  };
}

function sanitizeBoardObject(raw, deviceId) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' ? raw.id.trim().slice(0, 128) : '';
  if (!id) return null;
  const type = ALLOWED_TYPES.has(raw.type) ? raw.type : null;
  if (!type) return null;
  const layer = ALLOWED_LAYERS.has(raw.layer)
    ? raw.layer
    : type === 'sticker'
      ? 'fg-stickers'
      : 'drawing';
  const version =
    typeof raw.version === 'number' && Number.isFinite(raw.version) && raw.version >= 1
      ? Math.floor(raw.version)
      : 1;
  const zIndex =
    typeof raw.zIndex === 'number' && Number.isFinite(raw.zIndex)
      ? raw.zIndex
      : Date.now();

  const t = raw.transform && typeof raw.transform === 'object' ? raw.transform : {};
  const transform = {
    x: Number.isFinite(Number(t.x)) ? Number(t.x) : 0,
    y: Number.isFinite(Number(t.y)) ? Number(t.y) : 0,
    scaleX: Number.isFinite(Number(t.scaleX)) ? Number(t.scaleX) : 1,
    scaleY: Number.isFinite(Number(t.scaleY)) ? Number(t.scaleY) : 1,
    rotation: Number.isFinite(Number(t.rotation)) ? Number(t.rotation) : 0,
  };

  const style =
    raw.style && typeof raw.style === 'object' && !Array.isArray(raw.style)
      ? raw.style
      : {};
  const data =
    raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
      ? raw.data
      : {};

  // Guard sticker image path so only local drawing assets can be referenced
  if (type === 'sticker') {
    const src = typeof data.src === 'string' ? data.src : '';
    if (!src.startsWith('/assets/drawing/')) {
      return null;
    }
  }

  return {
    id,
    type,
    version,
    layer,
    zIndex,
    transform,
    style,
    data,
    updatedBy: typeof raw.updatedBy === 'string' ? raw.updatedBy.slice(0, 64) : deviceId,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? raw.updatedAt
        : Date.now(),
  };
}

/** @type {Map<string, { roomId: string, state: any, clients: Set<WebSocket>, devices: Map<string, Set<WebSocket>>, saveTimer: NodeJS.Timeout | null, saving: boolean, dirty: boolean }>} */
const rooms = new Map();
/** @type {Map<string, Promise<any>>} */
const roomLoadPromises = new Map();

async function ensureRoomsDir() {
  await fsp.mkdir(ROOMS_DIR, {recursive: true});
}

function getRoomFilePath(roomId) {
  const safeId = sanitizeRoomId(roomId);
  const full = path.resolve(ROOMS_DIR, `${safeId}.json`);
  if (!full.startsWith(ROOMS_DIR + path.sep)) {
    throw new Error('Invalid room path');
  }
  return full;
}

function sanitizeSaveId(raw) {
  const s = String(raw || '').trim();
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(s)) return null;
  return s;
}

function getStudentSavesDir(roomId) {
  const safeRoom = sanitizeRoomId(roomId);
  const dir = path.resolve(SAVES_DIR, safeRoom);
  if (!dir.startsWith(SAVES_DIR + path.sep)) {
    throw new Error('Invalid saves directory');
  }
  return dir;
}

function getStudentSaveFilePath(roomId, saveId) {
  const safeSaveId = sanitizeSaveId(saveId);
  if (!safeSaveId) return null;
  const studentDir = getStudentSavesDir(roomId);
  const full = path.resolve(studentDir, `${safeSaveId}.json`);
  if (!full.startsWith(studentDir + path.sep)) {
    return null;
  }
  return full;
}

function validateThumbnailDataUrl(raw) {
  if (typeof raw !== 'string' || !raw) return '';
  if (raw.length > 240000) return '';
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(raw)) {
    return '';
  }
  return raw;
}

function readJsonBody(req, maxBytes = 512 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        req.destroy();
        reject(err);
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        const err = new Error('Invalid JSON body');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function listStudentSaves(roomId) {
  const studentDir = getStudentSavesDir(roomId);
  let entries = [];
  try {
    entries = await fsp.readdir(studentDir);
  } catch (err) {
    if (err && err.code === 'ENOENT') return [];
    throw err;
  }
  const results = [];
  for (const entry of entries) {
    if (!entry.endsWith('.json')) continue;
    const full = path.resolve(studentDir, entry);
    if (!full.startsWith(studentDir + path.sep)) continue;
    try {
      const raw = JSON.parse(await fsp.readFile(full, 'utf8'));
      if (!raw || typeof raw !== 'object' || !raw.id) continue;
      results.push({
        id: String(raw.id),
        name: typeof raw.name === 'string' ? raw.name : 'Saved board',
        createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : 0,
        objectCount:
          typeof raw.objectCount === 'number'
            ? raw.objectCount
            : Object.keys(raw.snapshot?.objects || {}).length,
        thumbnail: validateThumbnailDataUrl(raw.thumbnail),
      });
    } catch {
      // Skip corrupted save files cleanly
    }
  }
  results.sort((a, b) => b.createdAt - a.createdAt);
  return results;
}

function sendJsonResponse(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

async function loadRoom(roomId) {
  const existing = rooms.get(roomId);
  if (existing) return existing;

  const inflight = roomLoadPromises.get(roomId);
  if (inflight) return inflight;

  const loadPromise = (async () => {
    await ensureRoomsDir();
    const filePath = getRoomFilePath(roomId);
    let state = createDefaultRoomState(roomId);
    try {
      const content = await fsp.readFile(filePath, 'utf8');
      state = normalizeLoadedState(JSON.parse(content), roomId);
    } catch (err) {
      if (err && err.code !== 'ENOENT') {
        console.error(`[room:${roomId}] Failed reading persisted state:`, err.message);
      }
    }

    const room = {
      roomId,
      state,
      clients: new Set(),
      devices: new Map(),
      saveTimer: null,
      saving: false,
      dirty: false,
    };
    rooms.set(roomId, room);
    return room;
  })().finally(() => {
    roomLoadPromises.delete(roomId);
  });

  roomLoadPromises.set(roomId, loadPromise);
  return loadPromise;
}

async function flushRoomToDisk(room) {
  if (room.saving) {
    room.dirty = true;
    return;
  }
  room.saving = true;
  room.dirty = false;
  try {
    await ensureRoomsDir();
    const target = getRoomFilePath(room.roomId);
    const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
    const json = JSON.stringify(room.state, null, 2);
    await fsp.writeFile(tmp, json, 'utf8');
    await fsp.rename(tmp, target);
  } catch (err) {
    console.error(`[room:${room.roomId}] Failed saving room state:`, err);
  } finally {
    room.saving = false;
    if (room.dirty) {
      room.dirty = false;
      void flushRoomToDisk(room);
    }
  }
}

function scheduleSave(room, immediate = false) {
  if (room.saveTimer) {
    clearTimeout(room.saveTimer);
    room.saveTimer = null;
  }
  if (immediate) {
    void flushRoomToDisk(room);
    return;
  }
  room.saveTimer = setTimeout(() => {
    room.saveTimer = null;
    void flushRoomToDisk(room);
  }, 150);
}

function sendJson(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room, payload, excludeWs = null) {
  const encoded = JSON.stringify(payload);
  for (const client of room.clients) {
    if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
      client.send(encoded);
    }
  }
}

function getPeerCount(room) {
  return room.devices.size;
}

function mergePatchIntoRoom(room, patch, deviceId) {
  const now = Date.now();
  const changedUpserts = [];
  const changedDeletes = [];

  if (Array.isArray(patch.deletes)) {
    for (const rawDel of patch.deletes) {
      const id =
        typeof rawDel === 'string'
          ? rawDel.trim()
          : rawDel && typeof rawDel.id === 'string'
            ? rawDel.id.trim()
            : '';
      if (!id) continue;

      const existingObj = room.state.objects[id];
      const existingTomb = room.state.tombstones[id];
      const nextVersion = Math.max(
        existingObj?.version || 0,
        existingTomb?.version || 0,
        typeof rawDel === 'object' && typeof rawDel?.version === 'number'
          ? rawDel.version
          : 0,
      );

      const tombstone = {
        deletedAt: now,
        deletedBy: deviceId,
        version: nextVersion + 1,
      };

      const wasPresent = Boolean(existingObj) || !existingTomb;
      room.state.tombstones[id] = tombstone;
      if (existingObj) {
        delete room.state.objects[id];
      }
      if (wasPresent) {
        changedDeletes.push({id, ...tombstone});
      }
    }
  }

  if (Array.isArray(patch.upserts)) {
    for (const rawObj of patch.upserts) {
      const obj = sanitizeBoardObject(rawObj, deviceId);
      if (!obj) continue;

      // Tombstone rule: deleted ids must never come back
      if (room.state.tombstones[obj.id]) {
        continue;
      }

      const existing = room.state.objects[obj.id];
      if (existing) {
        if (obj.version < existing.version) {
          continue;
        }
        if (
          obj.version === existing.version &&
          (obj.updatedAt || 0) <= (existing.updatedAt || 0)
        ) {
          continue;
        }
      }

      room.state.objects[obj.id] = obj;
      changedUpserts.push(obj);
    }
  }

  if (changedUpserts.length > 0 || changedDeletes.length > 0) {
    room.state.updatedAt = now;
  }

  return {changedUpserts, changedDeletes};
}

function getSafeFilePath(baseDir, relUrlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(relUrlPath);
  } catch {
    return null;
  }
  const normalized = decoded.replace(/^\/+/, '');
  const fullPath = path.resolve(baseDir, normalized);
  if (fullPath !== baseDir && !fullPath.startsWith(baseDir + path.sep)) {
    return null;
  }
  return fullPath;
}

async function serveFile(res, filePath, cacheControl = 'no-cache') {
  try {
    const stat = await fsp.stat(filePath);
    if (!stat.isFile()) return false;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    });
    fs.createReadStream(filePath).pipe(res);
    return true;
  } catch {
    return false;
  }
}

async function listAvailableRooms() {
  const names = new Set(rooms.keys());
  try {
    await ensureRoomsDir();
    const entries = await fsp.readdir(ROOMS_DIR);
    for (const entry of entries) {
      if (entry.endsWith('.json')) {
        names.add(entry.slice(0, -5));
      }
    }
  } catch {
    // ignore if rooms directory cannot be listed yet
  }
  return Array.from(names).sort();
}

const server = http.createServer(async (req, res) => {
  try {
    const method = req.method || 'GET';
    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;

    // Per-student board saves API
    if (pathname === '/api/saves' || pathname === '/api/saves/load') {
      const rawStudent = parsedUrl.searchParams.get('st') || parsedUrl.searchParams.get('student') || '';
      const roomId = sanitizeRoomId(rawStudent);

      if (pathname === '/api/saves' && method === 'GET') {
        const saves = await listStudentSaves(roomId);
        sendJsonResponse(res, 200, {student: roomId, saves});
        return;
      }

      if (pathname === '/api/saves' && method === 'POST') {
        let body;
        try {
          body = await readJsonBody(req, 512 * 1024);
        } catch (err) {
          sendJsonResponse(res, err.statusCode || 400, {error: err.message});
          return;
        }
        const room = await loadRoom(roomId);
        const reqRole = body.role === 'admin' ? 'admin' : 'student';
        if (reqRole !== 'admin' && !room.state.settings.drawingEnabled) {
          sendJsonResponse(res, 403, {error: 'Рисование приостановлено учителем.'});
          return;
        }

        const now = Date.now();
        const saveId = `sav_${now}_${crypto.randomBytes(3).toString('hex')}`;
        const rawName = typeof body.name === 'string' ? body.name.trim().slice(0, 64) : '';
        const name =
          rawName ||
          new Date(now).toLocaleString('ru-RU', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
        const thumbnail = validateThumbnailDataUrl(body.thumbnail);
        const objectsCopy = JSON.parse(JSON.stringify(room.state.objects || {}));
        const objectCount = Object.keys(objectsCopy).length;

        const saveRecord = {
          id: saveId,
          roomId,
          name,
          createdAt: now,
          objectCount,
          thumbnail,
          snapshot: {
            settings: {
              backgroundColor: room.state.settings.backgroundColor || '#000000',
              boardWidth: room.state.settings.boardWidth || 1600,
              boardHeight: room.state.settings.boardHeight || 1000,
            },
            objects: objectsCopy,
          },
        };

        const studentDir = getStudentSavesDir(roomId);
        await fsp.mkdir(studentDir, {recursive: true});
        const target = getStudentSaveFilePath(roomId, saveId);
        if (!target) {
          sendJsonResponse(res, 400, {error: 'Неверный идентификатор сохранения'});
          return;
        }
        const tmp = `${target}.${process.pid}.${now}.tmp`;
        await fsp.writeFile(tmp, JSON.stringify(saveRecord, null, 2), 'utf8');
        await fsp.rename(tmp, target);

        sendJsonResponse(res, 201, {
          ok: true,
          save: {id: saveId, name, createdAt: now, objectCount, thumbnail},
        });
        return;
      }

      if (pathname === '/api/saves/load' && method === 'POST') {
        let body;
        try {
          body = await readJsonBody(req, 32 * 1024);
        } catch (err) {
          sendJsonResponse(res, err.statusCode || 400, {error: err.message});
          return;
        }
        const saveId = sanitizeSaveId(body.saveId);
        if (!saveId) {
          sendJsonResponse(res, 400, {error: 'Неверный идентификатор сохранения'});
          return;
        }
        const room = await loadRoom(roomId);
        const reqRole = body.role === 'admin' ? 'admin' : 'student';
        if (reqRole !== 'admin' && !room.state.settings.drawingEnabled) {
          sendJsonResponse(res, 403, {error: 'Рисование приостановлено учителем.'});
          return;
        }

        const filePath = getStudentSaveFilePath(roomId, saveId);
        if (!filePath) {
          sendJsonResponse(res, 400, {error: 'Неверный путь сохранения'});
          return;
        }
        let saved;
        try {
          saved = JSON.parse(await fsp.readFile(filePath, 'utf8'));
        } catch {
          sendJsonResponse(res, 404, {error: 'Сохранённая доска не найдена'});
          return;
        }

        // Tombstone existing objects so clients remove old nodes cleanly
        const now = Date.now();
        for (const oldId of Object.keys(room.state.objects || {})) {
          const prevObj = room.state.objects[oldId];
          const prevTomb = room.state.tombstones[oldId];
          room.state.tombstones[oldId] = {
            deletedAt: now,
            deletedBy: 'load-save',
            version: Math.max(prevObj?.version || 0, prevTomb?.version || 0) + 1,
          };
        }

        // Re-instantiate saved objects with fresh IDs (100% tombstone-safe)
        const nextObjects = {};
        const savedObjects = saved.snapshot?.objects || {};
        for (const rawObj of Object.values(savedObjects)) {
          if (!rawObj || typeof rawObj !== 'object') continue;
          const prefix =
            typeof rawObj.type === 'string' ? rawObj.type.slice(0, 3) : 'obj';
          const freshId = `${prefix}_${now.toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
          const sanitized = sanitizeBoardObject(
            {...rawObj, id: freshId, version: 1, updatedAt: now},
            'load-save',
          );
          if (sanitized) {
            nextObjects[sanitized.id] = sanitized;
          }
        }

        room.state.objects = nextObjects;
        const savedBg = saved.snapshot?.settings?.backgroundColor;
        if (typeof savedBg === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(savedBg)) {
          room.state.settings.backgroundColor = savedBg;
        }
        room.state.settingsVersion = (room.state.settingsVersion || 1) + 1;
        room.state.updatedAt = now;
        await flushRoomToDisk(room);

        // Broadcast fresh authoritative room:init to every connected client in this room
        const peerCount = getPeerCount(room);
        for (const client of room.clients) {
          if (client.readyState !== WebSocket.OPEN) continue;
          const clientRole = client.clientRole || 'student';
          const snapshot =
            clientRole === 'admin'
              ? room.state
              : {...room.state, studentLinks: []};
          sendJson(client, {
            type: 'room:init',
            roomId,
            role: clientRole,
            deviceId: client.clientDeviceId || '',
            peerCount,
            state: snapshot,
            serverTime: now,
          });
        }

        sendJsonResponse(res, 200, {
          ok: true,
          loadedId: saveId,
          name: saved.name || 'Сохранённая доска',
          objectCount: Object.keys(nextObjects).length,
        });
        return;
      }

      if (pathname === '/api/saves' && method === 'DELETE') {
        const saveId = sanitizeSaveId(parsedUrl.searchParams.get('id'));
        if (!saveId) {
          sendJsonResponse(res, 400, {error: 'Неверный идентификатор сохранения'});
          return;
        }
        const room = await loadRoom(roomId);
        const reqRole = parsedUrl.searchParams.get('role') === 'admin' ? 'admin' : 'student';
        if (reqRole !== 'admin' && !room.state.settings.drawingEnabled) {
          sendJsonResponse(res, 403, {error: 'Рисование приостановлено учителем.'});
          return;
        }
        const filePath = getStudentSaveFilePath(roomId, saveId);
        if (!filePath) {
          sendJsonResponse(res, 400, {error: 'Неверный путь сохранения'});
          return;
        }
        try {
          await fsp.unlink(filePath);
        } catch (err) {
          if (err && err.code === 'ENOENT') {
            sendJsonResponse(res, 404, {error: 'Сохранённая доска не найдена'});
            return;
          }
          throw err;
        }
        sendJsonResponse(res, 200, {ok: true});
        return;
      }

      sendJsonResponse(res, 405, {error: 'Method not allowed'});
      return;
    }

    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, {'Content-Type': 'application/json; charset=utf-8'});
      res.end(JSON.stringify({error: 'Method not allowed'}));
      return;
    }

    // Root redirects cleanly to teacher workspace
    if (pathname === '/' || pathname === '/index.html') {
      const target = parsedUrl.search
        ? `/draw.html${parsedUrl.search}`
        : '/draw.html?st=maya&role=admin';
      res.writeHead(302, {Location: target});
      res.end();
      return;
    }

    // Health endpoint
    if (pathname === '/api/health') {
      const catalogExists = fs.existsSync(path.join(ASSETS_DIR, 'catalog.json'));
      const payload = JSON.stringify({
        ok: true,
        assetsAvailable: catalogExists,
        assetsDir: path.relative(ROOT_DIR, ASSETS_DIR) || 'dist/assets/drawing',
        activeRooms: rooms.size,
      });
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(payload);
      return;
    }

    // Rooms list endpoint for teacher quick switcher
    if (pathname === '/api/rooms') {
      const roomList = await listAvailableRooms();
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify({rooms: roomList}));
      return;
    }

    // Serve Konva: prefer existing dist/assets/drawing/vendor/konva.min.js, fallback to installed node_modules/konva
    if (pathname === '/vendor/konva.min.js') {
      const existingVendor = path.join(ASSETS_DIR, 'vendor', 'konva.min.js');
      const installedKonva = path.join(ROOT_DIR, 'node_modules', 'konva', 'konva.min.js');
      if (await serveFile(res, existingVendor, 'public, max-age=86400')) return;
      if (await serveFile(res, installedKonva, 'public, max-age=86400')) return;
      res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
      res.end('Konva library not found');
      return;
    }

    // Serve existing asset DB under /assets/drawing/* unchanged first,
    // falling back to built-in 4-style starter pack ONLY if dist/assets/drawing/ is absent
    if (pathname.startsWith('/assets/drawing/')) {
      const rel = pathname.slice('/assets/drawing/'.length);
      const assetPath = getSafeFilePath(ASSETS_DIR, rel);
      if (!assetPath) {
        res.writeHead(400, {'Content-Type': 'text/plain; charset=utf-8'});
        res.end('Invalid asset path');
        return;
      }
      const isCatalog = rel === 'catalog.json';
      const cache = isCatalog ? 'no-cache' : 'public, max-age=604800';
      if (isCatalog) {
        try {
          const rawCatalog = await fsp.readFile(assetPath, 'utf8');
          const parsed = JSON.parse(rawCatalog);
          const existingItems = Array.isArray(parsed.items) ? parsed.items : [];
          const existingIds = new Set(existingItems.map((it) => it?.id));
          const extraChars = getAnimatedCharacterItems().filter(
            (ch) => !existingIds.has(ch.id),
          );
          const merged = {
            ...parsed,
            items: [...extraChars, ...existingItems],
          };
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-cache',
          });
          res.end(JSON.stringify(merged));
          return;
        } catch {
          // If reading/parsing disk catalog fails, fall through to file/fallback
        }
      }
      if (await serveFile(res, assetPath, cache)) return;

      // Fallback when existing dist/assets/drawing/ isn't present in this environment
      if (isCatalog) {
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache',
        });
        res.end(getFallbackCatalogJson());
        return;
      }
      const fallbackSvg = getFallbackAssetSvg(rel);
      if (fallbackSvg) {
        res.writeHead(200, {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=86400',
        });
        res.end(fallbackSvg);
        return;
      }

      res.writeHead(404, {'Content-Type': 'application/json; charset=utf-8'});
      res.end(
        JSON.stringify({
          error: 'Asset not found',
          expectedPath: path.join('dist/assets/drawing', rel),
        }),
      );
      return;
    }

    // Serve generated UI showcase images from src/assets/images/
    if (pathname.startsWith('/src/assets/images/')) {
      const rel = pathname.slice('/src/assets/images/'.length);
      const imgDir = path.resolve(ROOT_DIR, 'src', 'assets', 'images');
      const imgPath = getSafeFilePath(imgDir, rel);
      if (imgPath && (await serveFile(res, imgPath, 'public, max-age=86400'))) {
        return;
      }
      res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
      res.end('Image not found');
      return;
    }

    // Static frontend files: serve from dist/ first, fallback to public/
    const distPath = getSafeFilePath(DIST_DIR, pathname);
    if (distPath && (await serveFile(res, distPath, 'no-cache'))) {
      return;
    }
    const publicPath = getSafeFilePath(PUBLIC_DIR, pathname);
    if (publicPath && (await serveFile(res, publicPath, 'no-cache'))) {
      return;
    }

    res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
    res.end('Not found');
  } catch (err) {
    console.error('[http] Unhandled error:', err);
    if (!res.headersSent) {
      res.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'});
    }
    res.end('Internal server error');
  }
});

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 8 * 1024 * 1024,
});

server.on('upgrade', (req, socket, head) => {
  try {
    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (parsedUrl.pathname !== '/ws') {
      socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req, parsedUrl);
    });
  } catch {
    socket.destroy();
  }
});

wss.on('connection', async (ws, _req, parsedUrl) => {
  const rawStudent = parsedUrl.searchParams.get('student') || parsedUrl.searchParams.get('st') || 'maya';
  const rawDevice = parsedUrl.searchParams.get('device') || '';
  const rawRole = (parsedUrl.searchParams.get('role') || 'student').toLowerCase();
  const linkToken = (parsedUrl.searchParams.get('link') || '').trim();

  const roomId = sanitizeRoomId(rawStudent);
  const deviceId = sanitizeDeviceId(rawDevice);
  const role = rawRole === 'admin' || rawRole === 'teacher' ? 'admin' : 'student';

  let room;
  try {
    room = await loadRoom(roomId);
  } catch (err) {
    console.error('[ws] Failed loading room:', err);
    ws.close(1011, 'Room load failed');
    return;
  }

  // If student used a revoked link token, deny access cleanly
  if (role === 'student' && linkToken) {
    const matched = room.state.studentLinks.find((l) => l.token === linkToken);
    if (matched && matched.revoked) {
      sendJson(ws, {
        type: 'error',
        code: 'LINK_REVOKED',
        message: 'Эта ссылка для ученика была отозвана учителем.',
      });
      ws.close(4003, 'Link revoked');
      return;
    }
  }

  ws.isAlive = true;
  ws.clientRole = role;
  ws.clientDeviceId = deviceId;
  ws.on('pong', () => {
    ws.isAlive = true;
  });

  // Register client & unique device tracking
  room.clients.add(ws);
  if (!room.devices.has(deviceId)) {
    room.devices.set(deviceId, new Set());
  }
  room.devices.get(deviceId).add(ws);

  const peerCount = getPeerCount(room);

  // Send initial state snapshot (hide studentLinks from student clients)
  const clientState =
    role === 'admin'
      ? room.state
      : {
          ...room.state,
          studentLinks: [],
        };

  sendJson(ws, {
    type: 'room:init',
    roomId,
    role,
    deviceId,
    peerCount,
    state: clientState,
    serverTime: Date.now(),
  });

  // Broadcast updated peer count to everyone else
  broadcastRoom(room, {type: 'room:peers', peerCount}, ws);

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString('utf8'));
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'ping') {
      sendJson(ws, {type: 'pong', t: msg.t || Date.now()});
      return;
    }

    if (msg.type === 'state:request') {
      const snapshot =
        role === 'admin' ? room.state : {...room.state, studentLinks: []};
      sendJson(ws, {
        type: 'room:init',
        roomId,
        role,
        deviceId,
        peerCount: getPeerCount(room),
        state: snapshot,
        serverTime: Date.now(),
      });
      return;
    }

    if (msg.type === 'patch:apply') {
      if (role !== 'admin' && !room.state.settings.drawingEnabled) {
        sendJson(ws, {
          type: 'error',
          code: 'DRAWING_PAUSED',
          message: 'Рисование приостановлено учителем.',
        });
        return;
      }

      const {changedUpserts, changedDeletes} = mergePatchIntoRoom(
        room,
        msg,
        deviceId,
      );

      if (changedUpserts.length > 0 || changedDeletes.length > 0) {
        scheduleSave(room, false);
        broadcastRoom(room, {
          type: 'state:patch',
          upserts: changedUpserts,
          deletes: changedDeletes,
          senderDevice: deviceId,
          serverTime: Date.now(),
        });
      }
      return;
    }

    if (msg.type === 'settings:update') {
      const wantsAdminOnlySetting =
        typeof msg.settings?.drawingEnabled === 'boolean' ||
        typeof msg.settings?.backgroundColor === 'string';
      const wantsAnimToggle =
        typeof msg.settings?.animationsPlaying === 'boolean';

      if (role !== 'admin') {
        if (wantsAdminOnlySetting || !wantsAnimToggle) {
          sendJson(ws, {
            type: 'error',
            code: 'FORBIDDEN',
            message: 'Только учитель может менять настройки доски.',
          });
          return;
        }
        if (!room.state.settings.drawingEnabled) {
          sendJson(ws, {
            type: 'error',
            code: 'DRAWING_PAUSED',
            message: 'Рисование приостановлено учителем.',
          });
          return;
        }
      }

      const nextSettings = {...room.state.settings};
      if (role === 'admin' && typeof msg.settings?.drawingEnabled === 'boolean') {
        nextSettings.drawingEnabled = msg.settings.drawingEnabled;
      }
      if (typeof msg.settings?.animationsPlaying === 'boolean') {
        nextSettings.animationsPlaying = msg.settings.animationsPlaying;
      }
      if (
        role === 'admin' &&
        typeof msg.settings?.backgroundColor === 'string' &&
        /^#[0-9a-fA-F]{3,8}$/.test(msg.settings.backgroundColor)
      ) {
        nextSettings.backgroundColor = msg.settings.backgroundColor;
      }

      room.state.settings = nextSettings;
      room.state.settingsVersion = (room.state.settingsVersion || 1) + 1;
      room.state.updatedAt = Date.now();
      scheduleSave(room, true);

      broadcastRoom(room, {
        type: 'state:patch',
        upserts: [],
        deletes: [],
        settings: room.state.settings,
        settingsVersion: room.state.settingsVersion,
        senderDevice: deviceId,
        serverTime: Date.now(),
      });
      return;
    }

    if (msg.type === 'board:clear') {
      if (role !== 'admin') {
        sendJson(ws, {
          type: 'error',
          code: 'FORBIDDEN',
          message: 'Только учитель может очистить доску.',
        });
        return;
      }

      const allIds = Object.keys(room.state.objects);
      const {changedDeletes} = mergePatchIntoRoom(
        room,
        {deletes: allIds, upserts: []},
        deviceId,
      );
      const nextBg =
        typeof msg.backgroundColor === 'string' &&
        /^#[0-9a-fA-F]{3,8}$/.test(msg.backgroundColor)
          ? msg.backgroundColor
          : '#000000';
      room.state.settings.backgroundColor = nextBg;
      room.state.settingsVersion = (room.state.settingsVersion || 1) + 1;
      room.state.updatedAt = Date.now();
      scheduleSave(room, true);

      broadcastRoom(room, {
        type: 'state:patch',
        upserts: [],
        deletes: changedDeletes,
        settings: room.state.settings,
        settingsVersion: room.state.settingsVersion,
        senderDevice: deviceId,
        serverTime: Date.now(),
      });
      return;
    }

    if (msg.type === 'link:create') {
      if (role !== 'admin') {
        sendJson(ws, {
          type: 'error',
          code: 'FORBIDDEN',
          message: 'Только учитель может создавать ссылки для учеников.',
        });
        return;
      }

      const token = crypto.randomBytes(8).toString('base64url');
      const label =
        typeof msg.label === 'string' && msg.label.trim()
          ? msg.label.trim().slice(0, 48)
          : `Ссылка ${room.state.studentLinks.length + 1}`;
      const linkObj = {
        token,
        label,
        createdAt: Date.now(),
        revoked: false,
      };
      room.state.studentLinks.unshift(linkObj);
      room.state.updatedAt = Date.now();
      scheduleSave(room, true);

      sendJson(ws, {
        type: 'links:updated',
        studentLinks: room.state.studentLinks,
      });
      return;
    }

    if (msg.type === 'link:revoke') {
      if (role !== 'admin') return;
      const targetToken = typeof msg.token === 'string' ? msg.token : '';
      const entry = room.state.studentLinks.find((l) => l.token === targetToken);
      if (entry) {
        entry.revoked = true;
        room.state.updatedAt = Date.now();
        scheduleSave(room, true);
        sendJson(ws, {
          type: 'links:updated',
          studentLinks: room.state.studentLinks,
        });
      }
    }
  });

  ws.on('close', () => {
    room.clients.delete(ws);
    const devSockets = room.devices.get(deviceId);
    if (devSockets) {
      devSockets.delete(ws);
      if (devSockets.size === 0) {
        room.devices.delete(deviceId);
      }
    }
    const nextPeers = getPeerCount(room);
    broadcastRoom(room, {type: 'room:peers', peerCount: nextPeers});
  });
});

// Periodic WebSocket liveness check for mobile browsers
const heartbeatInterval = setInterval(() => {
  for (const client of wss.clients) {
    if (client.isAlive === false) {
      client.terminate();
      continue;
    }
    client.isAlive = false;
    client.ping();
  }
}, 25000);

wss.on('close', () => {
  clearInterval(heartbeatInterval);
});

async function shutdown(signal) {
  console.log(`\n[server] Received ${signal}, flushing room states...`);
  clearInterval(heartbeatInterval);
  const flushes = [];
  for (const room of rooms.values()) {
    if (room.saveTimer) {
      clearTimeout(room.saveTimer);
      room.saveTimer = null;
    }
    flushes.push(flushRoomToDisk(room));
  }
  await Promise.allSettled(flushes);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

server.listen(PORT, HOST, () => {
  const catalogPresent = fs.existsSync(path.join(ASSETS_DIR, 'catalog.json'));
  console.log(`Draw & Learn server running at http://${HOST}:${PORT}`);
  console.log(`Teacher URL: http://localhost:${PORT}/draw.html?st=maya&role=admin`);
  console.log(`Student URL: http://localhost:${PORT}/draw.html?st=maya&role=student`);
  console.log(
    `Asset DB: ${ASSETS_DIR} (${catalogPresent ? 'catalog.json found' : 'catalog.json not found yet'})`,
  );
  console.log(`Room data: ${ROOMS_DIR}`);
});
