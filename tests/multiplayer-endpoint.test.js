import test from 'node:test';
import assert from 'node:assert/strict';
import { MultiplayerClient, resolveMultiplayerUrl } from '../src/multiplayer.js';

const web = 'https://jeu.example/chapitres?test=1';
const native = 'capacitor://localhost/';

test('web multiplayer keeps using the current origin and upgrades HTTPS to WSS', () => {
  assert.equal(resolveMultiplayerUrl({ pageUrl: web }), 'wss://jeu.example/multiplayer');
  assert.equal(resolveMultiplayerUrl({ pageUrl: 'http://localhost:5173/une-page' }), 'ws://localhost:5173/multiplayer');
});

test('native multiplayer never guesses a server from the bundled app origin', () => {
  assert.throws(() => resolveMultiplayerUrl({ native: true, pageUrl: native }), /n’est pas configuré.*solo/i);
  assert.throws(() => resolveMultiplayerUrl({ native: true, configured: '  ', pageUrl: native }), /n’est pas configuré/i);
});

test('native multiplayer uses a configured secure endpoint and accepts a host root', () => {
  assert.equal(resolveMultiplayerUrl({ native: true, configured: 'wss://jeu.example/multiplayer', pageUrl: native }), 'wss://jeu.example/multiplayer');
  assert.equal(resolveMultiplayerUrl({ native: true, configured: 'https://jeu.example', pageUrl: native }), 'wss://jeu.example/multiplayer');
  assert.equal(resolveMultiplayerUrl({ native: true, configured: 'wss://jeu.example/rooms?version=1', pageUrl: native }), 'wss://jeu.example/rooms?version=1');
});

test('web configuration may override the origin but cannot mix insecure sockets into HTTPS', () => {
  assert.equal(resolveMultiplayerUrl({ configured: 'wss://jeu.example', pageUrl: web }), 'wss://jeu.example/multiplayer');
  assert.equal(resolveMultiplayerUrl({ configured: 'ws://localhost:5173', pageUrl: 'http://localhost:5173' }), 'ws://localhost:5173/multiplayer');
  assert.throws(() => resolveMultiplayerUrl({ configured: 'ws://jeu.example/multiplayer', pageUrl: web }), /sécurisée/i);
  assert.throws(() => resolveMultiplayerUrl({ native: true, configured: 'http://jeu.example', pageUrl: native }), /sécurisée/i);
});

test('malformed addresses, credentials and fragments are rejected explicitly', () => {
  for (const configured of ['pas-une-url', 'file:///multiplayer', 'capacitor://localhost/multiplayer', 'ftp://jeu.example']) assert.throws(() => resolveMultiplayerUrl({ native: true, configured, pageUrl: native }), /invalide/i);
  assert.throws(() => resolveMultiplayerUrl({ native: true, configured: 'wss://user:password@jeu.example', pageUrl: native }), /identifiants/i);
  assert.throws(() => resolveMultiplayerUrl({ native: true, configured: 'wss://jeu.example/multiplayer#partie', pageUrl: native }), /fragment/i);
});

class FakeSocket {
  static OPEN = 1;
  static instances = [];
  constructor(url) { this.url = url; this.readyState = 0; this.handlers = new Map(); this.sent = []; FakeSocket.instances.push(this); }
  addEventListener(type, handler) { this.handlers.set(type, handler); }
  emit(type, event = {}) { this.handlers.get(type)?.(event); }
  send(message) { this.sent.push(JSON.parse(message)); }
  close() { this.readyState = 3; this.emit('close'); }
}

test('the native client reports missing configuration without opening a socket and can retry', async () => {
  FakeSocket.instances = [];
  const client = new MultiplayerClient(null, null, { native: true, configured: '', pageUrl: native, Socket: FakeSocket });
  await assert.rejects(client.create('Thomas'), /n’est pas configuré/i);
  assert.equal(FakeSocket.instances.length, 0);
  assert.equal(client.connecting, null);
  client.configured = 'wss://jeu.example/multiplayer';
  const connecting = client.create('Thomas');
  const socket = FakeSocket.instances[0];
  assert.equal(socket.url, 'wss://jeu.example/multiplayer');
  socket.readyState = FakeSocket.OPEN;
  socket.emit('open');
  await connecting;
  assert.deepEqual(socket.sent, [{ type: 'create', name: 'Thomas' }]);
  assert.equal(client.connected, true);
  client.leave();
  assert.equal(client.connected, false);
});
