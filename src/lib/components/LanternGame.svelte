<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';
	import {
		buildPipePath,
		generateLanternLevel,
		propagateLanternLight,
		rotateMask,
		type LanternLevel,
		type LanternTile
	} from '#lib/lanternLogic.ts';

	const STROKE_UNLIT = '#C7BEDB';
	const STROKE_LIT = '#F5C267';
	const INNER_LIT = '#FFF6CC';

	let levelData = $state<LanternLevel>(generateLanternLevel(cozyStore.state.lantern.level));
	let moves = $state(0);
	let won = $state(false);
	let winText = $state('');
	let hintIdx = $state(-1);

	const targets = $derived([levelData.goal, ...levelData.buds]);
	const litCount = $derived(targets.filter((id) => levelData.tiles[id]?.lit).length);

	function loadLevel(level: number) {
		levelData = generateLanternLevel(level);
		moves = 0;
		won = false;
		hintIdx = -1;
	}

	function refresh(allowSound: boolean, prevLit: number) {
		const lit = propagateLanternLight(levelData);
		const total = 1 + levelData.buds.length;
		if (allowSound && lit > prevLit && lit < total) cozyAudio.playLightUp();

		if (allowSound && lit === total && !won) {
			won = true;
			const level = cozyStore.state.lantern.level || 1;
			const reward = 14 + level * 2;
			cozyAudio.playWin();
			cozyStore.addDewdrops(reward);
			cozyStore.bumpStat('lanternWins', 1);
			winText = `Solved in ${moves} moves · earned +${reward} dewdrops!`;
		}
	}

	function rotateTile(idx: number) {
		if (won) return;
		const tile = levelData.tiles[idx];
		if (!tile || tile.fixed || tile.kind === 'empty') return;
		cozyAudio.unlock();
		const prevLit = litCount;
		tile.rot = (tile.rot + 1) % 4;
		tile.visualRot += 90;
		moves++;
		cozyAudio.playRotate();
		refresh(true, prevLit);
	}

	async function applyHint() {
		if (won) return;
		cozyAudio.unlock();
		for (let i = 0; i < levelData.tiles.length; i++) {
			const t = levelData.tiles[i];
			if (t.fixed || t.kind === 'empty') continue;
			if (rotateMask(t.baseMask, t.rot) !== t.baseMask) {
				const prevLit = litCount;
				t.visualRot += ((4 - t.rot) % 4) * 90;
				t.rot = 0;
				hintIdx = -1;
				await tick();
				hintIdx = i;
				cozyAudio.playChime(6);
				refresh(true, prevLit);
				return;
			}
		}
	}

	function resetLevel() {
		cozyAudio.unlock();
		cozyAudio.playRotate();
		loadLevel(cozyStore.state.lantern.level || 1);
	}

	function nextLevel() {
		cozyAudio.unlock();
		cozyStore.state.lantern.level = (cozyStore.state.lantern.level || 1) + 1;
		cozyStore.saveNow();
		loadLevel(cozyStore.state.lantern.level);
	}

	function labelFor(tile: LanternTile): string {
		const kind =
			tile.kind === 'start'
				? 'Cottage start'
				: tile.kind === 'goal'
					? 'Tea house goal'
					: tile.kind === 'bud'
						? 'Lantern bud'
						: 'Path ribbon';
		return `${kind} tile`;
	}

	onMount(() => cozyStore.onReset(() => loadLevel(1)));
</script>

<div class="panel-header">
  <div>
    <h2>Lantern Path</h2>
    <p class="panel-sub">Rotate the pastel stone ribbons to guide warm light from the Cottage to every Lantern Bud and the Tea House.</p>
  </div>
  <div class="panel-stats">
    <div class="stat-pill"><small>Level</small><strong>{cozyStore.state.lantern.level || 1}</strong></div>
    <div class="stat-pill"><small>Lit</small><strong>{litCount}/{targets.length}</strong></div>
    <div class="stat-pill"><small>Moves</small><strong>{moves}</strong></div>
    <button type="button" class="chip-action" onclick={applyHint}>Hint</button>
    <button type="button" class="chip-action" onclick={resetLevel}>Reset</button>
  </div>
