/* ============================================================================
   Lantern Path — Guaranteed-Solvable Ribbon Rotation Logic (TypeScript)
   ============================================================================ */

export const DIR_N = 1;
export const DIR_E = 2;
export const DIR_S = 4;
export const DIR_W = 8;

const DIRS = [
	{ bit: DIR_N, opp: DIR_S, dr: -1, dc: 0 },
	{ bit: DIR_E, opp: DIR_W, dr: 0, dc: 1 },
	{ bit: DIR_S, opp: DIR_N, dr: 1, dc: 0 },
	{ bit: DIR_W, opp: DIR_E, dr: 0, dc: -1 }
] as const;

export type TileKind = 'empty' | 'start' | 'goal' | 'bud' | 'pipe';

export interface LanternTile {
	id: number;
	kind: TileKind;
	baseMask: number;
	rot: number;
	visualRot: number;
	fixed: boolean;
	lit: boolean;
	deco: string;
}

export interface LanternLevel {
	size: number;
	start: number;
	goal: number;
	buds: number[];
	tiles: LanternTile[];
}

function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function rotateMask(mask: number, steps: number): number {
	let m = mask & 15;
	const count = ((steps % 4) + 4) % 4;
	for (let i = 0; i < count; i++) {
		const n = m & DIR_N ? DIR_E : 0;
		const e = m & DIR_E ? DIR_S : 0;
		const s = m & DIR_S ? DIR_W : 0;
		const w = m & DIR_W ? DIR_N : 0;
		m = n | e | s | w;
	}
	return m;
}

export function buildPipePath(mask: number): string {
	const parts: string[] = [];
	if (mask & DIR_N) parts.push('M50 50 V0');
	if (mask & DIR_E) parts.push('M50 50 H100');
	if (mask & DIR_S) parts.push('M50 50 V100');
	if (mask & DIR_W) parts.push('M50 50 H0');
	return parts.join(' ');
}

export function generateLanternLevel(level: number): LanternLevel {
	const size = level <= 2 ? 4 : level <= 5 ? 5 : 6;
	const rng = mulberry32(level * 7919 + 1337);
	const total = size * size;
	const adj = new Int32Array(total);
	const visited = new Uint8Array(total);
	const parent = new Int16Array(total).fill(-1);
	const depth = new Int16Array(total);

	const start = 0;
	const stack = [start];
	visited[start] = 1;
	while (stack.length) {
		const cur = stack[stack.length - 1] ?? 0;
		const r = Math.floor(cur / size);
		const c = cur % size;
		const options: Array<{ bit: number; opp: number; ni: number }> = [];
		for (const d of DIRS) {
			const nr = r + d.dr;
			const nc = c + d.dc;
			if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
			const ni = nr * size + nc;
			if (!visited[ni]) options.push({ bit: d.bit, opp: d.opp, ni });
		}
		if (!options.length) {
			stack.pop();
			continue;
		}
		const pick = options[Math.floor(rng() * options.length)];
		if (!pick) continue;
		visited[pick.ni] = 1;
		parent[pick.ni] = cur;
		depth[pick.ni] = (depth[cur] ?? 0) + 1;
		adj[cur] = (adj[cur] ?? 0) | pick.bit;
		adj[pick.ni] = (adj[pick.ni] ?? 0) | pick.opp;
		stack.push(pick.ni);
	}

	let goal = total - 1;
	let maxD = -1;
	for (let i = 1; i < total; i++) {
		const d = depth[i] ?? 0;
		if (d > maxD) {
			maxD = d;
			goal = i;
		}
	}

	const leaves: number[] = [];
	for (let i = 1; i < total; i++) {
		if (i === goal) continue;
		const m = adj[i] ?? 0;
		const deg = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
		if (deg === 1) leaves.push(i);
	}
	for (let i = leaves.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		const tmp = leaves[i]!;
		leaves[i] = leaves[j]!;
		leaves[j] = tmp;
	}
	const budCount = Math.min(leaves.length, level === 1 ? 1 : size - 2);
	const buds = leaves.slice(0, budCount);

	const keep = new Uint8Array(total);
	keep[start] = 1;
	[goal, ...buds].forEach((target) => {
		let cur = target;
		while (cur !== -1 && !keep[cur]) {
			keep[cur] = 1;
			cur = parent[cur] ?? -1;
		}
	});

	const solvedMasks = new Array<number>(total).fill(0);
	for (let i = 0; i < total; i++) {
		if (!keep[i]) continue;
		const r = Math.floor(i / size);
		const c = i % size;
		let m = 0;
		for (const d of DIRS) {
			const nr = r + d.dr;
			const nc = c + d.dc;
			if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
			const ni = nr * size + nc;
			if (keep[ni] && ((adj[i] ?? 0) & d.bit)) m |= d.bit;
		}
		solvedMasks[i] = m;
	}

	const flowers = ['', '🌸', '🌼', '🍀', ''];
	const budSet = new Set(buds);
	const tiles: LanternTile[] = solvedMasks.map((solvedMask, idx) => {
		if (solvedMask === 0) {
			return {
				id: idx,
				kind: 'empty',
				baseMask: 0,
				rot: 0,
				visualRot: 0,
				fixed: true,
				lit: false,
				deco: flowers[(idx * 7 + level) % flowers.length] ?? ''
			};
		}
		const isStart = idx === start;
		const isGoal = idx === goal;
		const isBud = budSet.has(idx);
		let shuffle = 0;
		if (!isStart && solvedMask !== 15) {
			shuffle = Math.floor(rng() * 4);
			if (shuffle === 0 && rng() < 0.72) shuffle = 1 + Math.floor(rng() * 3);
		}
		return {
			id: idx,
			kind: isStart ? 'start' : isGoal ? 'goal' : isBud ? 'bud' : 'pipe',
			baseMask: solvedMask,
			rot: shuffle,
			visualRot: shuffle * 90,
			fixed: isStart,
			lit: false,
			deco: ''
		};
	});

	const levelData: LanternLevel = { size, start, goal, buds, tiles };
	propagateLanternLight(levelData);
	return levelData;
}

export function propagateLanternLight(levelData: LanternLevel): number {
	const { size, start, goal, buds, tiles } = levelData;
	for (const t of tiles) t.lit = false;

	const startTile = tiles[start];
	if (startTile) startTile.lit = true;
	const q = [start];
	while (q.length) {
		const cur = q.shift()!;
		const curTile = tiles[cur];
		if (!curTile) continue;
		const r = Math.floor(cur / size);
		const c = cur % size;
		const curMask = rotateMask(curTile.baseMask, curTile.rot);
		for (const d of DIRS) {
			if (!(curMask & d.bit)) continue;
			const nr = r + d.dr;
			const nc = c + d.dc;
			if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
			const ni = nr * size + nc;
			const nextTile = tiles[ni];
			if (!nextTile || nextTile.kind === 'empty' || nextTile.lit) continue;
			const nextMask = rotateMask(nextTile.baseMask, nextTile.rot);
			if (nextMask & d.opp) {
				nextTile.lit = true;
				q.push(ni);
			}
		}
	}

	let litCount = 0;
	for (const id of [goal, ...buds]) {
		if (tiles[id]?.lit) litCount++;
	}
	return litCount;
}
