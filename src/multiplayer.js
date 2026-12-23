import { Capacitor } from '@capacitor/core';

export function resolveMultiplayerUrl({ native = false, configured = '', pageUrl } = {}) {
  const value = typeof configured === 'string' ? configured.trim() : '';
  if (!value) {
    if (native) throw new Error('Le multijoueur n’est pas configuré dans cette version iOS. Le mode solo reste disponible.');
    if (typeof pageUrl === 'string' && /^https?:/i.test(pageUrl)) {
      const page = new URL(pageUrl);
      const url = new URL('/multiplayer', page);
      url.protocol = page.protocol === 'https:' ? 'wss:' : 'ws:';
      return url.href;
    }
    throw new Error('Adresse multijoueur indisponible. Vérifiez la configuration du serveur.');
  }

  let url;
  try { url = new URL(value); } catch { throw new Error('Adresse multijoueur invalide. Utilisez une URL wss:// complète.'); }
  if (!['wss:', 'ws:', 'https:', 'http:'].includes(url.protocol)) throw new Error('Adresse multijoueur invalide. Utilisez une URL wss:// complète.');
  if (url.username || url.password) throw new Error('L’adresse multijoueur ne doit pas contenir d’identifiants.');
  if (url.hash) throw new Error('L’adresse multijoueur ne doit pas contenir de fragment (#).');
  if (url.protocol === 'https:') url.protocol = 'wss:';
  if (url.protocol === 'http:') url.protocol = 'ws:';
  if (url.protocol !== 'wss:' && (native || typeof pageUrl === 'string' && /^https:/i.test(pageUrl))) throw new Error('Le multijoueur nécessite une connexion sécurisée (wss://).');
  if (url.pathname === '/') url.pathname = '/multiplayer';
  return url.href;
}

export class MultiplayerClient {
  constructor(onRoom, onError, { native = Capacitor.isNativePlatform(), configured = import.meta.env?.VITE_MULTIPLAYER_URL, pageUrl = () => globalThis.location?.href, Socket = globalThis.WebSocket } = {}) {
    this.onRoom = onRoom; this.onError = onError; this.socket = null; this.room = null; this.playerId = null; this.pending = null; this.connected = false; this.offset = 0;
    this.native = native; this.configured = configured; this.pageUrl = pageUrl; this.Socket = Socket;
  }
  connect() {
    if (this.socket && this.socket.readyState === this.Socket?.OPEN) return Promise.resolve();
    if (this.connecting) return this.connecting;
    const request = new Promise((resolve, reject) => {
      let url, socket;
      try { url = resolveMultiplayerUrl({ native: this.native, configured: this.configured, pageUrl: typeof this.pageUrl === 'function' ? this.pageUrl() : this.pageUrl }); }
      catch (error) { reject(error); return; }
      try { socket = new this.Socket(url); }
      catch { reject(new Error('Connexion multijoueur indisponible.')); return; }
      this.socket = socket;
      const timeout = setTimeout(() => {
        if (socket.readyState !== this.Socket.OPEN) {
          try { socket.close(); } catch {}
          reject(new Error('Le serveur multijoueur ne répond pas.'));
        }
      }, 7000);
      socket.addEventListener('open', () => { clearTimeout(timeout); this.connected = true; resolve(); });
      socket.addEventListener('message', event => {
        let data;
        try { data = JSON.parse(event.data); } catch { return; }
        if (data.type === 'joined') { this.playerId = data.playerId; this.room = data.room; this.offset = (data.room.serverTime || Date.now()) - Date.now(); this.onRoom?.(data.room, true); }
        if (data.type === 'room') { this.room = data.room; this.onRoom?.(data.room, false); }
        if (data.type === 'event') this.onRoom?.(this.room, false, data);
        if (data.type === 'error') this.onError?.(data.message);
      });
      socket.addEventListener('error', () => { clearTimeout(timeout); if (this.socket !== socket) return; this.connected = false; reject(new Error('Connexion multijoueur indisponible.')); });
      socket.addEventListener('close', () => { clearTimeout(timeout); if (this.socket !== socket) return; this.connected = false; this.connecting = null; if (this.room) this.onError?.('Connexion interrompue. Revenez au menu pour rejoindre une nouvelle partie.'); });
    });
    this.connecting = request;
    request.then(() => { if (this.connecting === request) this.connecting = null; }, () => { if (this.connecting === request) this.connecting = null; });
    return request;
  }
  async create(name) { await this.connect(); this.send({ type: 'create', name }); }
  async join(code, name) { await this.connect(); this.send({ type: 'join', code, name }); }
  send(message) { if (this.socket && this.socket.readyState === this.Socket?.OPEN) { this.socket.send(JSON.stringify(message)); return true; } return false; }
  leave() { this.send({ type: 'leave' }); this.room = null; this.playerId = null; this.connected = false; const socket = this.socket; this.socket = null; this.connecting = null; socket?.close(); }
  get active() { return !!this.room && !!this.playerId; }
  get isHost() { return !!this.room && this.room.hostId === this.playerId; }
  get index() { return this.room?.players.find(p => p.id === this.playerId)?.index || 0; }
  get elapsed() { return this.room ? Math.max(0, (Date.now() + this.offset - this.room.stageAt) / 1000) : 0; }
}
