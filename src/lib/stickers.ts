export type GameId = 'garden' | 'berry' | 'lantern';
export type StickerId =
	| 'first_sprout'
	| 'bloom_keeper'
	| 'butterfly_pal'
	| 'mochi_maker'
	| 'sweet_score'
	| 'pastel_tower'
	| 'warm_spark'
	| 'tea_time'
	| 'cozy_keeper';

export interface CozyStats {
	planted: number;
	watered: number;
	harvested: number;
	butterflies: number;
	merges: number;
	highestTier: number;
	lanternWins: number;
	totalDewdropsEarned: number;
}

export type PlantType = 'tulip' | 'chamomile' | 'lavender' | 'strawberry' | 'mushroom' | 'sakura';
export type SkyMode = 'morning' | 'golden' | 'dusk';
export type ThemeMode = 'day' | 'dusk';
export type DecorId = 'lantern' | 'bench' | 'fountain';

export interface GardenPlot {
	plant: PlantType | null;
	growth: number;
	moisture: number;
}

export interface CozyState {
	dewdrops: number;
	theme: ThemeMode;
	soundEnabled: boolean;
	activeGame: GameId;
	stickers: StickerId[];
	stats: CozyStats;
	garden: {
		skyMode: SkyMode;
		plots: GardenPlot[];
		decor: Record<DecorId, boolean>;
	};
	berry: {
		best: number;
	};
	lantern: {
		level: number;
	};
}

export interface StickerDef {
	id: StickerId;
	game: GameId;
	gameLabel: string;
	title: string;
	hint: string;
	tilt: string;
	check: (s: CozyState) => boolean;
}

export const STICKERS: StickerDef[] = [
	{
		id: 'first_sprout',
		game: 'garden',
		gameLabel: 'Dewdrop Garden',
		title: 'First Sprout',
		hint: 'Plant your first seed in Dewdrop Garden',
		tilt: '-2.5deg',
		check: (s) => s.stats.planted >= 1
	},
	{
		id: 'bloom_keeper',
		game: 'garden',
		gameLabel: 'Dewdrop Garden',
		title: 'Bloom Keeper',
		hint: 'Harvest 5 pastel blooms in the garden',
		tilt: '2deg',
		check: (s) => s.stats.harvested >= 5
	},
	{
		id: 'butterfly_pal',
		game: 'garden',
		gameLabel: 'Dewdrop Garden',
		title: 'Butterfly Friend',
		hint: 'Tap 3 fluttering butterflies or place a lantern',
		tilt: '-1.5deg',
		check: (s) => s.stats.butterflies >= 3 || s.garden.decor.lantern
	},
	{
		id: 'mochi_maker',
		game: 'berry',
		gameLabel: 'Berry Bowl',
		title: 'Mochi Maker',
		hint: 'Merge treats 5 times in Berry Bowl',
		tilt: '2.6deg',
		check: (s) => s.stats.merges >= 5
	},
	{
		id: 'sweet_score',
		game: 'berry',
		gameLabel: 'Berry Bowl',
		title: 'Honey Baker',
		hint: 'Reach 180 points in Berry Bowl',
		tilt: '-2.2deg',
		check: (s) => s.berry.best >= 180
	},
	{
		id: 'pastel_tower',
		game: 'berry',
		gameLabel: 'Berry Bowl',
		title: 'Sugar Cloud',
		hint: 'Craft a Honey Tart or higher treat',
		tilt: '1.8deg',
		check: (s) => s.stats.highestTier >= 4
	},
	{
		id: 'warm_spark',
		game: 'lantern',
		gameLabel: 'Lantern Path',
		title: 'Warm Spark',
		hint: 'Complete Level 1 of Lantern Path',
		tilt: '-2deg',
		check: (s) => s.stats.lanternWins >= 1
	},
	{
		id: 'tea_time',
		game: 'lantern',
		gameLabel: 'Lantern Path',
		title: 'Tea Time',
		hint: 'Solve 3 Lantern Path puzzles',
		tilt: '2.4deg',
		check: (s) => s.stats.lanternWins >= 3
	},
	{
		id: 'cozy_keeper',
		game: 'lantern',
		gameLabel: 'Lantern Path',
		title: 'Cozy Keeper',
		hint: 'Collect 60 total dewdrops across any game',
		tilt: '-1.2deg',
		check: (s) => s.stats.totalDewdropsEarned >= 60
	}
];
