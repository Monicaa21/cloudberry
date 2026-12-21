<script lang="ts">
	import { onMount } from 'svelte';
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';
	import { BerryBowlEngine, TREATS, type BerrySnapshot } from '#lib/berryEngine.ts';

	let { active = false }: { active?: boolean } = $props();

	let canvas: HTMLCanvasElement;
	let nextCanvas: HTMLCanvasElement;
	let engine: BerryBowlEngine | null = $state.raw(null);
	let snap = $state<BerrySnapshot>({
		score: 0,
		combo: 0,
		upcomingTier: 0,
		gameOver: false,
		finalScore: 0,
		finalDews: 0
	});

	$effect(() => {
		if (!engine) return;
		engine.active = active;
		if (active) engine.draw();
	});

	function restart(sound: 'rotate' | 'chime') {
		cozyAudio.unlock();
		if (sound === 'rotate') cozyAudio.playRotate();
		else cozyAudio.playChime(5);
		engine?.restart();
	}

	function onKey(e: KeyboardEvent) {
		if (!engine || !active || snap.gameOver) return;
		const tag = (e.target as HTMLElement | null)?.tagName ?? '';
		if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			engine.nudgeAim(-24);
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			engine.nudgeAim(24);
		} else if (e.key === ' ' || e.key === 'Enter') {
			e.preventDefault();
			engine.dropCurrent();
		}
	}

	onMount(() => {
		const eng = new BerryBowlEngine(canvas, nextCanvas, (s) => (snap = s));
		engine = eng;

		const onResize = () => eng.resize();
		window.addEventListener('resize', onResize);
		const offReset = cozyStore.onReset(() => eng.restart());

		let prev = performance.now();
		let raf = 0;
		const loop = (now: number) => {
			const dt = Math.min(0.033, (now - prev) / 1000);
			prev = now;
			eng.update(dt);
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', onResize);
			offReset();
		};
	});
</script>

<svelte:window onkeydown={onKey} />

<div class="panel-header">
  <div>
    <h2>Berry Bowl</h2>
    <p class="panel-sub">Move left &amp; right and drop soft pastel treats. Matching treats merge into a bigger dessert — reach the Cloudberry Cake!</p>
  </div>
  <div class="panel-stats">
    <div class="stat-pill"><small>Score</small><strong>{snap.score}</strong></div>
    <div class="stat-pill"><small>Best</small><strong>{cozyStore.state.berry.best}</strong></div>
    <button type="button" class="chip-action" onclick={() => restart('rotate')}>Restart</button>
  </div>
</div>

<div class="berry-layout">
  <div class="berry-stage-wrap">
    <canvas
      bind:this={canvas}
      id="berry-canvas"
      width="520"
      height="580"
      aria-label="Berry Bowl physics merge game canvas. Move pointer to aim and click or press Space to drop treats."
      onpointermove={(e) => engine?.setPointerX(e.clientX)}
      onpointerdown={(e) => {
        engine?.setPointerX(e.clientX);
        engine?.dropCurrent();
      }}
    ></canvas>
    <div class="berry-overlay" hidden={!snap.gameOver}>
      <div class="overlay-card">
        <span class="overlay-kicker">Bowl full!</span>
        <h3>Sweet round</h3>
        <p>You scored <strong>{snap.finalScore}</strong> points and gathered <strong>{snap.finalDews}</strong> dewdrops.</p>
        <button type="button" class="btn btn-primary" onclick={() => restart('chime')}>Bake a fresh bowl</button>
      </div>
    </div>
  </div>

  <aside class="berry-side" aria-label="Berry Bowl next treat and merge guide">
    <div class="side-card next-card">
      <span class="side-label">Up Next</span>
      <canvas bind:this={nextCanvas} id="berry-next-canvas" width="110" height="110" aria-label="Next treat preview"></canvas>
      <strong>{TREATS[snap.upcomingTier]?.name ?? 'Blueberry'}</strong>
      <span class="combo-pill">{snap.combo >= 2 ? `Combo x${snap.combo}!` : 'Ready to drop'}</span>
    </div>

    <div class="side-card guide-card">
      <span class="side-label">Merge Guide</span>
      <ul class="merge-list">
        {#each TREATS as t (t.name)}
          <li class="merge-item"><span class="merge-swatch" style="background:{t.fill}"></span><span>{t.name}</span></li>
        {/each}
      </ul>
    </div>

    <p class="side-tip">Keyboard: ← / → to slide, Space or Enter to drop.</p>
  </aside>
</div>
