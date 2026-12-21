<script lang="ts">
	import { onDestroy } from 'svelte';
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';

	let armed = $state(false);
	let disarmTimer: ReturnType<typeof setTimeout> | undefined;

	// Reset dua langkah: tap sekali untuk "arm", tap lagi dalam 4 detik untuk reset
	function reset() {
		if (!armed) {
			armed = true;
			disarmTimer = setTimeout(() => (armed = false), 4000);
			return;
		}
		clearTimeout(disarmTimer);
		armed = false;
		cozyStore.resetAll();
		cozyAudio.playChime(3);
		cozyStore.pushToast({ title: 'Fresh meadow', subtitle: 'Your sanctuary has been gently reset.', emoji: '🌱' });
	}

	onDestroy(() => clearTimeout(disarmTimer));
</script>

<footer class="site-footer">
    <svg class="footer-hills" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 78 Q220 12 460 66 T960 54 T1440 72 V120 H0Z" class="footer-hill-back" />
      <path d="M0 92 Q290 48 610 86 T1190 74 T1440 94 V120 H0Z" class="footer-hill-front" />
    </svg>

    <div class="footer-inner">
      <div class="footer-cat" aria-hidden="true">
        <svg viewBox="0 0 120 76" width="110" height="70">
          <!-- Lavender cushion -->
          <ellipse cx="60" cy="60" rx="50" ry="13" fill="#DDD3F5" stroke="var(--card-border-strong)" stroke-width="2" />
          <!-- Curled sleepy calico cat -->
          <path d="M28 56c-6-15 12-30 34-28 24 2 34 15 29 29-2 5-16 8-33 8-19 0-27-3-30-9z" fill="#FFF7EC" stroke="#8A6D6B" stroke-width="2" />
          <path d="M40 30c6-3 14-2 18 3-5 6-14 7-20 4 0-3 1-5 2-7z" fill="#F0B998" />
          <path d="M70 30c7 2 14 7 15 14-7 2-15-2-18-8 1-3 2-5 3-6z" fill="#9E827F" />
          <!-- Head & ears -->
          <circle cx="42" cy="45" r="14" fill="#FFF7EC" stroke="#8A6D6B" stroke-width="2" />
          <path d="M31 35l3-10 8 7z" fill="#F0B998" stroke="#8A6D6B" stroke-width="1.6" stroke-linejoin="round" />
          <path d="M45 32l8-7 2 11z" fill="#FFF7EC" stroke="#8A6D6B" stroke-width="1.6" stroke-linejoin="round" />
          <path d="M35 45q3 2 5 0M45 45q3 2 5 0" stroke="#4A3A47" stroke-width="1.7" stroke-linecap="round" fill="none" />
          <circle cx="42.5" cy="48.5" r="1.4" fill="#EE92A6" />
          <!-- Curled tail -->
          <path d="M88 53c11-2 11-16 1-18" fill="none" stroke="#8A6D6B" stroke-width="2.2" stroke-linecap="round" />
          <!-- Tiny Zzz -->
          <text x="58" y="21" font-family="Nunito, sans-serif" font-size="11" font-weight="800" fill="var(--text-muted)">z</text>
          <text x="67" y="13" font-family="Nunito, sans-serif" font-size="9" font-weight="800" fill="var(--text-muted)">z</text>
        </svg>
      </div>

      <div class="footer-copy">
        <strong>&copy; {new Date().getFullYear()} Cloudberry Corner.</strong>
        <p>Made for quiet afternoons, gentle breaks, and soft pastel joy. Everything saves automatically in your browser.</p>
        <p>~ Mone</p>
      </div>

      <div class="footer-actions">
        <a href="#top" class="tiny-link">Back to top ↑</a>
        <button type="button" class="reset-btn" onclick={reset}>{armed ? 'Tap again to reset' : 'Reset progress'}</button>
      </div>
    </div>
  </footer>
