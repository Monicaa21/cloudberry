/* ============================================================================
   Dewdrop Garden — Cozy Pastel Canvas Garden Engine (TypeScript)
   ============================================================================ */
import { cozyAudio } from './audio.ts';
import { cozyStore } from './store.svelte.ts';
import type { DecorId, GardenPlot, PlantType, SkyMode } from './stickers.ts';

export const GARDEN_W = 960;
export const GARDEN_H = 540;
const COLS = 6;
const ROWS = 3;
const PLOT_W = 104;
const PLOT_H = 68;
const GAP_X = 16;
const GAP_Y = 18;
const GRID_W = COLS * PLOT_W + (COLS - 1) * GAP_X;
const GRID_X = (GARDEN_W - GRID_W) / 2;
const GRID_Y = 266;

export interface PlantMeta {
	id: PlantType;
	name: string;
	cost: number;
	reward: number;
	growSec: number;
	color: string;
	petalLight?: string;
	center?: string;
}

export const PLANTS: Record<PlantType, PlantMeta> = {
	tulip: {
		id: 'tulip',
		name: 'Tulip',
		cost: 0,
		reward: 6,
		growSec: 7.5,
		color: '#F39DB2',
		petalLight: '#FBD0DA'
	},
	chamomile: {
		id: 'chamomile',
		name: 'Daisy',
		cost: 0,
		reward: 5,
		growSec: 5.5,
		color: '#FFFDF6',
		center: '#F5C962'
	},
	lavender: {
		id: 'lavender',
		name: 'Lavender',
		cost: 4,
		reward: 12,
		growSec: 10.5,
		color: '#BFA8EE',
		petalLight: '#E2D6FA'
	},
	strawberry: {
		id: 'strawberry',
		name: 'Berry',
		cost: 6,
		reward: 16,
		growSec: 12.5,
		color: '#EE8699',
		petalLight: '#FCD5DD'
	},
	mushroom: {
		id: 'mushroom',
		name: 'Sun-Cap',
		cost: 8,
		reward: 22,
		growSec: 14,
		color: '#F2B68E',
		petalLight: '#FFF0D6'
	},
	sakura: {
		id: 'sakura',
		name: 'Sakura',
		cost: 12,
		reward: 32,
		growSec: 16.5,
		color: '#F6B8C9',
		petalLight: '#FFE4EC'
	}
};

export interface DecorMeta {
	id: DecorId;
	name: string;
	cost: number;
}

export const DECOR_ITEMS: DecorMeta[] = [
	{ id: 'lantern', name: 'Lanterns', cost: 10 },
	{ id: 'bench', name: 'Bench', cost: 14 },
	{ id: 'fountain', name: 'Teacup', cost: 18 }
];

interface SkyPalette {
	label: string;
	top: string;
	mid: string;
	low: string;
	hillBack: string;
	hillFront: string;
	sunX: number;
	sunY: number;
	sunColor: string;
	isDusk: boolean;
}

export const SKY_PALETTES: Record<SkyMode, SkyPalette> = {
	morning: {
		label: 'Morning',
		top: '#CDE5F7',
		mid: '#F9E7E2',
		low: '#FCF0CC',
		hillBack: '#C5DFC7',
		hillFront: '#B2D4B4',
		sunX: 775,
		sunY: 96,
		sunColor: '#FCE8A4',
		isDusk: false
	},
	golden: {
		label: 'Golden Hour',
		top: '#D8C5E8',
		mid: '#FBD5C3',
		low: '#FDE7B0',
		hillBack: '#C2D3B1',
		hillFront: '#ACC59D',
		sunX: 690,
		sunY: 164,
		sunColor: '#FFD889',
		isDusk: false
	},
	dusk: {
		label: 'Twilight',
		top: '#332E4D',
		mid: '#58486B',
		low: '#8D6E84',
		hillBack: '#485E5A',
		hillFront: '#3C504B',
		sunX: 785,
		sunY: 88,
		sunColor: '#FFF2C9',
		isDusk: true
	}
};

export const SKY_ORDER: SkyMode[] = ['morning', 'golden', 'dusk'];

export type GardenTool = 'water' | PlantType;

interface Particle {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	color: string;
	life: number;
	maxLife: number;
	kind: 'petal' | 'water' | 'spark';
	rot: number;
}

interface Popup {
	x: number;
	y: number;
	text: string;
	color: string;
	life: number;
	maxLife: number;
}

interface Butterfly {
	x: number;
	y: number;
	vx: number;
	vy: number;
	flap: number;
	colors: [string, string];
	scaredTimer: number;
}

interface Firefly {
	x: number;
	y: number;
	phase: number;
	spd: number;
}

interface Cloud {
	x: number;
	y: number;
	s: number;
	spd: number;
}

interface PlotRect {
	x: number;
	y: number;
	w: number;
	h: number;
	cx: number;
	cy: number;
}

export class DewdropGardenEngine {
	private canvas: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D;
	private onHint: (msg: string) => void;
	public selectedTool: GardenTool = 'water';
	public active = true;

	private hoverIndex = -1;
	private pointerX = GARDEN_W / 2;
	private pointerY = GARDEN_H / 2;
	private pointerInside = false;
	private time = 0;

	private bounce = new Float32Array(COLS * ROWS);
	private particles: Particle[] = [];
	private popups: Popup[] = [];
	private butterflies: Butterfly[] = [];
	private fireflies: Firefly[] = [];
	private clouds: Cloud[] = [
		{ x: 140, y: 80, s: 1.0, spd: 8 },
		{ x: 460, y: 112, s: 0.78, spd: 5.5 },
		{ x: 820, y: 140, s: 0.9, spd: 6.8 }
	];
	private bee = { x: 480, y: 270, targetPlot: 1, timer: 0 };

