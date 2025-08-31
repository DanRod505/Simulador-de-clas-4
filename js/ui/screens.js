import { qs, el, clear, showModal, nfmt } from './dom.js';
import { CLANS } from '../data/clans.js';
import { getState, newGame, nextTurn, saveState, resetState } from '../state.js';
import { TASKS, listIdleCharacters, assignTask, cancelTask } from '../systems/tasks.js';
import { applyEventChoice } from '../systems/events.js';
import { play, setVolume, setMuted, getVolume, isMuted } from '../systems/sfx.js';

export function render(){
  const root = qs('#app'); clear(root);
  const s = getState();
  if(!s){ renderStart(root); } else { renderDashboard(root, s); }
}

function pill(text){ return el('span',{ className:'badge', textContent:text }); }

function renderStart(root){
  const wrap = el('div', { className:'card' });
  const h = el('div', { className:'header' });
  const title = el('div', { className:'title' });
  title.append(el('img',{ src:'./assets/img/clans/uzumaki.png', alt:'' }));
  title.append(el('h1',{ textContent:'Simulador de Clãs — Naruto' }));
  h.append(title);
  wrap.append(h);

  wrap.append(el('p', { className:'small', textContent:'Escolha um clã para começar. Todos os assets estão locais e o jogo roda offline abrindo o index.html.' }));

  const grid = el('div',{ className:'clans' });
  for(const c of CLANS){
    const card = el('div',{ className:'card clan-card' });
    const head = el('div',{ className:'flex' });
    head.append(el('img',{ src:c.icon, alt:c.name }));
    const meta = el('div',{ className:'grow' });
    meta.append(el('h3',{ textContent:c.name }));
    meta.append(el('div',{ className:'small', textContent:c.description }));
    head.append(meta);
    card.append(head);
    card.append(el('hr',{ className:'sep' }));
    const bonuses = el('div',{ className:'chips' });
    bonuses.append(pill(`Política +${c.bonuses.politica}`));
    bonuses.append(pill(`Militar +${c.bonuses.militar}`));
    bonuses.append(pill(`Economia +${c.bonuses.economia}`));
    bonuses.append(pill(`Reputação +${c.bonuses.reputacao}`));
    card.append(bonuses);
    const choose = el('div',{ className:'controls', style:'margin-top:12px' });
    const btn = el('button',{ className:'btn accent', textContent:'Escolher este clã' });
    btn.addEventListener('click', ()=>{
      play('ui:click');
      newGame(c.key);
      render();
    });
    choose.append(btn);
    card.append(choose);
    grid.append(card);
  }
  wrap.append(grid);
  root.append(wrap);
}

