<script lang="ts">
	import { onMount } from 'svelte';
	import { cozyStore } from '#lib/store.svelte.ts';

	let canvas: HTMLCanvasElement;

	onMount(() => {
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let w = 0;
		let h = 0;
		const dayColors = ['#F5C5D2', '#FCE7A9', '#CFE5D2', '#DDD3F5', '#CFE5F7'];
		const duskColors = ['#FFF2BF', '#E3B8C8', '#C8B8F0', '#B5DAC2'];

		function resize() {
			w = canvas.width = window.innerWidth;
			h = canvas.height = window.innerHeight;
		}
		resize();
		window.addEventListener('resize', resize);

		const motes = Array.from({ length: 24 }, (_, i) => ({
			x: Math.random() * w,
			y: Math.random() * h,
			r: 3.5 + Math.random() * 5,
			vy: 10 + Math.random() * 14,
			vx: (Math.random() - 0.5) * 14,
			sway: Math.random() * Math.PI * 2,
			rot: Math.random() * Math.PI,
			colorIdx: i
		}));

		let prev = performance.now();
		let raf = 0;
		function tick(now: number) {
			const dt = Math.min(0.05, (now - prev) / 1000);
			prev = now;
			ctx!.clearRect(0, 0, w, h);
			const dusk = cozyStore.state.theme === 'dusk';
			const pal = dusk ? duskColors : dayColors;

			for (const m of motes) {
				m.sway += dt * 0.9;
				m.y += m.vy * dt;
				m.x += (m.vx + Math.sin(m.sway) * 12) * dt;
				m.rot += dt * 0.5;
				if (m.y > h + 20) {
					m.y = -20;
					m.x = Math.random() * w;
				}
				if (m.x > w + 20) m.x = -20;
				if (m.x < -20) m.x = w + 20;

				ctx!.save();
				ctx!.translate(m.x, m.y);
				ctx!.rotate(m.rot);
				ctx!.fillStyle = pal[m.colorIdx % pal.length];
				ctx!.globalAlpha = dusk ? 0.32 : 0.44;
				ctx!.beginPath();
				if (dusk) ctx!.arc(0, 0, m.r * 0.55, 0, Math.PI * 2);
				else ctx!.ellipse(0, 0, m.r, m.r * 0.56, 0, 0, Math.PI * 2);
				ctx!.fill();
				ctx!.restore();
			}
			raf = requestAnimationFrame(tick);
		}
		raf = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', resize);
		};
	});
</script>

<canvas bind:this={canvas} class="ambient-canvas" aria-hidden="true"></canvas>

<div class="bg-auras" aria-hidden="true">
  <div class="aura aura-1"></div>
  <div class="aura aura-2"></div>
  <div class="aura aura-3"></div>
</div>
