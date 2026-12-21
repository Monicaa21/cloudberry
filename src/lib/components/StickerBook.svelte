<script lang="ts">
	import { cozyStore } from '#lib/store.svelte.ts';
	import { STICKERS, type StickerId } from '#lib/stickers.ts';
	import StickerIcon from './StickerIcon.svelte';

	const GAME_NAMES = { garden: 'Dewdrop Garden', berry: 'Berry Bowl', lantern: 'Lantern Path' } as const;
	const count = $derived(cozyStore.state.stickers.length);
	const isUnlocked = (id: StickerId) => cozyStore.state.stickers.includes(id);
</script>

<section class="section stickers-section" id="stickers" aria-labelledby="stickers-title">
      <div class="scrapbook">
        <span class="washi washi-left" aria-hidden="true"></span>
        <span class="washi washi-right" aria-hidden="true"></span>

        <div class="scrapbook-head">
          <div>
            <span class="section-eyebrow">Collectible keepsakes</span>
            <h2 id="stickers-title">Your Cozy Sticker Book</h2>
            <p>Little die-cut badges earned gently as you plant, merge, and illuminate paths across the corner.</p>
          </div>
          <div class="scrapbook-progress">
            <strong>{count} / {STICKERS.length} collected</strong>
            <div class="progress-track" aria-hidden="true">
              <div class="progress-fill" style="width:{Math.round((count / STICKERS.length) * 100)}%"></div>
            </div>
          </div>
        </div>

        <div class="stickers-grid">
          {#each STICKERS as s (s.id)}
            <div class="sticker-slot {isUnlocked(s.id) ? 'unlocked' : 'locked'}" style="--tilt:{s.tilt}">
              <div class="sticker-badge" aria-hidden="true"><StickerIcon id={s.id} /></div>
              <div class="sticker-info">
                <strong>{s.title}</strong>
                <span>{isUnlocked(s.id) ? 'Earned in ' + GAME_NAMES[s.game] : s.hint}</span>
                <span class="sticker-state-tag">{isUnlocked(s.id) ? 'Collected' : 'Locked'}</span>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </section>