function renderDashboard(root, s){
  const head = el('div',{ className:'header' });
  const title = el('div',{ className:'title' });
  title.append(el('img',{ src:s.playerClan.icon }));
  title.append(el('div',{ innerHTML:`<h2 style="margin:0">${s.playerClan.name}</h2><div class="small">Turno ${s.turno}</div>` }));
  head.append(title);

  const right = el('div',{ className:'controls' });

  // ---- Controle de Volume/Mute ----
  const volWrap = el('div',{ className:'volwrap' });
  const muteBtn = el('button',{
    className:'btn',
    textContent: isMuted() ? '🔇' : '🔊',
    title: isMuted() ? 'Desmutar' : 'Mutar'
  });
  muteBtn.addEventListener('click', ()=>{
    setMuted(!isMuted());
    if(!isMuted()) play('ui:click'); // feedback ao desmutar
    muteBtn.textContent = isMuted() ? '🔇' : '🔊';
    muteBtn.title = isMuted() ? 'Desmutar' : 'Mutar';
  });
  const vol = el('input',{ type:'range', min:'0', max:'100', value:String(Math.round(getVolume()*100)), className:'slider' });
  vol.addEventListener('input', ()=>{
    const v = parseInt(vol.value,10)/100;
    setMuted(false); // arrastar volume desmuta
    setVolume(v);
    muteBtn.textContent = isMuted() ? '🔇' : '🔊';
    muteBtn.title = isMuted() ? 'Desmutar' : 'Mutar';
  });
  volWrap.append(muteBtn, vol);
  right.append(volWrap);

  // ---- Botões padrão ----
  const btnNext = el('button',{ className:'btn accent', textContent:'Próximo turno' });
  btnNext.addEventListener('click', ()=>{
    play('ui:click');
    nextTurn();
    render();
    showEventIfAny();
    play('turn:next');
    flushSfxQueue();
  });
  const btnSave = el('button',{ className:'btn primary', textContent:'Salvar' });
  btnSave.addEventListener('click', ()=>{
    play('ui:click');
    saveState();
    alert('Jogo salvo no navegador.');
  });
  const btnNew = el('button',{ className:'btn danger', textContent:'Novo Jogo' });
  btnNew.addEventListener('click', ()=>{
    play('ui:click');
    if(confirm('Tem certeza que deseja iniciar um novo jogo?')){
      resetState(); render();
    }
  });
  right.append(btnNext, btnSave, btnNew);
  head.append(right);
  root.append(head);

  const kpis = el('div',{ className:'kpis' });
  const makeKpi = (label, value) => {
    const box = el('div',{ className:'kpi' });
    box.append(el('div',{ className:'label', textContent:label }));
    box.append(el('div',{ className:'value', textContent:nfmt(value) }));
    return box;
  };
  kpis.append(
    makeKpi('Política', s.recursos.politica),
    makeKpi('Militar', s.recursos.militar),
    makeKpi('Economia (fundos)', s.recursos.economia),
    makeKpi('Reputação', s.recursos.reputacao),
  );
  root.append(kpis);

  const grid = el('div',{ className:'grid grid-2', style:'margin-top:16px' });

  const pCard = el('div',{ className:'card' });
  pCard.append(el('div',{ className:'section-title', innerHTML:'<h3 style="margin:0">Personagens</h3>' }));
  const list = el('div',{ className:'list' });
  for(const c of s.personagens){
    const busy = s.tasks.some(t => t.characterId === c.id);
    const it = el('div',{ className:'item' });
    const left = el('div',{ className:'grow' });
    left.append(el('div',{ innerHTML:`<strong>${c.name}</strong> <span class="small">(${c.rank} • foco: ${c.focus})</span>` }));
    left.append(el('div',{ className:'small', textContent:`Atributos T:${c.stats.taijutsu} N:${c.stats.ninjutsu} E:${c.stats.estrategia} Dp:${c.stats.diplomacia}` }));
    it.append(left);
    it.append(el('span',{ className:'badge', textContent: busy ? 'Ocupado' : 'Livre' }));
    list.append(it);
  }
  pCard.append(list);
  grid.append(pCard);

  const tCard = el('div',{ className:'card' });
  const st = el('div',{ className:'section-title' });
  st.append(el('h3',{ textContent:'Tarefas' }));
  tCard.append(st);

  const form = el('div',{ className:'flex', style:'margin-bottom:8px' });
  const idle = listIdleCharacters(s);
  const selChar = el('select',{});
  for(const c of idle){ selChar.append(el('option',{ value:c.id, textContent:c.name })); }
  const selTask = el('select',{});
  for(const t of TASKS){ selTask.append(el('option',{ value:t.key, textContent:t.name })); }
  const btnAdd = el('button',{ className:'btn success', textContent:'Atribuir' });
  btnAdd.addEventListener('click', ()=>{
    play('ui:click');
    const cid = selChar.value;
    const tkey = selTask.value;
    try{
      assignTask(s, { characterId: cid, taskKey: tkey });
      play('task:assign');
      render();
    }catch(err){ alert(err.message); }
  });
  form.append(selChar, selTask, btnAdd);
  if(idle.length === 0){ form.append(el('span',{ className:'small', textContent:'Todos os personagens estão ocupados.' })); }
  tCard.append(form);

  const tlist = el('div',{ className:'list' });
  if(s.tasks.length === 0){
    tlist.append(el('div',{ className:'small', textContent:'Nenhuma tarefa em andamento.' }));
  }else{
    for(const t of s.tasks){
      const row = el('div',{ className:'item' });
      const tpl = TASKS.find(x => x.key === t.taskKey);
      const char = s.personagens.find(c => c.id === t.characterId);
      row.append(el('div',{ className:'grow', innerHTML:`<strong>${tpl?.name || t.taskKey}</strong> <span class="small">por ${char?.name || '???'}</span><div class="small">Restam ${t.remaining} turno(s)</div>` }));
      const cancel = el('button',{ className:'btn warn', textContent:'Cancelar' });
      cancel.addEventListener('click', ()=>{
        play('ui:click');
        cancelTask(s, t.id);
        play('task:cancel');
        render();
      });
      row.append(cancel);
      tlist.append(row);
    }
  }
  tCard.append(tlist);
  grid.append(tCard);

  const logCard = el('div',{ className:'card' });
  logCard.append(el('div',{ className:'section-title', innerHTML:'<h3 style="margin:0">Registro</h3>' }));
  const log = el('div',{ className:'log' });
  if(s.log.length === 0){
    log.append(el('p',{ className:'small', textContent:'Sem eventos por enquanto.' }));
  }else{
    for(const l of s.log){
      const p = el('p',{ textContent:`[T${l.t}] ${l.text}` });
      if(l.kind === 'event') p.classList.add('event');
      log.append(p);
    }
  }
  logCard.append(log);
  grid.append(logCard);

  root.append(grid);
  showEventIfAny();
}

function showEventIfAny(){
  const s = getState();
  if(!s?.pendingEvent) return;
  const ev = s.pendingEvent;
  play('event:open');
  const box = el('div',{});
  box.append(el('h3',{ textContent:ev.title }));
  box.append(el('p',{ textContent:ev.text }));
  const choices = el('div',{ className:'choices' });
  ev.choices.forEach((ch, i)=>{
    const btn = el('button',{ className:'btn primary', textContent:ch.label });
    btn.addEventListener('click', ()=>{
      applyEventChoice(s, i);
      render();
      modal.close();
    });
    choices.append(btn);
  });
  box.append(choices);
  const modal = showModal(box);
}

function flushSfxQueue(){
  const s = getState();
  if(!s?.sfxQueue || s.sfxQueue.length === 0) return;
  for(const tag of s.sfxQueue){ play(tag); }
  s.sfxQueue.length = 0;
}

export { showEventIfAny };
