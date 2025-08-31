
// Tarefas possíveis e sua lógica de resolução.
export const TASKS = [
  { key:'treino', name:'Treino na Academia', dur:2, focus:'taijutsu', difficulty:55, effects:{ militar:+2, reputacao:+1 } },
  { key:'missao_d', name:'Missão D-Rank', dur:1, focus:'ninjutsu', difficulty:60, effects:{ economia:+6, reputacao:+1 } },
  { key:'diplomacia', name:'Diplomacia', dur:1, focus:'diplomacia', difficulty:58, effects:{ politica:+6, reputacao:+2 } },
  { key:'patrulha', name:'Patrulha', dur:1, focus:'taijutsu', difficulty:56, effects:{ militar:+6, reputacao:+1 } },
  { key:'espionagem', name:'Espionagem', dur:2, focus:'estrategia', difficulty:65, effects:{ politica:+3, militar:+3 } },
];

// Bônus por clã para cada tarefa (valor soma no score da checagem)
const CLAN_TASK_BONUS = {
  uchiha:   { missao_d: 8,  espionagem: 4 },
  hyuga:    { treino: 6,    patrulha: 6, diplomacia: 4 },
  nara:     { espionagem: 10, diplomacia: 6 },
  inuzuka:  { patrulha: 10, missao_d: 4 },

  // novos clãs
  yamanaka: { diplomacia: 10, espionagem: 5 },
  aburame:  { espionagem: 12, patrulha: 8 },
  uzumaki:  { treino: 8,    missao_d: 6 },
  akimichi: { treino: 10,   patrulha: 8 }
};

// Retorna o bônus do clã do jogador para a tarefa atual
function clanTaskBonus(state, tpl){
  const clanKey = state?.playerClan?.key;
  if(!clanKey || !tpl?.key) return 0;
  return CLAN_TASK_BONUS[clanKey]?.[tpl.key] ?? 0;
}


function getCharById(state, id){
  return state.personagens.find(c => c.id === id);
}

function getTaskTemplate(key){
  return TASKS.find(t => t.key === key);
}

export function listIdleCharacters(state){
  const busyIds = new Set(state.tasks.map(t => t.characterId));
  return state.personagens.filter(c => !busyIds.has(c.id));
}

export function assignTask(state, { characterId, taskKey }){
  const tpl = getTaskTemplate(taskKey);
  if(!tpl) throw new Error('Tarefa inválida');
  const char = getCharById(state, characterId);
  if(!char) throw new Error('Personagem inválido');
  const busy = state.tasks.some(t => t.characterId === characterId);
  if(busy) throw new Error('Personagem já ocupado');
  state.tasks.push({ id: `${taskKey}_${characterId}_${Date.now()}`, characterId, taskKey, remaining: tpl.dur, startedAt: state.turno });
  state.log.unshift({ t: state.turno, kind:'task-assign', text:`${char.name} iniciou ${tpl.name} (${tpl.dur} turno${tpl.dur>1?'s':''}).` });
}

export function cancelTask(state, taskId){
  const idx = state.tasks.findIndex(t => t.id === taskId);
  if(idx >= 0){
    const t = state.tasks[idx];
    const char = getCharById(state, t.characterId);
    state.tasks.splice(idx,1);
    state.log.unshift({ t: state.turno, kind:'task-cancel', text:`${char.name} teve a tarefa cancelada.` });
  }
}

function primaryStatFor(tpl){
  switch(tpl.focus){
    case 'taijutsu': return 'taijutsu';
    case 'ninjutsu': return 'ninjutsu';
    case 'diplomacia': return 'diplomacia';
    case 'estrategia': return 'estrategia';
    default: return 'taijutsu';
  }
}

export function progressTasks(state){
  // Avança 1 turno; tarefas que chegam a 0 resolvem.
  const finished = [];
  for(const t of state.tasks){
    t.remaining -= 1;
    if(t.remaining <= 0) finished.push(t.id);
  }
  for(const id of finished){
    resolveTask(state, id);
  }
  // Patrulhas constantes levemente aumentam o militar (efeito por turno)
  const patrolCount = state.tasks.filter(t => t.taskKey === 'patrulha').length;
  if(patrolCount > 0){
    state.recursos.militar += Math.min(3, patrolCount);
  }
}

function resolveTask(state, taskId){
  const idx = state.tasks.findIndex(t => t.id === taskId);
  if(idx < 0) return;
  const t = state.tasks[idx];
  const tpl = getTaskTemplate(t.taskKey);
  const char = state.personagens.find(c => c.id === t.characterId);

  // Checagem simples: atributo primário + bônus do clã + rolagem 1-100
  const statKey = primaryStatFor(tpl);
  const charBase = (char.stats?.[statKey] ?? 3);
  const clanBonus = (state.playerClan.bonuses?.militar ?? 1) + (state.playerClan.bonuses?.politica ?? 1);
  const roll = Math.floor(Math.random()*100) + 1;
 const clanTaskMod = clanTaskBonus(state, tpl);
const score = charBase*7 + clanBonus*3 + roll + clanTaskMod; // inclui bônus do clã por tarefa

  let outcome = 'falha';
  if(score >= tpl.difficulty + 45) outcome = 'sucesso';
  else if(score >= tpl.difficulty + 20) outcome = 'parcial';

  // Aplica efeitos
  const eff = tpl.effects || {};
  const apply = (k, v) => { if(typeof v === 'number') state.recursos[k] += v; };
  if(outcome === 'sucesso'){
    for(const k in eff) apply(k, eff[k]);
  }else if(outcome === 'parcial'){
    for(const k in eff) apply(k, Math.ceil(eff[k]/2));
  }else{
    // pequena penalidade de reputação em falha
    state.recursos.reputacao = Math.max(0, state.recursos.reputacao - 1);
  }

  state.log.unshift({
    t: state.turno,
    kind:'task-result',
    text:`${char.name} concluiu ${tpl.name}: ${outcome.toUpperCase()} (rolagem ${roll}${clanTaskMod ? `, bônus do clã +${clanTaskMod}` : ''}).`

  });

  state.tasks.splice(idx,1);
}
