import { DEFAULT_SETTINGS } from './data.js';
import { ITEM_IDS, ITEMS as ITEM_DATA, INVENTORY_CAPACITY, migrateLegacy } from './campaign.js';

const SAVE_KEY = 'cinq-save-v1';
const SETTINGS_KEY = 'cinq-settings-v1';
const ITEMS = ITEM_IDS;
const MEMORIES = new Set(['photo', 'cassette', 'drawing', 'clock', 'letter']);
const range = (value, min, max, fallback) => typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const list = (value, allowed) => Array.isArray(value) ? [...new Set(value.filter(item => allowed.has(item)))] : [];
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, data) => { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; } };
const clone = value => typeof globalThis.structuredClone === 'function' ? globalThis.structuredClone(value) : JSON.parse(JSON.stringify(value));

function settingsFrom(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const settings = { ...DEFAULT_SETTINGS };
  for (const [key, min, max] of [['master',0,100],['voices',0,100],['effects',0,100],['music',0,100],['brightness',20,90],['sensitivity',10,100],['fov',55,100]]) settings[key] = range(source[key], min, max, settings[key]);
  for (const key of ['motion', 'cameraShake', 'flash', 'subtitles']) if (typeof source[key] === 'boolean') settings[key] = source[key];
  if (['high','low'].includes(source.quality)) settings.quality = source.quality;
  if (['easy','normal','hard'].includes(source.difficulty)) settings.difficulty = source.difficulty;
  for (const key of ['forward','backward','left','right','leanLeft','leanRight']) if (typeof source[key] === 'string' && /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Numpad[0-9])$/.test(source[key])) settings[key] = source[key];
  return settings;
}

function saveFrom(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !Number.isInteger(value.chapter) || value.chapter < 1 || value.chapter > 8) return null;
  const flags = {};
  if (value.flags && typeof value.flags === 'object' && !Array.isArray(value.flags)) for (const [key, flag] of Object.entries(value.flags)) if (typeof flag === 'boolean' && /^(clock[0-4]|clocks|busComplete|chapter2Complete|recognizedElise|daughterRescued|prologueStarted|prologueSeen|prologueAwake|prologueComplete|openingStarted|openingSeen|openingAwake|openingComplete|houseEscaped|campaign|campaignHouse|legacyHouse|legacySchool|noteRead|planRead|cellarUnlocked|archiveSolved|cellarSolved|gardenUnlocked|bookshelfOpen|photoRestored|atticEntered|atticSolved|presenceHeard|mechanismSolved|truthKnown|finalUnlocked|diaryRead|truthRead|decodedRead|secretA|secretB|secretC|shared_[A-Za-z0-9]+)$/.test(key)) flags[key] = flag;
  if (migrateLegacy(value)) flags.legacyHouse=true;
  let position = null;
  if (value.position && [value.position.x,value.position.y,value.position.z].every(Number.isFinite) && Math.abs(value.position.x) <= 100 && value.position.z >= -140 && value.position.z <= 90 && value.position.y >= 0 && value.position.y <= 3) position = {x:value.position.x,y:value.position.y,z:value.position.z};
  const opened={},doors={},taken={};for(const [key,entry] of Object.entries(value.opened||{}))if(typeof entry==='boolean'&&/^[a-z0-9-]+$/.test(key))opened[key]=entry;for(const [key,entry] of Object.entries(value.doors||{}))if(typeof entry==='boolean'&&/^[a-z0-9-]+$/.test(key))doors[key]=entry;for(const [key,entry] of Object.entries(value.taken||{}))if(typeof entry==='boolean'&&/^[a-z0-9:-]+$/.test(key))taken[key]=entry;
  const collected=Array.isArray(value.collected)?[...new Set(value.collected.filter(id=>typeof id==='string'&&ITEMS.has(id)))]:[];
  const drops=Array.isArray(value.drops)?value.drops.filter(d=>d&&ITEMS.has(d.id)&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.abs(d.x)<=100&&d.z>=-140&&d.z<=90).slice(0,100):[];
  const ending=['good','alternative','secret','truth'].includes(value.ending)?value.ending:null;
  return { chapter:value.chapter, objective:typeof value.objective === 'string' ? value.objective.slice(0,240) : '', inventory:list(value.inventory,ITEMS).slice(0,INVENTORY_CAPACITY), memories:list(value.memories,MEMORIES), flags, opened, doors, taken, collected, drops, battery:range(value.battery,0,100,100), flashlight:value.flashlight===true, ending, position, playerYaw:range(value.playerYaw,-1e6,1e6,0), time:range(value.time,0,1e8,0), deaths:Math.floor(range(value.deaths,0,1e6,0)), busDistance:range(value.busDistance,0,10000,0), busSequence:Math.floor(range(value.busSequence,0,4,0)) };
}