	constructor(canvas: HTMLCanvasElement, onHint: (msg: string) => void) {
		this.canvas = canvas;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Could not acquire 2D context for Dewdrop Garden');
		this.ctx = ctx;
		this.onHint = onHint;

		for (let i = 0; i < 3; i++) this.spawnButterfly();
		for (let i = 0; i < 16; i++) {
			this.fireflies.push({
				x: 60 + Math.random() * (GARDEN_W - 120),
				y: 120 + Math.random() * (GARDEN_H - 180),
				phase: Math.random() * Math.PI * 2,
				spd: 0.6 + Math.random() * 0.9
			});
		}

		this.resize();
		this.draw();
	}

	resize(): void {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		this.canvas.width = GARDEN_W * dpr;
		this.canvas.height = GARDEN_H * dpr;
		this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	toggleDecor(decorId: DecorId): void {
		const info = DECOR_ITEMS.find((d) => d.id === decorId);
		if (!info) return;
		const decor = cozyStore.state.garden.decor;
		if (decor[decorId]) {
			decor[decorId] = false;
			cozyStore.saveNow();
			this.onHint(`${info.name} tucked away for now — tap again to place back.`);
			return;
		}
		if (!cozyStore.spendDewdrops(info.cost)) {
			this.onHint(`Harvest a few blooms first — ${info.name} need ${info.cost} dewdrops.`);
			cozyAudio.playDrop();
			return;
		}
		decor[decorId] = true;
		cozyStore.saveNow();
		cozyStore.checkStickers();
		cozyAudio.playHarvest();
		this.onHint(`Placed ${info.name} in your cozy meadow!`);
		if (decorId === 'lantern') {
			this.emitBurst(130, 315, '#FFE596', 12, 'spark');
			this.emitBurst(830, 315, '#FFE596', 12, 'spark');
		} else if (decorId === 'bench') {
			this.emitBurst(480, 224, '#F5D9BC', 12, 'petal');
		} else {
			this.emitBurst(838, 424, '#A7D9F2', 14, 'water');
		}
	}

	cycleSky(): void {
		const idx = SKY_ORDER.indexOf(cozyStore.state.garden.skyMode);
		cozyStore.state.garden.skyMode = SKY_ORDER[(idx + 1) % SKY_ORDER.length] ?? 'morning';
		cozyStore.saveNow();
		cozyAudio.playChime(idx + 5);
	}

	handlePointerMove(clientX: number, clientY: number): void {
		const p = this.toLogical(clientX, clientY);
		this.pointerX = p.x;
		this.pointerY = p.y;
		this.pointerInside = true;
		this.hoverIndex = this.hitTestPlot(p.x, p.y);
	}

	handlePointerLeave(): void {
		this.pointerInside = false;
		this.hoverIndex = -1;
	}

	handlePointerDown(clientX: number, clientY: number): void {
		cozyAudio.unlock();
		const p = this.toLogical(clientX, clientY);

		for (const bf of this.butterflies) {
			if (Math.hypot(p.x - bf.x, p.y - bf.y) < 28 && bf.scaredTimer <= 0) {
				bf.scaredTimer = 1.6;
				bf.vx = (Math.random() < 0.5 ? -1 : 1) * 95;
				bf.vy = -58;
				this.emitBurst(bf.x, bf.y, '#FFE799', 8, 'spark');
				this.addPopup(bf.x, bf.y - 12, '+2 dew', '#6B4E62');
				cozyAudio.playButterfly();
				cozyStore.addDewdrops(2);
				cozyStore.bumpStat('butterflies', 1);
				return;
			}
		}

		const idx = this.hitTestPlot(p.x, p.y);
		if (idx === -1) return;

		const plot = cozyStore.state.garden.plots[idx];
		if (!plot) return;
		const rect = this.getPlotRect(idx);

		if (plot.plant && plot.growth >= 1) {
			const plantInfo = PLANTS[plot.plant];
			plot.plant = null;
			plot.growth = 0;
			plot.moisture = Math.max(0.25, plot.moisture - 0.2);
			this.bounce[idx] = 1.0;
			this.emitBurst(rect.cx, rect.cy - 12, plantInfo.color, 12, 'petal');
			this.emitBurst(rect.cx, rect.cy - 12, '#FFEBA0', 6, 'spark');
			this.addPopup(rect.cx, rect.cy - 24, `+${plantInfo.reward} dew`, '#4A3A47');
			cozyAudio.playHarvest();
			cozyStore.addDewdrops(plantInfo.reward);
			cozyStore.bumpStat('harvested', 1);
			this.onHint(`Harvested a cozy ${plantInfo.name} for +${plantInfo.reward} dewdrops!`);
			return;
		}

		if (this.selectedTool === 'water') {
			plot.moisture = 1.0;
			if (plot.plant) plot.growth = Math.min(1, plot.growth + 0.14);
			this.bounce[idx] = 0.72;
			this.emitBurst(rect.cx, rect.cy - 8, '#8AC9E9', 10, 'water');
			cozyAudio.playWater();
			cozyStore.bumpStat('watered', 1);
			cozyStore.scheduleSave();
			this.onHint(
				plot.plant ? "Watered! It's soaking up the sun." : 'Nice damp soil — pick a seed to plant!'
			);
			return;
		}

		if (plot.plant) {
			plot.moisture = 1.0;
			plot.growth = Math.min(1, plot.growth + 0.08);
			this.bounce[idx] = 0.65;
			this.emitBurst(rect.cx, rect.cy - 8, '#9AD0EC', 7, 'water');
			cozyAudio.playWater();
			cozyStore.scheduleSave();
			this.onHint('Growing nicely — click again once it sparkles to harvest.');
			return;
		}

		const plantInfo = PLANTS[this.selectedTool];
		if (plantInfo.cost > 0 && !cozyStore.spendDewdrops(plantInfo.cost)) {
			this.onHint(
				`Need ${plantInfo.cost} dewdrops for ${plantInfo.name} — Tulip & Daisy are always free!`
			);
			cozyAudio.playDrop();
			return;
		}
		plot.plant = plantInfo.id;
		plot.growth = 0.05;
		plot.moisture = Math.max(plot.moisture, 0.7);
		this.bounce[idx] = 0.9;
		this.emitBurst(rect.cx, rect.cy - 4, '#CFE3C8', 7, 'petal');
		cozyAudio.playPlant();
		cozyStore.bumpStat('planted', 1);
		cozyStore.scheduleSave();
		this.onHint(`Planted ${plantInfo.name}! Water it to help it bloom even faster.`);
	}

	update(dt: number): void {
		this.time += dt;
		const plots = cozyStore.state.garden.plots;

		let grownCount = 0;
		for (let i = 0; i < plots.length; i++) {
			const plot = plots[i];
			if (!plot) continue;
			const curBounce = this.bounce[i] ?? 0;
			if (curBounce > 0) this.bounce[i] = Math.max(0, curBounce - dt * 3.1);

			if (plot.plant) {
				const info = PLANTS[plot.plant];
				if (plot.growth < 1) {
					const speed = plot.moisture > 0.35 ? 1.0 : 0.42;
					plot.growth = Math.min(1, plot.growth + (dt / info.growSec) * speed);
					plot.moisture = Math.max(0.18, plot.moisture - dt * 0.022);
					if (plot.growth >= 1) {
						this.bounce[i] = 0.85;
						const r = this.getPlotRect(i);
						this.emitBurst(r.cx, r.cy - 12, '#FFF0A8', 6, 'spark');
					}
				} else {
					grownCount++;
					if (plot.plant === 'sakura' && this.active && Math.random() < dt * 0.6) {
						const r = this.getPlotRect(i);
						this.particles.push({
							x: r.cx + (Math.random() - 0.5) * 44,
							y: r.cy - 44,
							vx: 10 + Math.random() * 14,
							vy: 14 + Math.random() * 12,
							size: 4,
							color: '#F8C4D4',
							life: 1.8,
							maxLife: 1.8,
							kind: 'petal',
							rot: Math.random() * Math.PI
						});
					}
				}
			}
		}

		if (!this.active) return;

		for (const c of this.clouds) {
			c.x += c.spd * dt;
			if (c.x > GARDEN_W + 110) c.x = -110;
		}

		for (let i = this.particles.length - 1; i >= 0; i--) {
			const pt = this.particles[i];
			if (!pt) continue;
			pt.life -= dt;
			if (pt.life <= 0) {
				this.particles.splice(i, 1);
				continue;
			}
			pt.x += pt.vx * dt;
			pt.y += pt.vy * dt;
			pt.vy += (pt.kind === 'water' ? 190 : 32) * dt;
			pt.rot += dt * 2.4;
		}

		for (let i = this.popups.length - 1; i >= 0; i--) {
			const pop = this.popups[i];
			if (!pop) continue;
			pop.life -= dt;
			pop.y -= dt * 28;
			if (pop.life <= 0) this.popups.splice(i, 1);
		}

		const desiredBf = Math.min(5, 2 + Math.floor(grownCount / 2));
		if (this.butterflies.length < desiredBf && Math.random() < dt * 0.4) {
			this.spawnButterfly();
		}
		for (const bf of this.butterflies) {
			bf.flap += dt * (bf.scaredTimer > 0 ? 22 : 11);
			if (bf.scaredTimer > 0) {
				bf.scaredTimer -= dt;
				bf.x += bf.vx * dt;
				bf.y += bf.vy * dt;
				if (bf.scaredTimer <= 0) {
					bf.vx = (Math.random() < 0.5 ? 1 : -1) * 20;
					bf.vy = (Math.random() - 0.5) * 10;
				}
			} else {
				bf.vx += (Math.sin(this.time * 0.7 + bf.flap * 0.05) * 18 - bf.vx * 0.12) * dt;
				bf.vy += (Math.cos(this.time * 0.9 + bf.x * 0.01) * 16 - bf.vy * 0.18) * dt;
				bf.x += bf.vx * dt;
				bf.y += bf.vy * dt;
				if (bf.x < 50) bf.vx = Math.abs(bf.vx) + 12;
				if (bf.x > GARDEN_W - 50) bf.vx = -Math.abs(bf.vx) - 12;
				if (bf.y < 90) bf.vy = Math.abs(bf.vy) + 8;
				if (bf.y > GARDEN_H - 60) bf.vy = -Math.abs(bf.vy) - 8;
			}
		}

		this.bee.timer -= dt;
		if (this.bee.timer <= 0) {
			const candidates: number[] = [];
			for (let i = 0; i < plots.length; i++) {
				if (plots[i]?.plant) candidates.push(i);
			}
			this.bee.targetPlot = candidates.length
				? (candidates[Math.floor(Math.random() * candidates.length)] ?? 0)
				: Math.floor(Math.random() * plots.length);
			this.bee.timer = 3.2 + Math.random() * 2.5;
		}
		const tr = this.getPlotRect(this.bee.targetPlot);
		this.bee.x += (tr.cx + Math.sin(this.time * 3) * 18 - this.bee.x) * dt * 1.4;
		this.bee.y += (tr.cy - 24 + Math.cos(this.time * 4.2) * 8 - this.bee.y) * dt * 1.4;

		this.draw();
	}

	draw(): void {
		const ctx = this.ctx;
		const gardenState = cozyStore.state.garden;
		const sky = SKY_PALETTES[gardenState.skyMode];

		const g = ctx.createLinearGradient(0, 0, 0, 260);
		g.addColorStop(0, sky.top);
		g.addColorStop(0.62, sky.mid);
		g.addColorStop(1, sky.low);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, GARDEN_W, GARDEN_H);

		if (sky.isDusk) {
			ctx.fillStyle = '#FFF7DC';
			for (let i = 0; i < 24; i++) {
				const sx = (i * 137 + 42) % GARDEN_W;
				const sy = (i * 53 + 18) % 165;
				const tw = 0.45 + 0.5 * Math.sin(this.time * 2.2 + i);
				ctx.globalAlpha = tw;
				ctx.beginPath();
				ctx.arc(sx, sy, i % 3 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.globalAlpha = 1;
		}

		ctx.fillStyle = sky.isDusk ? 'rgba(255, 240, 200, 0.16)' : 'rgba(255, 244, 198, 0.35)';
		ctx.beginPath();
		ctx.arc(sky.sunX, sky.sunY, 54, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = sky.sunColor;
		ctx.beginPath();
		ctx.arc(sky.sunX, sky.sunY, 30, 0, Math.PI * 2);
		ctx.fill();
		if (sky.isDusk) {
			ctx.fillStyle = sky.top;
			ctx.beginPath();
			ctx.arc(sky.sunX + 11, sky.sunY - 6, 26, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.fillStyle = sky.isDusk ? 'rgba(218, 206, 232, 0.25)' : 'rgba(255, 253, 249, 0.86)';
		for (const c of this.clouds) {
			ctx.save();
			ctx.translate(c.x, c.y);
			ctx.scale(c.s, c.s);
			ctx.beginPath();
			ctx.arc(-22, 6, 16, 0, Math.PI * 2);
			ctx.arc(0, -4, 24, 0, Math.PI * 2);
			ctx.arc(24, 6, 17, 0, Math.PI * 2);
			ctx.roundRect(-28, 6, 62, 16, 8);
			ctx.fill();
			ctx.restore();
		}

		ctx.fillStyle = sky.hillBack;
		ctx.beginPath();
		ctx.moveTo(0, 205);
		ctx.quadraticCurveTo(210, 145, 430, 185);
		ctx.quadraticCurveTo(690, 222, GARDEN_W, 168);
		ctx.lineTo(GARDEN_W, GARDEN_H);
		ctx.lineTo(0, GARDEN_H);
		ctx.closePath();
		ctx.fill();

		this.drawMiniCottage(ctx, 118, 128, sky.isDusk);

		ctx.fillStyle = sky.hillFront;
		ctx.beginPath();
		ctx.moveTo(0, 232);
		ctx.quadraticCurveTo(260, 198, 520, 218);
		ctx.quadraticCurveTo(780, 234, GARDEN_W, 208);
		ctx.lineTo(GARDEN_W, GARDEN_H);
		ctx.lineTo(0, GARDEN_H);
		ctx.closePath();
		ctx.fill();

		ctx.fillStyle = sky.isDusk ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.22)';
		ctx.beginPath();
		ctx.roundRect(GRID_X - 24, GRID_Y - 18, GRID_W + 48, 3 * PLOT_H + 2 * GAP_Y + 38, 30);
		ctx.fill();

		this.drawFence(ctx, sky.isDusk);
		if (gardenState.decor.bench) this.drawBench(ctx, 480, 222, sky.isDusk);
		if (gardenState.decor.lantern) {
			this.drawLanternPost(ctx, 114, 340, sky.isDusk);
			this.drawLanternPost(ctx, 846, 340, sky.isDusk);
		}
		this.drawPond(ctx, 64, 444, sky.isDusk);
		if (gardenState.decor.fountain) this.drawFountain(ctx, 854, 434, sky.isDusk);

		for (let i = 0; i < gardenState.plots.length; i++) {
			const plot = gardenState.plots[i];
			if (plot) this.drawPlot(ctx, i, plot, sky.isDusk);
		}

		const tufts: Array<[number, number]> = [
			[205, 514],
			[320, 518],
			[625, 516],
			[745, 512],
			[295, 240],
			[670, 242]
		];
		for (let i = 0; i < tufts.length; i++) {
			const tuft = tufts[i];
			if (!tuft) continue;
			const sw = Math.sin(this.time * 2 + i) * 2.2;
			ctx.fillStyle = '#FFFDF6';
			ctx.beginPath();
			ctx.arc(tuft[0] + sw, tuft[1], 4, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#F5CB64';
			ctx.beginPath();
			ctx.arc(tuft[0] + sw, tuft[1], 1.8, 0, Math.PI * 2);
			ctx.fill();
		}

		this.drawBee(ctx, this.bee.x, this.bee.y);
		for (const bf of this.butterflies) this.drawButterfly(ctx, bf);

		if (sky.isDusk || gardenState.decor.lantern) {
			const alphaBase = sky.isDusk ? 0.9 : 0.35;
			for (const f of this.fireflies) {
				const fx = f.x + Math.sin(this.time * f.spd + f.phase) * 16;
				const fy = f.y + Math.cos(this.time * f.spd * 0.8 + f.phase) * 12;
				const pulse = 0.35 + 0.65 * Math.sin(this.time * 2.4 + f.phase);
				ctx.fillStyle = `rgba(255, 238, 152, ${alphaBase * pulse})`;
				ctx.beginPath();
				ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		for (const pt of this.particles) {
			const a = Math.max(0, pt.life / pt.maxLife);
			ctx.save();
			ctx.globalAlpha = a;
			ctx.translate(pt.x, pt.y);
			ctx.rotate(pt.rot);
			ctx.fillStyle = pt.color;
			if (pt.kind === 'water') {
				ctx.beginPath();
				ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
				ctx.fill();
			} else if (pt.kind === 'spark') {
				ctx.beginPath();
				ctx.moveTo(0, -pt.size);
				ctx.lineTo(pt.size * 0.35, -pt.size * 0.35);
				ctx.lineTo(pt.size, 0);
				ctx.lineTo(pt.size * 0.35, pt.size * 0.35);
				ctx.lineTo(0, pt.size);
				ctx.lineTo(-pt.size * 0.35, pt.size * 0.35);
				ctx.lineTo(-pt.size, 0);
				ctx.lineTo(-pt.size * 0.35, -pt.size * 0.35);
				ctx.closePath();
				ctx.fill();
			} else {
				ctx.beginPath();
				ctx.ellipse(0, 0, pt.size, pt.size * 0.58, 0, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();
		}

		ctx.font = '800 15px Nunito, sans-serif';
		ctx.textAlign = 'center';
		for (const pop of this.popups) {
			const a = Math.max(0, pop.life / pop.maxLife);
			ctx.save();
			ctx.globalAlpha = a;
			ctx.fillStyle = 'rgba(255, 253, 249, 0.9)';
			ctx.beginPath();
			ctx.roundRect(pop.x - 32, pop.y - 14, 64, 22, 11);
			ctx.fill();
			ctx.fillStyle = pop.color;
			ctx.fillText(pop.text, pop.x, pop.y + 2);
			ctx.restore();
		}

		if (this.pointerInside && this.hoverIndex !== -1 && this.selectedTool === 'water') {
			ctx.save();
			ctx.globalAlpha = 0.65;
			ctx.fillStyle = '#9ED3EF';
			ctx.beginPath();
			ctx.arc(this.pointerX, this.pointerY - 12, 5, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		}
	}

	private getPlotRect(index: number): PlotRect {
		const col = index % COLS;
		const row = Math.floor(index / COLS);
		const x = GRID_X + col * (PLOT_W + GAP_X);
		const y = GRID_Y + row * (PLOT_H + GAP_Y);
		return { x, y, w: PLOT_W, h: PLOT_H, cx: x + PLOT_W / 2, cy: y + PLOT_H / 2 };
	}

	private spawnButterfly(): void {
		const palettes: Array<[string, string]> = [
			['#F8BFD0', '#FCE5A2'],
			['#CBE4F9', '#E5DBFA'],
			['#FCE49D', '#F9C5D2']
		];
		const colors = palettes[Math.floor(Math.random() * palettes.length)] ?? ['#F8BFD0', '#FCE5A2'];
		this.butterflies.push({
			x: 80 + Math.random() * (GARDEN_W - 160),
			y: 130 + Math.random() * 290,
			vx: (Math.random() < 0.5 ? 1 : -1) * (18 + Math.random() * 16),
			vy: (Math.random() - 0.5) * 14,
			flap: Math.random() * Math.PI * 2,
			colors,
			scaredTimer: 0
		});
	}

	private emitBurst(
		x: number,
		y: number,
		color: string,
		count: number,
		kind: Particle['kind']
	): void {
		for (let i = 0; i < count; i++) {
			const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
			const spd = 28 + Math.random() * 68;
			this.particles.push({
				x,
				y,
				vx: Math.cos(ang) * spd,
				vy: Math.sin(ang) * spd - (kind === 'water' ? 50 : 28),
				size: kind === 'water' ? 3 + Math.random() * 2.5 : 4 + Math.random() * 3.5,
				color,
				life: 0.7 + Math.random() * 0.45,
				maxLife: 1.15,
				kind,
				rot: Math.random() * Math.PI * 2
			});
		}
	}

	private addPopup(x: number, y: number, text: string, color: string): void {
		this.popups.push({ x, y, text, color, life: 1.15, maxLife: 1.15 });
	}

	private toLogical(clientX: number, clientY: number): { x: number; y: number } {
		const rect = this.canvas.getBoundingClientRect();
		return {
			x: ((clientX - rect.left) / rect.width) * GARDEN_W,
			y: ((clientY - rect.top) / rect.height) * GARDEN_H
		};
	}

	private hitTestPlot(x: number, y: number): number {
		for (let i = 0; i < COLS * ROWS; i++) {
			const r = this.getPlotRect(i);
			if (x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 16 && y <= r.y + r.h + 4) return i;
		}
		return -1;
	}

	private drawMiniCottage(ctx: CanvasRenderingContext2D, x: number, y: number, isDusk: boolean): void {
		ctx.save();
		ctx.translate(x, y);
		ctx.fillStyle = isDusk ? '#EDE3DC' : '#FFF8EE';
		ctx.strokeStyle = '#8C6F73';
		ctx.lineWidth = 1.6;
		ctx.beginPath();
		ctx.roundRect(10, 26, 60, 44, 6);
		ctx.fill();
		ctx.stroke();

		ctx.fillStyle = isDusk ? '#B87E8F' : '#F1B3C0';
		ctx.beginPath();
		ctx.moveTo(2, 31);
		ctx.lineTo(40, 2);
		ctx.lineTo(78, 31);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();

		ctx.fillStyle = isDusk ? '#FFE184' : '#FCE9A8';
		ctx.beginPath();
		ctx.roundRect(18, 40, 12, 13, 3);
		ctx.roundRect(50, 40, 12, 13, 3);
		ctx.fill();
		ctx.stroke();

		ctx.fillStyle = '#C3D5E6';
		ctx.beginPath();
		ctx.roundRect(34, 46, 12, 24, [6, 6, 0, 0]);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}

	private drawFence(ctx: CanvasRenderingContext2D, isDusk: boolean): void {
		const y = 216;
		ctx.fillStyle = isDusk ? '#CBBEC2' : '#F9EFE4';
		ctx.strokeStyle = isDusk ? '#6C5B66' : '#C5AF9F';
		ctx.lineWidth = 1.4;
		ctx.fillRect(156, y + 12, 648, 7);
		ctx.fillRect(156, y + 26, 648, 7);
		for (let x = 160; x <= 796; x += 28) {
			ctx.beginPath();
			ctx.roundRect(x, y, 13, 42, [7, 7, 2, 2]);
			ctx.fill();
			ctx.stroke();
		}
	}

	private drawBench(ctx: CanvasRenderingContext2D, cx: number, cy: number, isDusk: boolean): void {
		ctx.save();
		ctx.translate(cx, cy);
		ctx.fillStyle = 'rgba(80, 96, 80, 0.22)';
		ctx.beginPath();
		ctx.ellipse(0, 26, 48, 7, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = isDusk ? '#D0B49F' : '#E8C9A8';
		ctx.strokeStyle = '#8C6D59';
		ctx.lineWidth = 1.6;
		ctx.beginPath();
		ctx.roundRect(-42, -6, 84, 15, 5);
		ctx.roundRect(-44, 10, 88, 10, 4);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#D6C8F4';
		ctx.beginPath();
		ctx.roundRect(-24, 2, 24, 11, 5);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}

	private drawLanternPost(ctx: CanvasRenderingContext2D, x: number, y: number, isDusk: boolean): void {
		ctx.save();
		ctx.translate(x, y);
		ctx.fillStyle = '#856E66';
		ctx.beginPath();
		ctx.roundRect(-4, -36, 8, 66, 3);
		ctx.fill();
		const halo = ctx.createRadialGradient(0, -40, 4, 0, -40, isDusk ? 64 : 38);
		halo.addColorStop(0, isDusk ? 'rgba(255, 224, 130, 0.65)' : 'rgba(255, 232, 150, 0.34)');
		halo.addColorStop(1, 'rgba(255, 224, 130, 0)');
		ctx.fillStyle = halo;
		ctx.beginPath();
		ctx.arc(0, -40, isDusk ? 64 : 38, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#FFE89A';
		ctx.strokeStyle = '#7D645B';
		ctx.lineWidth = 1.6;
		ctx.beginPath();
		ctx.roundRect(-12, -52, 24, 24, 6);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#7D645B';
		ctx.beginPath();
		ctx.moveTo(-16, -52);
		ctx.lineTo(0, -64);
		ctx.lineTo(16, -52);
		ctx.closePath();
		ctx.fill();
		ctx.restore();
	}

	private drawPond(ctx: CanvasRenderingContext2D, cx: number, cy: number, isDusk: boolean): void {
		ctx.save();
		ctx.translate(cx, cy);
		ctx.fillStyle = isDusk ? '#6886A0' : '#B6DDF0';
		ctx.strokeStyle = isDusk ? '#99B5CC' : '#EBF7FC';
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.ellipse(0, 0, 48, 28, -0.1, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		const r = 8 + ((this.time * 12) % 24);
		ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.6 - r / 38)})`;
		ctx.lineWidth = 1.6;
		ctx.beginPath();
		ctx.ellipse(-6, -2, r, r * 0.56, 0, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = '#8EC194';
		ctx.beginPath();
		ctx.arc(16, 4, 10, 0.3, Math.PI * 2 - 0.3);
		ctx.lineTo(16, 4);
		ctx.fill();
		ctx.fillStyle = '#F7C1D0';
		ctx.beginPath();
		ctx.arc(18, 2, 3.8, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}

	private drawFountain(ctx: CanvasRenderingContext2D, cx: number, cy: number, isDusk: boolean): void {
		ctx.save();
		ctx.translate(cx, cy);
		ctx.fillStyle = isDusk ? '#6987A3' : '#B7DEF2';
		ctx.strokeStyle = '#8FB5CE';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.ellipse(0, 12, 34, 14, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#FFFDF9';
		ctx.strokeStyle = '#AE8F9A';
		ctx.lineWidth = 1.8;
		ctx.beginPath();
		ctx.roundRect(-20, -14, 40, 26, [4, 4, 16, 16]);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(22, -2, 8, -Math.PI * 0.45, Math.PI * 0.45);
		ctx.stroke();
		const bob = Math.sin(this.time * 5) * 2.5;
		ctx.strokeStyle = '#88C7E8';
		ctx.lineWidth = 2.4;
		ctx.beginPath();
		ctx.moveTo(0, -14);
		ctx.lineTo(0, -28 + bob);
		ctx.moveTo(0, -26 + bob);
		ctx.quadraticCurveTo(-12, -32, -16, -12);
		ctx.moveTo(0, -26 + bob);
		ctx.quadraticCurveTo(12, -32, 16, -12);
		ctx.stroke();
		ctx.restore();
	}

	private drawPlot(
		ctx: CanvasRenderingContext2D,
		index: number,
		plot: GardenPlot,
		isDusk: boolean
	): void {
		const r = this.getPlotRect(index);
		const hovered = this.hoverIndex === index;
		const bounceOffset = Math.sin((this.bounce[index] ?? 0) * Math.PI) * 0.14;

		ctx.save();
		ctx.translate(r.cx, r.cy);
		ctx.scale(1 + bounceOffset, 1 - bounceOffset * 0.65);

		ctx.fillStyle = isDusk ? 'rgba(22, 18, 30, 0.35)' : 'rgba(92, 114, 88, 0.28)';
		ctx.beginPath();
		ctx.roundRect(-r.w / 2, -r.h / 2 + 6, r.w, r.h, 18);
		ctx.fill();

		ctx.fillStyle = hovered ? '#DFBA9D' : '#CFA485';
		ctx.strokeStyle = hovered ? '#FFF4D8' : '#9F775C';
		ctx.lineWidth = hovered ? 2.6 : 1.8;
		ctx.beginPath();
		ctx.roundRect(-r.w / 2, -r.h / 2, r.w, r.h, 18);
		ctx.fill();
		ctx.stroke();

		const damp = Math.max(0, Math.min(1, plot.moisture));
		ctx.fillStyle = damp > 0.45 ? '#87614C' : '#AB8368';
		ctx.beginPath();
		ctx.roundRect(-r.w / 2 + 6, -r.h / 2 + 6, r.w - 12, r.h - 14, 13);
		ctx.fill();

		ctx.fillStyle = 'rgba(65, 42, 30, 0.16)';
		ctx.beginPath();
		ctx.ellipse(-20, 4, 12, 5, 0, 0, Math.PI * 2);
		ctx.ellipse(20, 2, 11, 5, 0, 0, Math.PI * 2);
		ctx.fill();

		if (plot.plant) {
			this.drawPlant(ctx, plot.plant, plot.growth, isDusk);
			if (plot.growth < 1) {
				ctx.fillStyle = 'rgba(255, 250, 240, 0.55)';
				ctx.beginPath();
				ctx.roundRect(-24, r.h / 2 - 14, 48, 5, 3);
				ctx.fill();
				ctx.fillStyle = '#B3DDA8';
				ctx.beginPath();
				ctx.roundRect(-24, r.h / 2 - 14, 48 * plot.growth, 5, 3);
				ctx.fill();
			} else {
				const sp = 0.55 + 0.45 * Math.sin(this.time * 4 + index);
				ctx.fillStyle = `rgba(255, 242, 166, ${sp})`;
				ctx.beginPath();
				ctx.arc(28, -26, 4.2, 0, Math.PI * 2);
				ctx.arc(-26, -18, 2.8, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		ctx.restore();
	}

	private drawPlant(
		ctx: CanvasRenderingContext2D,
		type: PlantType,
		growth: number,
		isDusk: boolean
	): void {
		const sway = Math.sin(this.time * 2.2 + type.length) * (growth > 0.5 ? 2.8 : 1);
		ctx.save();
		ctx.translate(0, 6);

		if (growth < 0.25) {
			ctx.fillStyle = '#7D5844';
			ctx.beginPath();
			ctx.ellipse(0, 2, 12, 6, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#D8E5B8';
			ctx.beginPath();
			ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
			return;
		}

		if (growth < 0.58) {
			ctx.strokeStyle = '#6FA276';
			ctx.lineWidth = 3.2;
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(0, 2);
			ctx.quadraticCurveTo(sway * 0.5, -8, sway, -14);
			ctx.stroke();
			ctx.fillStyle = '#95C996';
			ctx.beginPath();
			ctx.ellipse(sway - 7, -14, 7, 4, -0.45, 0, Math.PI * 2);
			ctx.ellipse(sway + 7, -14, 7, 4, 0.45, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
			return;
		}

		const scale = growth >= 1 ? 1.0 : 0.72 + (growth - 0.58) * 0.5;
		ctx.scale(scale, scale);

		if (type === 'tulip') {
			ctx.strokeStyle = '#6DA075';
			ctx.lineWidth = 4;
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(0, 4);
			ctx.quadraticCurveTo(sway * 0.4, -14, sway, -28);
			ctx.stroke();
			ctx.fillStyle = '#8DC293';
			ctx.beginPath();
			ctx.ellipse(-9, -6, 9, 4.5, -0.7, 0, Math.PI * 2);
			ctx.ellipse(9, -6, 9, 4.5, 0.7, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#F39DB2';
			ctx.beginPath();
			ctx.moveTo(sway - 12, -26);
			ctx.quadraticCurveTo(sway - 14, -44, sway - 5, -39);
			ctx.lineTo(sway, -45);
			ctx.lineTo(sway + 5, -39);
			ctx.quadraticCurveTo(sway + 14, -44, sway + 12, -26);
			ctx.quadraticCurveTo(sway, -18, sway - 12, -26);
			ctx.fill();
		} else if (type === 'chamomile') {
			ctx.strokeStyle = '#6DA075';
			ctx.lineWidth = 3.8;
			ctx.beginPath();
			ctx.moveTo(0, 4);
			ctx.lineTo(sway, -28);
			ctx.stroke();
			for (let p = 0; p < 7; p++) {
				const ang = (Math.PI * 2 * p) / 7;
				ctx.fillStyle = '#FFFDF6';
				ctx.beginPath();
				ctx.ellipse(
					sway + Math.cos(ang) * 9,
					-29 + Math.sin(ang) * 9,
					6,
					4.2,
					ang,
					0,
					Math.PI * 2
				);
				ctx.fill();
			}
			ctx.fillStyle = '#F5C962';
			ctx.beginPath();
			ctx.arc(sway, -29, 6, 0, Math.PI * 2);
			ctx.fill();
		} else if (type === 'lavender') {
			[-10, 0, 10].forEach((ox, idx) => {
				const s = sway * (0.7 + idx * 0.2);
				ctx.strokeStyle = '#76A47E';
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.moveTo(ox * 0.5, 4);
				ctx.lineTo(ox + s, -30);
				ctx.stroke();
				for (let b = 0; b < 4; b++) {
					ctx.fillStyle = b % 2 === 0 ? '#BFA8EE' : '#D6C5F8';
					ctx.beginPath();
					ctx.ellipse(ox + s, -16 - b * 6, 4.8, 3.8, 0, 0, Math.PI * 2);
					ctx.fill();
				}
			});
		} else if (type === 'strawberry') {
			ctx.fillStyle = '#7BB484';
			ctx.beginPath();
			ctx.arc(-10, -10, 11, 0, Math.PI * 2);
			ctx.arc(10, -10, 11, 0, Math.PI * 2);
			ctx.arc(0, -17, 12, 0, Math.PI * 2);
			ctx.fill();
			(
				[
					[-8, -6],
					[9, -9],
					[1, -18]
				] as Array<[number, number]>
			).forEach(([bx, by]) => {
				ctx.fillStyle = '#EE8298';
				ctx.beginPath();
				ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = '#FFF4D0';
				ctx.beginPath();
				ctx.arc(bx - 1.5, by - 1, 1, 0, Math.PI * 2);
				ctx.arc(bx + 2, by + 1, 1, 0, Math.PI * 2);
				ctx.fill();
			});
		} else if (type === 'mushroom') {
			if (isDusk && growth >= 1) {
				ctx.fillStyle = 'rgba(255, 226, 152, 0.34)';
				ctx.beginPath();
				ctx.arc(0, -22, 28, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.fillStyle = '#FBF0E2';
			ctx.strokeStyle = '#9C7A68';
			ctx.lineWidth = 1.6;
			ctx.beginPath();
			ctx.roundRect(-8, -19, 16, 23, 6);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = isDusk ? '#FFD59B' : '#F2B68E';
			ctx.beginPath();
			ctx.arc(0, -18, 21, Math.PI, 0);
			ctx.quadraticCurveTo(0, -10, -21, -18);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = '#FFF6E3';
			ctx.beginPath();
			ctx.arc(-8, -28, 3.8, 0, Math.PI * 2);
			ctx.arc(6, -30, 3.1, 0, Math.PI * 2);
			ctx.arc(10, -22, 2.2, 0, Math.PI * 2);
			ctx.fill();
		} else {
			ctx.fillStyle = '#9B7465';
			ctx.beginPath();
			ctx.roundRect(-5.5, -24, 11, 28, 4);
			ctx.fill();
			ctx.fillStyle = '#F6B8C9';
			ctx.beginPath();
			ctx.arc(sway, -34, 19, 0, Math.PI * 2);
			ctx.arc(sway - 15, -26, 13, 0, Math.PI * 2);
			ctx.arc(sway + 15, -27, 13, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = '#FFE2EB';
			ctx.beginPath();
			ctx.arc(sway - 6, -39, 8, 0, Math.PI * 2);
			ctx.arc(sway + 9, -31, 6, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.restore();
	}

	private drawButterfly(ctx: CanvasRenderingContext2D, bf: Butterfly): void {
		const wing = 0.35 + Math.abs(Math.sin(bf.flap)) * 0.78;
		ctx.save();
		ctx.translate(bf.x, bf.y);
		ctx.rotate(bf.vx * 0.008);
		ctx.fillStyle = bf.colors[0];
		ctx.beginPath();
		ctx.ellipse(-6 * wing, -3, 8 * wing, 5.5, -0.35, 0, Math.PI * 2);
		ctx.ellipse(6 * wing, -3, 8 * wing, 5.5, 0.35, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = bf.colors[1];
		ctx.beginPath();
		ctx.ellipse(-5 * wing, 4, 5.5 * wing, 4, 0.3, 0, Math.PI * 2);
		ctx.ellipse(5 * wing, 4, 5.5 * wing, 4, -0.3, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#5B4854';
		ctx.beginPath();
		ctx.ellipse(0, 1, 1.8, 6, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}

	private drawBee(ctx: CanvasRenderingContext2D, x: number, y: number): void {
		ctx.save();
		ctx.translate(x, y);
		ctx.fillStyle = 'rgba(255,255,255,0.82)';
		ctx.beginPath();
		ctx.ellipse(-2, -6, 5, 3, -0.4, 0, Math.PI * 2);
		ctx.ellipse(3, -6, 5, 3, 0.4, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#FAD76E';
		ctx.beginPath();
		ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#53424B';
		ctx.fillRect(-3, -4.5, 2.2, 9);
		ctx.fillRect(1.5, -4, 2.2, 8);
		ctx.restore();
	}
}
