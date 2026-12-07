const DEVICE_STORAGE_KEY = 'draw_learn_device_id';

export function getOrCreateDeviceId() {
  try {
    let existing = window.localStorage.getItem(DEVICE_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const randomPart =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    existing = `dev_${randomPart}`;
    window.localStorage.setItem(DEVICE_STORAGE_KEY, existing);
    return existing;
  } catch {
    return `dev_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function createId(prefix = 'obj') {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  return `${prefix}_${rand}`;
}

export class BoardSync {
  constructor({student, role, link = '', handlers = {}}) {
    this.student = student;
    this.role = role === 'admin' ? 'admin' : 'student';
    this.link = link;
    this.deviceId = getOrCreateDeviceId();
    this.handlers = handlers;

    this.ws = null;
    this.status = 'connecting';
    this.peerCount = 1;
    this.reconnectAttempts = 0;
    this.reconnectTimer = null;
    this.pingTimer = null;
    this.closedIntentionally = false;
    this.pendingQueue = [];

    this.state = {
      roomId: student,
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

    this._onOnline = () => {
      if (this.status !== 'connected') {
        this.reconnectAttempts = 0;
        this.connect();
      }
    };
    this._onVisibility = () => {
      if (document.visibilityState === 'visible' && this.status !== 'connected') {
        this.reconnectAttempts = 0;
        this.connect();
      }
    };

    window.addEventListener('online', this._onOnline);
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  canEdit() {
    if (this.role === 'admin') return true;
    return this.state.settings.drawingEnabled !== false;
  }

  setStatus(nextStatus, label) {
    this.status = nextStatus;
    this.handlers.onStatus?.(nextStatus, label);
  }

  buildWsUrl() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const params = new URLSearchParams();
    params.set('student', this.student);
    params.set('device', this.deviceId);
    params.set('role', this.role);
    if (this.link) {
      params.set('link', this.link);
    }
    return `${proto}//${window.location.host}/ws?${params.toString()}`;
  }

  connect() {
    if (this.closedIntentionally) return;
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.setStatus(
      'connecting',
      this.reconnectAttempts > 0 ? 'Переподключение' : 'Подключение',
    );

    const ws = new WebSocket(this.buildWsUrl());
    this.ws = ws;

    ws.addEventListener('open', () => {
      this.reconnectAttempts = 0;
      this.setStatus('connected', 'Синхронизировано');
      this.startPing();
      this.flushQueue();
    });

    ws.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      this.handleServerMessage(msg);
    });

    ws.addEventListener('close', (event) => {
      this.stopPing();
      if (this.ws === ws) {
        this.ws = null;
      }
      if (this.closedIntentionally || event.code === 4003) {
        this.setStatus('offline', event.code === 4003 ? 'Ссылка отозвана' : 'Нет сети');
        return;
      }
      this.scheduleReconnect();
    });

    ws.addEventListener('error', () => {
      // close event handles reconnect cleanly
    });
  }

  startPing() {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({type: 'ping', t: Date.now()}));
      }
    }, 20000);
  }

  stopPing() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer || this.closedIntentionally) return;
    const delay = Math.min(1000 * Math.pow(1.6, this.reconnectAttempts), 8000);
    this.reconnectAttempts += 1;
    this.setStatus('offline', 'Переподключение');
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  handleServerMessage(msg) {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'room:init') {
      this.peerCount = typeof msg.peerCount === 'number' ? msg.peerCount : 1;
      const incoming = msg.state || {};
      this.mergeFullState(incoming);
      this.handlers.onPeers?.(this.peerCount);
      this.handlers.onInit?.(this.state);
      return;
    }

    if (msg.type === 'room:peers') {
      this.peerCount = typeof msg.peerCount === 'number' ? msg.peerCount : 1;
      this.handlers.onPeers?.(this.peerCount);
      return;
    }

    if (msg.type === 'state:patch') {
      const isSelf = msg.senderDevice === this.deviceId;
      const {appliedUpserts, appliedDeletes, settingsChanged} =
        this.mergePatch(msg);
      if (
        (!isSelf && (appliedUpserts.length > 0 || appliedDeletes.length > 0)) ||
        settingsChanged
      ) {
        this.handlers.onPatch?.({
          upserts: isSelf ? [] : appliedUpserts,
          deletes: isSelf ? [] : appliedDeletes,
          settings: settingsChanged ? this.state.settings : null,
          isSelf,
        });
      }
      if (this.status === 'syncing') {
        this.setStatus('connected', 'Синхронизировано');
      }
      return;
    }

    if (msg.type === 'links:updated') {
      if (Array.isArray(msg.studentLinks)) {
        this.state.studentLinks = msg.studentLinks;
        this.handlers.onLinks?.(this.state.studentLinks);
      }
      return;
    }

    if (msg.type === 'error') {
      this.handlers.onError?.(msg.code, msg.message);
      if (msg.code === 'DRAWING_PAUSED') {
        // Re-request authoritative snapshot to revert any optimistic blocked action
        this.sendRaw({type: 'state:request'});
      }
    }
  }

  mergeFullState(incoming) {
    const nextObjects = {};
    const nextTombstones = {
      ...(this.state.tombstones || {}),
      ...(incoming.tombstones || {}),
    };

    const incomingObjects = incoming.objects || {};
    for (const [id, obj] of Object.entries(incomingObjects)) {
      if (nextTombstones[id]) continue;
      nextObjects[id] = obj;
    }

    // Preserve any locally queued objects not yet acknowledged & not tombstoned
    for (const queued of this.pendingQueue) {
      if (queued.type === 'patch:apply') {
        if (Array.isArray(queued.deletes)) {
          for (const d of queued.deletes) {
            const id = typeof d === 'string' ? d : d?.id;
            if (id) {
              nextTombstones[id] = {deletedAt: Date.now(), version: 1};
              delete nextObjects[id];
            }
          }
        }
        if (Array.isArray(queued.upserts)) {
          for (const obj of queued.upserts) {
            if (!obj || nextTombstones[obj.id]) continue;
            const cur = nextObjects[obj.id];
            if (!cur || obj.version > cur.version) {
              nextObjects[obj.id] = obj;
            }
          }
        }
      }
    }

    this.state = {
      roomId: incoming.roomId || this.student,
      settingsVersion: incoming.settingsVersion || 1,
      settings: {
        drawingEnabled: incoming.settings?.drawingEnabled !== false,
        animationsPlaying: incoming.settings?.animationsPlaying !== false,
        boardWidth: incoming.settings?.boardWidth || 1600,
        boardHeight: incoming.settings?.boardHeight || 1000,
        backgroundColor: incoming.settings?.backgroundColor || '#000000',
      },
      studentLinks: Array.isArray(incoming.studentLinks)
        ? incoming.studentLinks
        : this.state.studentLinks,
      objects: nextObjects,
      tombstones: nextTombstones,
    };
  }

  mergePatch(patch) {
    const appliedUpserts = [];
    const appliedDeletes = [];
    let settingsChanged = false;

    if (Array.isArray(patch.deletes)) {
      for (const del of patch.deletes) {
        const id = typeof del === 'string' ? del : del?.id;
        if (!id) continue;
        this.state.tombstones[id] = {
          deletedAt: del?.deletedAt || Date.now(),
          version: del?.version || 1,
        };
        if (this.state.objects[id]) {
          delete this.state.objects[id];
          appliedDeletes.push(id);
        }
      }
    }

    if (Array.isArray(patch.upserts)) {
      for (const obj of patch.upserts) {
        if (!obj || !obj.id) continue;
        if (this.state.tombstones[obj.id]) continue;
        const existing = this.state.objects[obj.id];
        if (existing) {
          if (obj.version < existing.version) continue;
          if (
            obj.version === existing.version &&
            (obj.updatedAt || 0) <= (existing.updatedAt || 0)
          ) {
            continue;
          }
        }
        this.state.objects[obj.id] = obj;
        appliedUpserts.push(obj);
      }
    }

    if (patch.settings && typeof patch.settings === 'object') {
      const incomingVer = patch.settingsVersion || 0;
      if (incomingVer > (this.state.settingsVersion || 0)) {
        this.state.settings = {...this.state.settings, ...patch.settings};
        this.state.settingsVersion = incomingVer;
        settingsChanged = true;
      }
    }

    return {appliedUpserts, appliedDeletes, settingsChanged};
  }

  sendRaw(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  enqueueOrSend(payload) {
    if (this.sendRaw(payload)) {
      return;
    }
    this.pendingQueue.push(payload);
    if (this.pendingQueue.length > 250) {
      this.pendingQueue.shift();
    }
  }

  flushQueue() {
    if (!this.pendingQueue.length) return;
    const items = this.pendingQueue.splice(0, this.pendingQueue.length);
    for (const payload of items) {
      if (!this.sendRaw(payload)) {
        this.pendingQueue.unshift(payload);
        break;
      }
    }
  }

  commitLocalPatch({upserts = [], deletes = []}) {
    const normalizedUpserts = upserts
      .filter((o) => o && o.id && !this.state.tombstones[o.id])
      .map((o) => ({
        ...o,
        updatedBy: this.deviceId,
        updatedAt: Date.now(),
      }));

    const normalizedDeletes = deletes
      .map((d) => (typeof d === 'string' ? d : d?.id))
      .filter(Boolean);

    if (!normalizedUpserts.length && !normalizedDeletes.length) return;

    this.mergePatch({
      upserts: normalizedUpserts,
      deletes: normalizedDeletes,
    });

    if (this.status === 'connected') {
      this.setStatus('syncing', 'Синхронизация');
    }

    this.enqueueOrSend({
      type: 'patch:apply',
      upserts: normalizedUpserts,
      deletes: normalizedDeletes,
    });
  }

  updateSettings(partialSettings) {
    if (this.role !== 'admin') return;
    const nextVersion = (this.state.settingsVersion || 1) + 1;
    this.state.settings = {...this.state.settings, ...partialSettings};
    this.state.settingsVersion = nextVersion;

    this.enqueueOrSend({
      type: 'settings:update',
      settings: partialSettings,
      settingsVersion: nextVersion,
    });
  }

  setAnimationsPlaying(playing) {
    if (!this.canEdit()) return;
    const nextVal = Boolean(playing);
    const nextVersion = (this.state.settingsVersion || 1) + 1;
    this.state.settings = {...this.state.settings, animationsPlaying: nextVal};
    this.state.settingsVersion = nextVersion;

    this.enqueueOrSend({
      type: 'settings:update',
      settings: {animationsPlaying: nextVal},
      settingsVersion: nextVersion,
    });
  }

  clearBoard(backgroundColor = '#000000') {
    if (this.role !== 'admin') return;
    const targetBg =
      typeof backgroundColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(backgroundColor)
        ? backgroundColor
        : '#000000';
    const allIds = Object.keys(this.state.objects);
    for (const id of allIds) {
      this.state.tombstones[id] = {
        deletedAt: Date.now(),
        version: (this.state.objects[id]?.version || 1) + 1,
      };
      delete this.state.objects[id];
    }
    this.state.settings.backgroundColor = targetBg;
    this.enqueueOrSend({type: 'board:clear', backgroundColor: targetBg});
  }

  createStudentLink(label = '') {
    if (this.role !== 'admin') return;
    this.enqueueOrSend({type: 'link:create', label});
  }

  revokeStudentLink(token) {
    if (this.role !== 'admin') return;
    this.enqueueOrSend({type: 'link:revoke', token});
  }

  destroy() {
    this.closedIntentionally = true;
    this.stopPing();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    window.removeEventListener('online', this._onOnline);
    document.removeEventListener('visibilitychange', this._onVisibility);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
