import './style.css';
import './campaign.css';
import './native.css';
import { Capacitor } from '@capacitor/core';
import { State } from './state.js';
import { Game } from './game.js';

if (Capacitor.getPlatform() === 'ios') document.documentElement.classList.add('native-ios');
const state = new State();
const game = new Game(state);
if (import.meta.env.DEV) window.__CINQ__ = { game, state, world: game.world, ai: game.ai };
