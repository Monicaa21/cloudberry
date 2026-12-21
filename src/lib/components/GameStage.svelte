<script lang="ts">
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';
	import type { GameId } from '#lib/stickers.ts';
	import BerryGame from './BerryGame.svelte';
	import GardenGame from './GardenGame.svelte';
	import LanternGame from './LanternGame.svelte';

	const tabs: { id: GameId; label: string; dot: string }[] = [
		{ id: 'garden', label: 'Dewdrop Garden', dot: 'dot-sage' },
		{ id: 'berry', label: 'Berry Bowl', dot: 'dot-blush' },
		{ id: 'lantern', label: 'Lantern Path', dot: 'dot-lilac' }
	];

	let expanded = $state(false);
	const game = $derived(cozyStore.state.activeGame);

	function select(id: GameId) {
		cozyAudio.unlock();
		cozyAudio.playRotate();
		cozyStore.setActiveGame(id);
	}

	function toggleExpand() {
		cozyAudio.unlock();
		cozyAudio.playRotate();
		expanded = !expanded;
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && expanded && (expanded = false)} />

<section class="section play-section" id="play" aria-label="Interactive Cozy Game Stage">
  <div class={["nook-shell", { "expanded": expanded }]}>
    <div class="nook-topbar">
      <div class="game-tabs" role="tablist" aria-label="Choose a cozy game">
        {#each tabs as t (t.id)}
          <button type="button" class={["game-tab", { "active": game === t.id }]} role="tab" aria-selected={game === t.id} id="tab-{t.id}" onclick={() => select(t.id)}>
            <span class="tab-dot {t.dot}" aria-hidden="true"></span>
            {t.label}
          </button>
        {/each}
      </div>

      <div class="nook-actions">
        <button type="button" class="nook-btn" title="Expand play area" aria-pressed={expanded} onclick={toggleExpand}>
          <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12.5 3.5h4v4M7.5 16.5h-4v-4M16.5 3.5l-4.5 4.5M3.5 16.5l4.5-4.5" />
          </svg>
          <span>{expanded ? 'Close' : 'Expand'}</span>
        </button>
      </div>
    </div>

    <div class={["game-panel", { "active": game === 'garden' }]} id="panel-garden" role="tabpanel" aria-labelledby="tab-garden" hidden={game !== 'garden'}>
      <GardenGame active={game === 'garden'} />
    </div>
    <div class={["game-panel", { "active": game === 'berry' }]} id="panel-berry" role="tabpanel" aria-labelledby="tab-berry" hidden={game !== 'berry'}>
      <BerryGame active={game === 'berry'} />
    </div>
    <div class={["game-panel", { "active": game === 'lantern' }]} id="panel-lantern" role="tabpanel" aria-labelledby="tab-lantern" hidden={game !== 'lantern'}>
      <LanternGame />
    </div>
  </div>
</section>
