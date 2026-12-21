/* ============================================================================
   Berry Bowl — Soft Pastel Kawaii Physics Merge Engine (TypeScript)
   ============================================================================ */
import { cozyAudio } from './audio.ts';
import { cozyStore } from './store.svelte.ts';

export const BERRY_W = 520;
export const BERRY_H = 580;
const BOWL_LEFT = 54;
const BOWL_RIGHT = 466;
const BOWL_BOTTOM = 526;
const BOWL_TOP = 132;
const CORNER_R = 40;
const DANGER_Y = 178;
const GRAVITY = 880;
const SUBSTEPS = 6;

export interface TreatDef {
	name: string;
	r: number;
	fill: string;
	stroke: string;
	blush: string;
	pts: number;
}

export const TREATS: TreatDef[] = [
	{ name: 'Blueberry', r: 19, fill: '#A7C0F2', stroke: '#6982BA', blush: '#879CE0', pts: 2 },
	{ name: 'Strawberry', r: 26, fill: '#F4A4B6', stroke: '#BE6B80', blush: '#E87A96', pts: 4 },
	{ name: 'Peach', r: 34, fill: '#F9C5A4', stroke: '#C28664', blush: '#EF9E84', pts: 8 },
	{ name: 'Matcha Mochi', r: 42, fill: '#B5DFB9', stroke: '#71A178', blush: '#E89EAF', pts: 16 },
	{ name: 'Honey Tart', r: 51, fill: '#F9DE92', stroke: '#C59D54', blush: '#F2A98E', pts: 32 },
	{ name: 'Taro Bun', r: 61, fill: '#CEBBF4', stroke: '#8C76BC', blush: '#F0A2BA', pts: 64 },
	{ name: 'Cream Puff', r: 72, fill: '#FCE4EE', stroke: '#C295A8', blush: '#F39DB4', pts: 128 },
	{ name: 'Cloudberry Cake', r: 83, fill: '#F19BB6', stroke: '#B55F7C', blush: '#FCE5A2', pts: 256 }
];

export interface BerrySnapshot {
	score: number;
	combo: number;
	upcomingTier: number;
	gameOver: boolean;
	finalScore: number;
	finalDews: number;
}

interface Ball {
	id: number;
	tier: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	r: number;
	angle: number;
	vAngle: number;
	age: number;
	squash: number;
	removed: boolean;
}

interface MergeParticle {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	color: string;
	life: number;
	maxLife: number;
}

interface ScorePopup {
	x: number;
	y: number;
	text: string;
	life: number;
	maxLife: number;
}