</div>

<div class="lantern-stage-wrap">
  <div class="lantern-board-frame">
    <div class="lantern-board" role="grid" aria-label="Lantern Path rotation puzzle grid" style="--grid-size:{levelData.size}">
      {#each levelData.tiles as tile, idx (tile.id)}
        <button
          type="button"
          class={["lantern-tile", { "is-empty": tile.kind === 'empty', "is-fixed": tile.fixed && tile.kind !== 'empty', "is-lit": tile.lit, "is-hint": hintIdx === idx }]}
          disabled={tile.kind === 'empty'}
          aria-hidden={tile.kind === 'empty' ? 'true' : undefined}
          aria-label={tile.kind === 'empty' ? undefined : labelFor(tile)}
          onclick={() => rotateTile(idx)}
        >
          {#if tile.kind === 'empty'}
            {#if tile.deco}<span style="font-size:1.1rem;opacity:0.45;pointer-events:none">{tile.deco}</span>{/if}
          {:else}
            <div class="lantern-tile-rotor" style="transform: rotate({tile.visualRot}deg)">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path d={buildPipePath(tile.baseMask)} fill="none" stroke={tile.lit ? STROKE_LIT : STROKE_UNLIT} stroke-width="22" stroke-linecap="round" stroke-linejoin="round" />
                {#if tile.lit}
                  <path class="lantern-flow-line" d={buildPipePath(tile.baseMask)} fill="none" stroke={INNER_LIT} stroke-width="7.5" stroke-linecap="round" />
                {:else}
                  <path d={buildPipePath(tile.baseMask)} fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="5" stroke-linecap="round" />
                {/if}

                {#if tile.kind === 'start'}
                  <circle cx="50" cy="50" r="24" fill="#F2AAB9" stroke="#7A5B66" stroke-width="3.2" />
                  <path d="M36 52 L50 38 L64 52 Z" fill="#FFFDF9" stroke="#7A5B66" stroke-width="2.4" stroke-linejoin="round" />
                  <rect x="41" y="51" width="18" height="12" rx="3" fill="#FFE79B" stroke="#7A5B66" stroke-width="2.2" />
                {:else if tile.kind === 'goal'}
                  <circle cx="50" cy="50" r="24" fill={tile.lit ? '#B8DFB7' : '#DCE5DC'} stroke="#5C7A62" stroke-width="3.2" />
                  <path d="M38 47h22a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" fill="#FFFDF9" stroke="#5C7A62" stroke-width="2.4" />
                  <path d="M60 48c6 0 6 7 0 7" fill="none" stroke="#5C7A62" stroke-width="2.2" />
                  <circle cx="49" cy="40" r={tile.lit ? 4.2 : 2.6} fill={tile.lit ? '#FFE27D' : '#B8C4BA'} />
                {:else if tile.kind === 'bud'}
                  <circle cx="50" cy="50" r="19" fill={tile.lit ? '#FFE8A1' : '#E6DFEF'} stroke={tile.lit ? '#D49B42' : '#9E93B6'} stroke-width="3" />
                  <circle cx="50" cy="50" r={tile.lit ? 8.5 : 6} fill={tile.lit ? '#FFFDF5' : '#C9BFD9'} />
                {:else}
                  <circle cx="50" cy="50" r="10.5" fill={tile.lit ? STROKE_LIT : STROKE_UNLIT} />
                  {#if tile.lit}<circle cx="50" cy="50" r="5" fill={INNER_LIT} />{/if}
                {/if}
              </svg>
            </div>
            {#if tile.fixed}<span class="pin-dot" aria-hidden="true"></span>{/if}
          {/if}
        </button>
      {/each}
    </div>
  </div>

  <div class="lantern-win-banner" hidden={!won}>
    <div>
      <strong>All lanterns glowing!</strong>
      <span>{winText}</span>
    </div>
    <button type="button" class="btn btn-primary" onclick={nextLevel}>Next level →</button>
  </div>
  <div class="stage-hint">Tap any ribbon tile to turn it clockwise. Fixed tiles are pinned with tiny brass dots.</div>
</div>
