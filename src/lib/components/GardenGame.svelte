<script lang="ts">
	import { onMount } from 'svelte';
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';
	import {
		DewdropGardenEngine,
		DECOR_ITEMS,
		PLANTS,
		SKY_PALETTES,
		type GardenTool
	} from '#lib/gardenEngine.ts';
	import type { DecorId } from '#lib/stickers.ts';
	import ToolIcon from './ToolIcon.svelte';

	let { active = true }: { active?: boolean } = $props();

	let canvas: HTMLCanvasElement;
	let engine: DewdropGardenEngine | null = $state.raw(null);
	let selectedTool = $state<GardenTool>('water');
	let hint = $state('Select a seed or watering can below — clicking a ripe flower always harvests it!');

	const tools: { id: GardenTool; name: string; sub: string }[] = [
		{ id: 'water', name: 'Water', sub: 'Free' },
		...Object.values(PLANTS).map((p) => ({
			id: p.id as GardenTool,
			name: p.name,
			sub: p.cost === 0 ? 'Free' : `${p.cost} dew`
		}))
	];

	const skyLabel = $derived(
		(SKY_PALETTES[cozyStore.state.garden.skyMode] ?? SKY_PALETTES.morning).label
	);

	$effect(() => {
		if (engine) engine.selectedTool = selectedTool;
	});
	$effect(() => {
		if (engine) engine.active = active;
	});

	function pickTool(id: GardenTool) {
		cozyAudio.unlock();
		cozyAudio.playRotate();
		selectedTool = id;
	}

	function pickDecor(id: DecorId) {
		cozyAudio.unlock();
		engine?.toggleDecor(id);
	}

	onMount(() => {
		const eng = new DewdropGardenEngine(canvas, (msg) => (hint = msg));
		engine = eng;

		const onResize = () => eng.resize();
		window.addEventListener('resize', onResize);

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
		};
	});
</script>

<div class="panel-header">
  <div>
    <h2>Dewdrop Garden</h2>
    <p class="panel-sub">Plant pastel blooms, water sprouts to help them grow, tap butterflies, and click any ripe bloom to harvest dewdrops.</p>
  </div>
  <div class="panel-stats">
    <div class="stat-pill"><small>Harvested</small><strong>{cozyStore.state.stats.harvested}</strong></div>
    <div class="stat-pill"><small>Butterflies</small><strong>{cozyStore.state.stats.butterflies}</strong></div>
    <button type="button" class="chip-action" title="Cycle garden time of day" onclick={() => engine?.cycleSky()}>
      <span>{skyLabel}</span>
    </button>
  </div>
</div>

<div class="garden-stage-wrap">
  <canvas
    bind:this={canvas}
    id="garden-canvas"
    width="960"
    height="540"
    aria-label="Dewdrop Garden interactive game canvas. Click soil beds to plant seeds, water sprouts, and harvest flowers."
    onpointermove={(e) => engine?.handlePointerMove(e.clientX, e.clientY)}
    onpointerleave={() => engine?.handlePointerLeave()}
    onpointerdown={(e) => engine?.handlePointerDown(e.clientX, e.clientY)}
  ></canvas>
  <div class="stage-hint">{hint}</div>
</div>

<div class="tool-tray" aria-label="Garden tools and seeds">
  {#each tools as t (t.id)}
    <button type="button" class={["tool-btn", { "active": selectedTool === t.id }]} title="{t.name} ({t.sub})" onclick={() => pickTool(t.id)}>
      <ToolIcon id={t.id} />
      <span class="tool-meta"><strong>{t.name}</strong><small>{t.sub}</small></span>
    </button>
  {/each}
  {#each DECOR_ITEMS as d (d.id)}
    <button type="button" class={["tool-btn", { "decor-owned": cozyStore.state.garden.decor[d.id] }]} title="{d.name} ({d.cost} dew)" onclick={() => pickDecor(d.id)}>
      <ToolIcon id={d.id} />
      <span class="tool-meta"><strong>{d.name}</strong><small>{cozyStore.state.garden.decor[d.id] ? 'Placed' : `${d.cost} dew`}</small></span>
    </button>
  {/each}
</div>
