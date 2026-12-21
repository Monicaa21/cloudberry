<script lang="ts">
	import { cozyStore } from '#lib/store.svelte.ts';
	import StickerIcon from './StickerIcon.svelte';
</script>

<div class="toast-stack" aria-live="polite" aria-atomic="true">
  {#each cozyStore.toasts as t (t.id)}
    <div class="toast">
      <span class="toast-icon" aria-hidden="true">
        {#if t.stickerId}<StickerIcon id={t.stickerId} />{:else}{t.emoji ?? '✨'}{/if}
      </span>
      <div><strong>{t.title}</strong><small>{t.subtitle}</small></div>
    </div>
  {/each}
</div>
