import { loadState } from './state.js';
import { render } from './ui/screens.js';
import { loadBeatmap } from './systems/sfx.js';
import { BEATMAP } from './data/beatmap.js';

loadState();
loadBeatmap(BEATMAP);
render();
