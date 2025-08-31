import { CLANS } from './data/clans.js';
import { CHARACTERS } from './data/characters.js';
import { processEconomy, clampResources } from './systems/economy.js';
import { progressTasks } from './systems/tasks.js';
import { maybeRollEvent } from './systems/events.js';

let state = null;

export function getState(){ return state; }
export function setState(s){ state = s; }

export function newGame(clanKey){
  const clan = CLANS.find(c => c.key === clanKey) || CLANS[0];
  state = {
    version: 1,
    turno: 1,
    playerClan: clan,
    recursos: {
      politica: 10 + clan.bonuses.politica*2,
      militar: 10 + clan.bonuses.militar*2,
      economia: 25 + clan.bonuses.economia*3,
      reputacao: 10 + clan.bonuses.reputacao*2
    },
    personagens: (CHARACTERS[clan.key] || []).map(c => ({...c})),
    tasks: [],
    log: [],
    pendingEvent: null,
    sfxQueue: []
  };
  clampResources(state);
  saveState();
  return state;
}

const LS_KEY = 'naruto_clans_sim_state_v1';

export function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    state = parsed;
    clampResources(state);
    return state;
  }catch(err){
    console.warn('Falha ao carregar save:', err);
    return null;
  }
}

export function saveState(){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }
  catch(err){ console.warn('Falha ao salvar:', err); }
}

export function resetState(){
  localStorage.removeItem(LS_KEY);
  state = null;
}

export function nextTurn(){
  if(!state) return;
  state.turno += 1;
  progressTasks(state);
  processEconomy(state);
  maybeRollEvent(state);
  clampResources(state);
  saveState();
}
