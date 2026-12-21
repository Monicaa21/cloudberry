/* ============================================================================
   Cloudberry Store — Svelte 5 Rune Store + localStorage Persistence
   ============================================================================ */
import { cozyAudio } from './audio.ts';
import {
	STICKERS,
	type CozyState,
	type CozyStats,
	type GameId,
	type GardenPlot,
	type StickerId,
	type ThemeMode
} from './stickers.ts';

export interface ToastItem {
	id: number;
	title: string;
	subtitle: string;
	emoji?: string;
	stickerId?: StickerId;
}

// Tempat data yang disimpan di localStorage 
const STORAGE_KEY = 'cloudberry_corner_v1';

function makeEmptyPlots(): GardenPlot[] {
	const plots: GardenPlot[] = [];
	for (let i = 0; i < 18; i++) {
		if (i === 1) {
			plots.push({ plant: 'tulip', growth: 1.0, moisture: 0.9 });
		} else if (i === 7) {
			plots.push({ plant: 'chamomile', growth: 0.62, moisture: 0.75 });
		} else if (i === 14) {
			plots.push({ plant: 'lavender', growth: 0.36, moisture: 0.45 });
		} else {
			plots.push({ plant: null, growth: 0, moisture: 0.3 });
		}
	}
	return plots;
}

function defaultState(): CozyState {
	return {
		dewdrops: 16,
		theme: 'day',
		soundEnabled: true,
		activeGame: 'garden',
		stickers: [],
		stats: {
			planted: 0,
			watered: 0,
			harvested: 0,
			butterflies: 0,
			merges: 0,
			highestTier: 0,
			lanternWins: 0,
			totalDewdropsEarned: 16
		},
		garden: {
			skyMode: 'morning',
			plots: makeEmptyPlots(),
			decor: {
				lantern: false,
				bench: false,
				fountain: false
			}
		},
		berry: {
			best: 0
		},
		lantern: {
			level: 1
		}
	};
}

function loadState(): CozyState {
	const fallback = defaultState();
	if (typeof localStorage === 'undefined') return fallback;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return fallback;
		const parsed = JSON.parse(raw) as Partial<CozyState>;
		const plots =
			Array.isArray(parsed.garden?.plots) && parsed.garden.plots.length === 18
				? parsed.garden.plots
				: makeEmptyPlots();
		return {
			dewdrops: typeof parsed.dewdrops === 'number' ? parsed.dewdrops : fallback.dewdrops,
			theme: parsed.theme === 'dusk' ? 'dusk' : 'day',
			soundEnabled: parsed.soundEnabled !== false,
			activeGame:
				parsed.activeGame === 'berry' || parsed.activeGame === 'lantern'
					? parsed.activeGame
					: 'garden',
			stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
			stats: { ...fallback.stats, ...(parsed.stats ?? {}) },
			garden: {
				skyMode:
					parsed.garden?.skyMode === 'golden' || parsed.garden?.skyMode === 'dusk'
						? parsed.garden.skyMode
						: 'morning',
				plots,
				decor: { ...fallback.garden.decor, ...(parsed.garden?.decor ?? {}) }
			},
			berry: {
				best: typeof parsed.berry?.best === 'number' ? parsed.berry.best : 0
			},
			lantern: {
				level: typeof parsed.lantern?.level === 'number' && parsed.lantern.level >= 1 ? parsed.lantern.level : 1
			}
		};
	} catch {
		return fallback;
	}
}

const state = $state<CozyState>(defaultState());
const toasts = $state<ToastItem[]>([]);
let hydrated = false;
let toastId = 1;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const resetListeners = new Set<() => void>();

function applyState(next: CozyState): void {
	state.dewdrops = next.dewdrops;
	state.theme = next.theme;
	state.soundEnabled = next.soundEnabled;
	state.activeGame = next.activeGame;
	state.stickers.splice(0, state.stickers.length, ...next.stickers);
	Object.assign(state.stats, next.stats);
	state.garden.skyMode = next.garden.skyMode;
	state.garden.plots.splice(0, state.garden.plots.length, ...next.garden.plots);
	state.garden.decor.lantern = next.garden.decor.lantern;
	state.garden.decor.bench = next.garden.decor.bench;
	state.garden.decor.fountain = next.garden.decor.fountain;
	state.berry.best = next.berry.best;
	state.lantern.level = next.lantern.level;
}

function hydrate(): void {
	if (hydrated || typeof window === 'undefined') return;
	hydrated = true;
	applyState(loadState());
	cozyAudio.setEnabled(state.soundEnabled);
}

function saveNow(): void {
	if (typeof localStorage === 'undefined') return;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// Ignore quota or private-mode errors
	}
}

function scheduleSave(): void {
	if (saveTimer) return;
	saveTimer = setTimeout(() => {
		saveTimer = null;
		saveNow();
	}, 260);
}

function pushToast(item: Omit<ToastItem, 'id'>): void {
	const id = toastId++;
	toasts.push({ id, ...item });
	setTimeout(() => {
		const idx = toasts.findIndex((t) => t.id === id);
		if (idx !== -1) toasts.splice(idx, 1);
	}, 4100);
}

function checkStickers(): void {
	let unlockedAny = false;
	for (const sticker of STICKERS) {
		if (!state.stickers.includes(sticker.id) && sticker.check(state)) {
			state.stickers.push(sticker.id);
			unlockedAny = true;
			cozyAudio.playSticker();
			pushToast({
				title: `Sticker unlocked: ${sticker.title}`,
				subtitle: sticker.hint,
				stickerId: sticker.id
			});
		}
	}
	if (unlockedAny) saveNow();
}

export const cozyStore = {
	state,
	toasts,
	hydrate,
	saveNow,
	scheduleSave,
	pushToast,
	checkStickers,
	addDewdrops(amount: number): void {
		if (amount <= 0) return;
		state.dewdrops += amount;
		state.stats.totalDewdropsEarned += amount;
		scheduleSave();
		checkStickers();
	},
	spendDewdrops(amount: number): boolean {
		if (state.dewdrops < amount) return false;
		state.dewdrops -= amount;
		scheduleSave();
		return true;
	},
	bumpStat(key: keyof CozyStats, delta = 1): void {
		state.stats[key] += delta;
		scheduleSave();
		checkStickers();
	},
	setMaxStat(key: keyof CozyStats, val: number): void {
		if (val > state.stats[key]) {
			state.stats[key] = val;
			scheduleSave();
			checkStickers();
		}
	},
	setTheme(theme: ThemeMode): void {
		state.theme = theme;
		saveNow();
	},
	setSoundEnabled(flag: boolean): void {
		state.soundEnabled = Boolean(flag);
		cozyAudio.setEnabled(state.soundEnabled);
		saveNow();
	},
	setActiveGame(gameId: GameId): void {
		state.activeGame = gameId;
		scheduleSave();
	},
	onReset(fn: () => void): () => void {
		resetListeners.add(fn);
		return () => {
			resetListeners.delete(fn);
		};
	},
	resetAll(): void {
		const fresh = defaultState();
		applyState(fresh);
		cozyAudio.setEnabled(true);
		saveNow();
		resetListeners.forEach((fn) => fn());
	}
};