export class State {
  constructor() {
    this.settings = settingsFrom(read(SETTINGS_KEY, {}));
    this.save = saveFrom(read(SAVE_KEY, null));
    this.listeners = new Set(); this.storageAvailable = true;
    this.reset();
    if (this.save) this.memories = [...this.save.memories];
  }
  reset() {
    this.chapter = 1; this.phase = 'menu'; this.objective = 'Attendre le bus à l’arrêt. Retrouver Élise.';
    this.inventory = []; this.memories = []; this.flags = {}; this.position = null; this.playerPosition = null; this.playerYaw = 0;
    this.opened={};this.doors={};this.taken={};this.collected=[];this.drops=[];this.battery=100;this.ending=null;
    this.time = 0; this.deaths = 0; this.paused = false; this.hidden = false; this.hidingSpot = null; this.peeking = false;
    this.flashlight = false; this.stamina = 100; this.fear = 0; this.busSpeed = 0; this.busDistance = 0; this.busSequence = 0; this.zone = null;
    this.emit();
  }
  newGame() { this.reset(); this.phase = 'opening'; this.flags.campaign=true; this.emit(); }
  load() {
    if (!this.save) return false;
    this.reset(); Object.assign(this, clone(this.save)); this.phase = this.chapter === 1 ? (this.flags.openingComplete?'house':this.flags.openingStarted?'opening':this.flags.prologueStarted&&!this.flags.prologueComplete?'prologue':'bus') : this.flags.legacySchool&&this.chapter===2?'school':(this.flags.campaign&&(this.flags.openingComplete||this.flags.campaignHouse))||this.flags.legacyHouse||this.chapter>=3 ? 'house' : 'school';
    this.paused = false; this.hidden = false; this.hidingSpot = null; this.peeking = false; this.stamina = 100; this.fear = 0; this.flashlight = this.save.flashlight===true&&this.inventory.includes('flashlight')&&this.battery>0;
    this.playerPosition = null; this.emit(); return true;
  }
  checkpoint() {
    this.save = { chapter:this.chapter, objective:this.objective, inventory:[...this.inventory], memories:[...this.memories], flags:{...this.flags}, opened:{...this.opened}, doors:{...this.doors}, taken:{...this.taken}, collected:[...this.collected], drops:clone(this.drops), battery:this.battery, flashlight:this.flashlight===true, ending:this.ending||null, position:this.position ? {x:this.position.x,y:this.position.y,z:this.position.z} : null, playerYaw:this.playerYaw, time:this.time, deaths:this.deaths, busDistance:this.busDistance, busSequence:this.busSequence };
    this.storageAvailable = write(SAVE_KEY, this.save); this.emit();
  }
  addMemory(id) { if (!MEMORIES.has(id) || this.memories.includes(id)) return false; this.memories.push(id); this.emit(); this.checkpoint(); return true; }
  addItem(id) { if (!ITEMS.has(id) || this.inventory.includes(id) || this.inventory.length >= INVENTORY_CAPACITY) return false; this.inventory.push(id); this.emit(); return true; }
  removeItem(id) { if(!this.inventory.includes(id))return false;this.inventory=this.inventory.filter(i=>i!==id);this.emit();return true; }
  collect(id) { if(!ITEMS.has(id)||this.collected.includes(id))return false;this.collected.push(id);this.emit();return true; }
  mark(flag) { if(this.flags[flag])return false;this.flags[flag]=true;this.emit();return true; }
  set(key, value) { this[key] = value; this.emit(); }
  setting(key, value) { const next = settingsFrom({...this.settings,[key]:value}); if (key in DEFAULT_SETTINGS) this.settings[key] = next[key]; this.storageAvailable = write(SETTINGS_KEY, this.settings); this.emit(); }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { for (const fn of this.listeners) fn(this); }
}
