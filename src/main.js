import './style.css';
import './campaign.css';
import './native.css';
import { Capacitor } from '@capacitor/core';
import { State } from './state.js';
import { Game } from './game.js';
import { APP_BASE_URL } from './base-url.js';

if (Capacitor.getPlatform() === 'ios') document.documentElement.classList.add('native-ios');
// Image du menu sous la bonne adresse, y compris sur GitHub Pages (/horror-game/).
document.documentElement.style.setProperty('--cinq-menu-art', `url("${APP_BASE_URL}assets/val-brume-menu.jpg")`);
// Version web gratuite : mise en cache pour rouvrir sans connexion (Safari iPhone).
if (Capacitor.getPlatform() === 'web' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register(`${APP_BASE_URL}sw.js`).catch(() => {}));
}
const state = new State();
const game = new Game(state);
if (import.meta.env.DEV) window.__CINQ__ = { game, state, world: game.world, ai: game.ai };
