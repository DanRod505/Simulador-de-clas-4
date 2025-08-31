
// Personagens iniciais por clã.
// Mantemos simples: nome, id, rank, foco, atributos (0-10)
export const CHARACTERS = {
  uchiha: [
    { id:'sasuke', name:'Sasuke Uchiha', rank:'Genin', focus:'ataque', stats:{ taijutsu:6, ninjutsu:7, genjutsu:4, estrategia:5, diplomacia:2 } },
    { id:'itachi_shadow', name:'Uchiha (apoiador)', rank:'Chunin', focus:'estratégia', stats:{ taijutsu:4, ninjutsu:5, genjutsu:5, estrategia:7, diplomacia:3 } }
  ],
  hyuga: [
    { id:'hinata', name:'Hinata Hyuga', rank:'Genin', focus:'suporte', stats:{ taijutsu:6, ninjutsu:5, genjutsu:2, estrategia:5, diplomacia:4 } },
    { id:'neji', name:'Neji Hyuga', rank:'Genin', focus:'ataque', stats:{ taijutsu:7, ninjutsu:5, genjutsu:2, estrategia:6, diplomacia:2 } }
  ],
  nara: [
    { id:'shikamaru', name:'Shikamaru Nara', rank:'Genin', focus:'estratégia', stats:{ taijutsu:3, ninjutsu:5, genjutsu:3, estrategia:9, diplomacia:5 } },
    { id:'nara_senior', name:'Nara (apoiador)', rank:'Chunin', focus:'admin', stats:{ taijutsu:3, ninjutsu:4, genjutsu:3, estrategia:7, diplomacia:5 } }
  ],
  inuzuka: [
    { id:'kiba', name:'Kiba Inuzuka', rank:'Genin', focus:'patrulha', stats:{ taijutsu:6, ninjutsu:4, genjutsu:1, estrategia:4, diplomacia:2 } },
    { id:'tsume', name:'Tsume Inuzuka', rank:'Chunin', focus:'liderança', stats:{ taijutsu:7, ninjutsu:5, genjutsu:1, estrategia:6, diplomacia:3 } }
  ],
    yamanaka: [
    {
      id:'ino',
      name:'Ino Yamanaka',
      rank:'Genin',
      focus:'diplomacia',
      stats:{ taijutsu:3, ninjutsu:5, genjutsu:4, estrategia:6, diplomacia:8 }
    },
    {
      id:'yamanaka_analyst',
      name:'Yamanaka (analista)',
      rank:'Chunin',
      focus:'estratégia',
      stats:{ taijutsu:3, ninjutsu:5, genjutsu:5, estrategia:7, diplomacia:6 }
    }
  ],

  aburame: [
    {
      id:'shino',
      name:'Shino Aburame',
      rank:'Genin',
      focus:'espionagem',
      stats:{ taijutsu:4, ninjutsu:6, genjutsu:2, estrategia:7, diplomacia:3 }
    },
    {
      id:'aburame_handler',
      name:'Aburame (manipulador)',
      rank:'Chunin',
      focus:'patrulha',
      stats:{ taijutsu:5, ninjutsu:6, genjutsu:2, estrategia:6, diplomacia:3 }
    }
  ],

  uzumaki: [
    {
      id:'naruto',
      name:'Naruto Uzumaki',
      rank:'Genin',
      focus:'ataque',
      stats:{ taijutsu:6, ninjutsu:6, genjutsu:1, estrategia:4, diplomacia:4 }
    },
    {
      id:'uzumaki_sealkeeper',
      name:'Uzumaki (selador)',
      rank:'Chunin',
      focus:'suporte',
      stats:{ taijutsu:4, ninjutsu:6, genjutsu:2, estrategia:6, diplomacia:5 }
    }
  ],

  akimichi: [
    {
      id:'choji',
      name:'Choji Akimichi',
      rank:'Genin',
      focus:'ataque',
      stats:{ taijutsu:7, ninjutsu:4, genjutsu:1, estrategia:4, diplomacia:4 }
    },
    {
      id:'akimichi_senior',
      name:'Akimichi (veterano)',
      rank:'Chunin',
      focus:'logística',
      stats:{ taijutsu:6, ninjutsu:4, genjutsu:1, estrategia:6, diplomacia:5 }
    }
  ],

};