function drawTreat(
	ctx: CanvasRenderingContext2D,
	tier: number,
	x: number,
	y: number,
	r: number,
	angle = 0,
	scaleX = 1,
	scaleY = 1
): void {
	const t = TREATS[tier];
	if (!t) return;
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(angle);
	ctx.scale(scaleX, scaleY);

	ctx.fillStyle = t.fill;
	ctx.strokeStyle = t.stroke;
	ctx.lineWidth = Math.max(2, r * 0.065);
	ctx.beginPath();
	ctx.arc(0, 0, r, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
	ctx.beginPath();
	ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.28, r * 0.16, -0.55, 0, Math.PI * 2);
	ctx.fill();

	if (tier === 0) {
		ctx.fillStyle = '#6982BA';
		ctx.beginPath();
		ctx.ellipse(0, -r * 0.78, r * 0.26, r * 0.13, 0, 0, Math.PI * 2);
		ctx.fill();
	} else if (tier === 1) {
		ctx.fillStyle = '#85BA8B';
		ctx.beginPath();
		ctx.ellipse(-r * 0.22, -r * 0.88, r * 0.24, r * 0.14, -0.4, 0, Math.PI * 2);
		ctx.ellipse(r * 0.22, -r * 0.88, r * 0.24, r * 0.14, 0.4, 0, Math.PI * 2);
		ctx.fill();
	} else if (tier === 2) {
		ctx.fillStyle = '#91C394';
		ctx.beginPath();
		ctx.ellipse(r * 0.18, -r * 0.92, r * 0.28, r * 0.13, -0.35, 0, Math.PI * 2);
		ctx.fill();
	} else if (tier === 3) {
		ctx.fillStyle = 'rgba(255, 253, 245, 0.35)';
		ctx.beginPath();
		ctx.ellipse(0, -r * 0.1, r * 0.72, r * 0.56, 0, 0, Math.PI * 2);
		ctx.fill();
	} else if (tier === 4) {
		ctx.strokeStyle = '#E8B761';
		ctx.lineWidth = r * 0.12;
		ctx.setLineDash([r * 0.22, r * 0.16]);
		ctx.beginPath();
		ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
		ctx.stroke();
		ctx.setLineDash([]);
	} else if (tier === 5) {
		ctx.strokeStyle = 'rgba(255,255,255,0.52)';
		ctx.lineWidth = r * 0.08;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.arc(0, -r * 0.56, r * 0.24, Math.PI * 0.15, Math.PI * 1.15);
		ctx.stroke();
	} else if (tier === 6) {
		ctx.fillStyle = '#FFFDF9';
		ctx.beginPath();
		ctx.arc(-r * 0.2, -r * 0.8, r * 0.2, 0, Math.PI * 2);
		ctx.arc(0, -r * 0.88, r * 0.24, 0, Math.PI * 2);
		ctx.arc(r * 0.2, -r * 0.8, r * 0.2, 0, Math.PI * 2);
		ctx.fill();
	} else {
		ctx.fillStyle = '#FFFDF9';
		ctx.beginPath();
		ctx.arc(-r * 0.42, -r * 0.58, r * 0.22, 0, Math.PI * 2);
		ctx.arc(0, -r * 0.66, r * 0.26, 0, Math.PI * 2);
		ctx.arc(r * 0.42, -r * 0.58, r * 0.22, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#F7CF63';
		ctx.beginPath();
		ctx.arc(0, -r * 0.86, r * 0.14, 0, Math.PI * 2);
		ctx.fill();
	}

	const eyeX = r * 0.28;
	const eyeY = r * 0.04;
	const eyeR = Math.max(1.8, r * 0.095);

	ctx.fillStyle = '#4A3A47';
	if (tier === 3 || tier === 6) {
		ctx.strokeStyle = '#4A3A47';
		ctx.lineWidth = Math.max(1.6, r * 0.065);
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.arc(-eyeX, eyeY, eyeR * 1.1, Math.PI * 0.1, Math.PI * 0.9);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(eyeX, eyeY, eyeR * 1.1, Math.PI * 0.1, Math.PI * 0.9);
		ctx.stroke();
	} else {
		ctx.beginPath();
		ctx.arc(-eyeX, eyeY, eyeR, 0, Math.PI * 2);
		ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#FFFDF9';
		ctx.beginPath();
		ctx.arc(-eyeX + eyeR * 0.35, eyeY - eyeR * 0.35, eyeR * 0.36, 0, Math.PI * 2);
		ctx.arc(eyeX + eyeR * 0.35, eyeY - eyeR * 0.35, eyeR * 0.36, 0, Math.PI * 2);
		ctx.fill();
	}

	ctx.fillStyle = t.blush;
	ctx.globalAlpha = 0.55;
	ctx.beginPath();
	ctx.ellipse(-eyeX * 1.55, eyeY + r * 0.18, r * 0.14, r * 0.085, 0, 0, Math.PI * 2);
	ctx.ellipse(eyeX * 1.55, eyeY + r * 0.18, r * 0.14, r * 0.085, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.globalAlpha = 1;

	ctx.strokeStyle = '#4A3A47';
	ctx.lineWidth = Math.max(1.6, r * 0.055);
	ctx.lineCap = 'round';
	ctx.beginPath();
	ctx.moveTo(-r * 0.12, eyeY + r * 0.18);
	ctx.quadraticCurveTo(0, eyeY + r * 0.31, r * 0.12, eyeY + r * 0.18);
	ctx.stroke();

	ctx.restore();
}

export class BerryBowlEngine {
	private canvas: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D;
	private nextCanvas: HTMLCanvasElement;
	private nextCtx: CanvasRenderingContext2D;
	private onUpdate: (snap: BerrySnapshot) => void;

	public active = false;
	private balls: Ball[] = [];
	private particles: MergeParticle[] = [];
	private popups: ScorePopup[] = [];
	private score = 0;
	private combo = 0;
	private comboTimer = 0;
	private aimX = BERRY_W / 2;
	private dropCooldown = 0;
	private overflowTimer = 0;
	private gameOver = false;
	private finalScore = 0;
	private finalDews = 0;
	private shake = 0;
	private nextId = 1;
	private currentTier = this.rollTier();
	private upcomingTier = this.rollTier();

	constructor(
		canvas: HTMLCanvasElement,
		nextCanvas: HTMLCanvasElement,
		onUpdate: (snap: BerrySnapshot) => void
	) {
		this.canvas = canvas;
		this.nextCanvas = nextCanvas;
		const ctx = canvas.getContext('2d');
		const nextCtx = nextCanvas.getContext('2d');
		if (!ctx || !nextCtx) throw new Error('Could not acquire 2D context for Berry Bowl');
		this.ctx = ctx;
		this.nextCtx = nextCtx;
		this.onUpdate = onUpdate;

		this.resize();
		this.drawNext();
		this.emitSnapshot();
		this.draw();
	}

	resize(): void {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		this.canvas.width = BERRY_W * dpr;
		this.canvas.height = BERRY_H * dpr;
		this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

		this.nextCanvas.width = 110 * dpr;
		this.nextCanvas.height = 110 * dpr;
		this.nextCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	restart(): void {
		this.balls = [];
		this.particles = [];
		this.popups = [];
		this.score = 0;
		this.combo = 0;
		this.comboTimer = 0;
		this.overflowTimer = 0;
		this.dropCooldown = 0.15;
		this.gameOver = false;
		this.finalScore = 0;
		this.finalDews = 0;
		this.shake = 0;
		this.currentTier = this.rollTier();
		this.upcomingTier = this.rollTier();
		this.drawNext();
		this.emitSnapshot();
		this.draw();
	}

	setPointerX(clientX: number): void {
		const rect = this.canvas.getBoundingClientRect();
		this.aimX = ((clientX - rect.left) / rect.width) * BERRY_W;
	}

	nudgeAim(dx: number): void {
		if (!this.active || this.gameOver) return;
		this.aimX = Math.max(BOWL_LEFT + 28, Math.min(BOWL_RIGHT - 28, this.aimX + dx));
	}

	dropCurrent(): void {
		if (this.gameOver || this.dropCooldown > 0) return;
		cozyAudio.unlock();
		const tier = this.currentTier;
		const meta = TREATS[tier];
		if (!meta) return;
		const clampedX = Math.max(BOWL_LEFT + meta.r + 4, Math.min(BOWL_RIGHT - meta.r - 4, this.aimX));
		this.balls.push({
			id: this.nextId++,
			tier,
			x: clampedX,
			y: 88,
			vx: (Math.random() - 0.5) * 10,
			vy: 60,
			r: meta.r,
			angle: 0,
			vAngle: 0,
			age: 0,
			squash: 0.12,
			removed: false
		});
		cozyAudio.playDrop();
		this.currentTier = this.upcomingTier;
		this.upcomingTier = this.rollTier();
		this.dropCooldown = 0.42;
		this.drawNext();
		this.emitSnapshot();
	}

	update(dt: number): void {
		if (!this.active) return;

		if (this.dropCooldown > 0) this.dropCooldown = Math.max(0, this.dropCooldown - dt);
		if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 18);
		if (this.comboTimer > 0) {
			this.comboTimer -= dt;
			if (this.comboTimer <= 0) {
				this.combo = 0;
				this.emitSnapshot();
			}
		}

		if (!this.gameOver) {
			const subDt = dt / SUBSTEPS;
			const spawns: Array<{ tier: number; x: number; y: number; vx: number; vy: number }> = [];

			for (let step = 0; step < SUBSTEPS; step++) {
				for (const b of this.balls) {
					if (b.removed) continue;
					b.vy += GRAVITY * subDt;
					b.x += b.vx * subDt;
					b.y += b.vy * subDt;
					b.angle += b.vAngle * subDt;
					b.vAngle *= 0.992;
					this.constrainToBowl(b);
				}

				for (let i = 0; i < this.balls.length; i++) {
					const a = this.balls[i];
					if (!a || a.removed) continue;
					for (let j = i + 1; j < this.balls.length; j++) {
						const b = this.balls[j];
						if (!b || b.removed) continue;
						const dx = b.x - a.x;
						const dy = b.y - a.y;
						const dist = Math.hypot(dx, dy);
						const minDist = a.r + b.r;
						if (dist < minDist) {
							if (a.tier === b.tier) {
								a.removed = true;
								b.removed = true;
								const mx = (a.x + b.x) / 2;
								const my = (a.y + b.y) / 2;
								const nextTier = a.tier + 1;
								this.combo++;
								this.comboTimer = 1.9;
								const bonus = Math.min(3, 1 + (this.combo - 1) * 0.25);

								const nextMeta = TREATS[nextTier];
								if (nextMeta) {
									const gained = Math.round(nextMeta.pts * bonus);
									this.score += gained;
									spawns.push({
										tier: nextTier,
										x: mx,
										y: my,
										vx: (a.vx + b.vx) * 0.25,
										vy: -115
									});
									this.emitMergeBurst(mx, my, nextMeta.fill, 14);
									this.popups.push({
										x: mx,
										y: my - 10,
										text: this.combo >= 2 ? `+${gained} x${this.combo}` : `+${gained}`,
										life: 0.95,
										maxLife: 0.95
									});
									cozyAudio.playMerge(nextTier);
									cozyStore.setMaxStat('highestTier', nextTier);
									this.shake = Math.min(5, 1.4 + nextTier * 0.55);
								} else {
									this.score += 500;
									this.emitMergeBurst(mx, my, '#F7CF63', 28);
									this.popups.push({ x: mx, y: my, text: 'CAKE! +500', life: 1.4, maxLife: 1.4 });
									cozyAudio.playWin();
									this.shake = 6;
								}

								cozyStore.bumpStat('merges', 1);
								if (this.score > cozyStore.state.berry.best) {
									cozyStore.state.berry.best = this.score;
									cozyStore.scheduleSave();
									cozyStore.checkStickers();
								}
								if (this.score % 12 === 0 || nextTier >= 3) {
									cozyStore.addDewdrops(nextTier >= 4 ? 3 : 1);
								}
								this.emitSnapshot();
								break;
							}

							const nx = dist > 0.001 ? dx / dist : 1;
							const ny = dist > 0.001 ? dy / dist : 0;
							const overlap = minDist - dist;
							const massA = a.r * a.r;
							const massB = b.r * b.r;
							const invTotal = 1 / (massA + massB);
							a.x -= nx * overlap * (massB * invTotal) * 0.86;
							a.y -= ny * overlap * (massB * invTotal) * 0.86;
							b.x += nx * overlap * (massA * invTotal) * 0.86;
							b.y += ny * overlap * (massA * invTotal) * 0.86;

							const rvx = b.vx - a.vx;
							const rvy = b.vy - a.vy;
							const vn = rvx * nx + rvy * ny;
							if (vn < 0) {
								const restitution = 0.22;
								const imp = (-(1 + restitution) * vn) / (1 / massA + 1 / massB);
								a.vx -= (imp / massA) * nx;
								a.vy -= (imp / massA) * ny;
								b.vx += (imp / massB) * nx;
								b.vy += (imp / massB) * ny;

								const tx = -ny;
								const ty = nx;
								const vt = rvx * tx + rvy * ty;
								const fric = -vt * 0.08;
								a.vx -= fric * tx * (massB * invTotal);
								a.vy -= fric * ty * (massB * invTotal);
								b.vx += fric * tx * (massA * invTotal);
								b.vy += fric * ty * (massA * invTotal);
								a.vAngle += vt * 0.0018;
								b.vAngle -= vt * 0.0018;
							}
						}
					}
				}
			}

			if (spawns.length > 0) {
				this.balls = this.balls.filter((b) => !b.removed);
				for (const sp of spawns) {
					const meta = TREATS[sp.tier];
					if (!meta) continue;
					const nb: Ball = {
						id: this.nextId++,
						tier: sp.tier,
						x: sp.x,
						y: sp.y,
						vx: sp.vx,
						vy: sp.vy,
						r: meta.r,
						angle: 0,
						vAngle: 0,
						age: 0.4,
						squash: 0.28,
						removed: false
					};
					this.constrainToBowl(nb);
					this.balls.push(nb);
				}
			}

			let overflowing = false;
			for (const b of this.balls) {
				b.age += dt;
				if (b.squash > 0) b.squash = Math.max(0, b.squash - dt * 2.4);
				if (b.age > 1.75 && b.y - b.r < DANGER_Y) overflowing = true;
			}
			if (overflowing) {
				this.overflowTimer += dt;
				if (this.overflowTimer > 2.2) this.finishGame();
			} else {
				this.overflowTimer = Math.max(0, this.overflowTimer - dt * 2);
			}
		}

		for (let i = this.particles.length - 1; i >= 0; i--) {
			const pt = this.particles[i];
			if (!pt) continue;
			pt.life -= dt;
			pt.x += pt.vx * dt;
			pt.y += pt.vy * dt;
			pt.vy += 260 * dt;
			if (pt.life <= 0) this.particles.splice(i, 1);
		}
		for (let i = this.popups.length - 1; i >= 0; i--) {
			const pop = this.popups[i];
			if (!pop) continue;
			pop.life -= dt;
			pop.y -= dt * 36;
			if (pop.life <= 0) this.popups.splice(i, 1);
		}

		this.draw();
	}

	draw(): void {
		const ctx = this.ctx;
		const isDusk = cozyStore.state.theme === 'dusk';

		ctx.clearRect(0, 0, BERRY_W, BERRY_H);
		ctx.save();
		if (this.shake > 0.1) {
			ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
		}

		const bg = ctx.createLinearGradient(0, 0, 0, BERRY_H);
		if (isDusk) {
			bg.addColorStop(0, '#352F47');
			bg.addColorStop(1, '#2A2538');
		} else {
			bg.addColorStop(0, '#FBF2F4');
			bg.addColorStop(1, '#F7ECDD');
		}
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, BERRY_W, BERRY_H);

		ctx.fillStyle = isDusk ? 'rgba(255,240,235,0.04)' : 'rgba(218, 178, 190, 0.22)';
		for (let y = 26; y < BERRY_H; y += 36) {
			for (let x = 26; x < BERRY_W; x += 36) {
				ctx.beginPath();
				ctx.arc(x, y, 2.5, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		ctx.fillStyle = isDusk ? '#4A3A47' : '#EBD2BC';
		ctx.fillRect(0, BOWL_BOTTOM + 2, BERRY_W, BERRY_H - BOWL_BOTTOM);
		ctx.fillStyle = isDusk ? 'rgba(20,14,26,0.35)' : 'rgba(155, 114, 96, 0.2)';
		ctx.beginPath();
		ctx.ellipse(BERRY_W / 2, BOWL_BOTTOM + 12, 196, 12, 0, 0, Math.PI * 2);
		ctx.fill();

		ctx.fillStyle = isDusk ? 'rgba(246, 238, 244, 0.1)' : 'rgba(255, 253, 249, 0.72)';
		ctx.beginPath();
		ctx.moveTo(BOWL_LEFT, BOWL_TOP);
		ctx.lineTo(BOWL_LEFT, BOWL_BOTTOM - CORNER_R);
		ctx.arcTo(BOWL_LEFT, BOWL_BOTTOM, BOWL_LEFT + CORNER_R, BOWL_BOTTOM, CORNER_R);
		ctx.lineTo(BOWL_RIGHT - CORNER_R, BOWL_BOTTOM);
		ctx.arcTo(BOWL_RIGHT, BOWL_BOTTOM, BOWL_RIGHT, BOWL_BOTTOM - CORNER_R, CORNER_R);
		ctx.lineTo(BOWL_RIGHT, BOWL_TOP);
		ctx.closePath();
		ctx.fill();

		ctx.save();
		const pulsing = this.overflowTimer > 0.1;
		ctx.strokeStyle = pulsing
			? `rgba(232, 114, 138, ${0.55 + 0.45 * Math.sin(this.overflowTimer * 10)})`
			: 'rgba(218, 174, 186, 0.48)';
		ctx.lineWidth = pulsing ? 2.6 : 1.8;
		ctx.setLineDash([7, 7]);
		ctx.beginPath();
		ctx.moveTo(BOWL_LEFT + 12, DANGER_Y);
		ctx.lineTo(BOWL_RIGHT - 12, DANGER_Y);
		ctx.stroke();
		ctx.restore();

		const curMeta = TREATS[this.currentTier];
		if (!this.gameOver && this.dropCooldown <= 0.18 && curMeta) {
			const clampedX = Math.max(
				BOWL_LEFT + curMeta.r + 4,
				Math.min(BOWL_RIGHT - curMeta.r - 4, this.aimX)
			);
			ctx.save();
			ctx.strokeStyle = isDusk ? 'rgba(246,238,244,0.22)' : 'rgba(182, 136, 152, 0.38)';
			ctx.lineWidth = 2;
			ctx.setLineDash([5, 6]);
			ctx.beginPath();
			ctx.moveTo(clampedX, 92 + curMeta.r);
			ctx.lineTo(clampedX, BOWL_BOTTOM - 8);
			ctx.stroke();
			ctx.restore();
			drawTreat(ctx, this.currentTier, clampedX, 86, curMeta.r);
		}

		for (const b of this.balls) {
			const sx = 1 + Math.sin(b.squash * Math.PI) * 0.22;
			const sy = 1 - Math.sin(b.squash * Math.PI) * 0.16;
			drawTreat(ctx, b.tier, b.x, b.y, b.r, b.angle, sx, sy);
		}

		ctx.strokeStyle = isDusk ? '#D5C5D6' : '#C8A6B0';
		ctx.lineWidth = 6;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.moveTo(BOWL_LEFT, BOWL_TOP);
		ctx.lineTo(BOWL_LEFT, BOWL_BOTTOM - CORNER_R);
		ctx.arcTo(BOWL_LEFT, BOWL_BOTTOM, BOWL_LEFT + CORNER_R, BOWL_BOTTOM, CORNER_R);
		ctx.lineTo(BOWL_RIGHT - CORNER_R, BOWL_BOTTOM);
		ctx.arcTo(BOWL_RIGHT, BOWL_BOTTOM, BOWL_RIGHT, BOWL_BOTTOM - CORNER_R, CORNER_R);
		ctx.lineTo(BOWL_RIGHT, BOWL_TOP);
		ctx.stroke();

		ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
		ctx.lineWidth = 2.4;
		ctx.beginPath();
		ctx.moveTo(BOWL_LEFT + 2, BOWL_TOP + 6);
		ctx.lineTo(BOWL_LEFT + 2, BOWL_BOTTOM - CORNER_R - 4);
		ctx.stroke();

		for (const pt of this.particles) {
			ctx.save();
			ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
			ctx.fillStyle = pt.color;
			ctx.beginPath();
			ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		}

		ctx.font = '800 17px Nunito, sans-serif';
		ctx.textAlign = 'center';
		for (const pop of this.popups) {
			ctx.save();
			ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
			ctx.fillStyle = isDusk ? '#FFF5EA' : '#4A3A47';
			ctx.fillText(pop.text, pop.x, pop.y);
			ctx.restore();
		}

		ctx.restore();
	}

	private rollTier(): number {
		const r = Math.random();
		if (r < 0.36) return 0;
		if (r < 0.68) return 1;
		if (r < 0.9) return 2;
		return 3;
	}

	private emitSnapshot(): void {
		this.onUpdate({
			score: this.score,
			combo: this.combo,
			upcomingTier: this.upcomingTier,
			gameOver: this.gameOver,
			finalScore: this.finalScore,
			finalDews: this.finalDews
		});
	}

	private drawNext(): void {
		this.nextCtx.clearRect(0, 0, 110, 110);
		const t = TREATS[this.upcomingTier];
		if (!t) return;
		drawTreat(this.nextCtx, this.upcomingTier, 55, 56, Math.min(34, t.r));
	}

	private emitMergeBurst(x: number, y: number, color: string, count: number): void {
		for (let i = 0; i < count; i++) {
			const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
			const spd = 60 + Math.random() * 140;
			this.particles.push({
				x,
				y,
				vx: Math.cos(ang) * spd,
				vy: Math.sin(ang) * spd - 40,
				size: 4 + Math.random() * 4.5,
				color: i % 3 === 0 ? '#FFF4B8' : color,
				life: 0.55 + Math.random() * 0.35,
				maxLife: 0.9
			});
		}
	}

	private constrainToBowl(b: Ball): void {
		if (b.x - b.r < BOWL_LEFT) {
			b.x = BOWL_LEFT + b.r;
			if (b.vx < 0) b.vx *= -0.22;
		} else if (b.x + b.r > BOWL_RIGHT) {
			b.x = BOWL_RIGHT - b.r;
			if (b.vx > 0) b.vx *= -0.22;
		}

		if (b.y + b.r > BOWL_BOTTOM) {
			b.y = BOWL_BOTTOM - b.r;
			if (b.vy > 0) b.vy *= -0.2;
			b.vx *= 0.92;
			b.vAngle = b.vx / Math.max(12, b.r);
		}

		const leftCx = BOWL_LEFT + CORNER_R;
		const rightCx = BOWL_RIGHT - CORNER_R;
		const cy = BOWL_BOTTOM - CORNER_R;
		const maxDist = Math.max(0, CORNER_R - b.r);
		if (b.x < leftCx && b.y > cy) {
			const dx = b.x - leftCx;
			const dy = b.y - cy;
			const dist = Math.hypot(dx, dy);
			if (dist > maxDist && dist > 0.001) {
				const nx = dx / dist;
				const ny = dy / dist;
				b.x = leftCx + nx * maxDist;
				b.y = cy + ny * maxDist;
				const vn = b.vx * nx + b.vy * ny;
				if (vn > 0) {
					b.vx -= 1.2 * vn * nx;
					b.vy -= 1.2 * vn * ny;
				}
			}
		} else if (b.x > rightCx && b.y > cy) {
			const dx = b.x - rightCx;
			const dy = b.y - cy;
			const dist = Math.hypot(dx, dy);
			if (dist > maxDist && dist > 0.001) {
				const nx = dx / dist;
				const ny = dy / dist;
				b.x = rightCx + nx * maxDist;
				b.y = cy + ny * maxDist;
				const vn = b.vx * nx + b.vy * ny;
				if (vn > 0) {
					b.vx -= 1.2 * vn * nx;
					b.vy -= 1.2 * vn * ny;
				}
			}
		}
	}

	private finishGame(): void {
		this.gameOver = true;
		const dews = Math.max(4, Math.floor(this.score / 22));
		this.finalScore = this.score;
		this.finalDews = dews;
		cozyStore.addDewdrops(dews);
		cozyAudio.playChime(2);
		this.emitSnapshot();
	}
}
