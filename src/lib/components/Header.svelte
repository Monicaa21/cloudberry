<script lang="ts">
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';

	let pill: HTMLElement | undefined = $state();
	let lastDew = cozyStore.state.dewdrops;

	// Animasi "bump" saat jumlah dewdrops berubah
	$effect(() => {
		const dew = cozyStore.state.dewdrops;
		if (dew !== lastDew && pill) {
			pill.classList.remove('bump');
			void pill.offsetWidth;
			pill.classList.add('bump');
		}
		lastDew = dew;
	});

	function toggleSound() {
		cozyAudio.unlock();
		cozyStore.setSoundEnabled(!cozyStore.state.soundEnabled);
		if (cozyStore.state.soundEnabled) cozyAudio.playChime(5);
	}

	function toggleTheme() {
		cozyAudio.unlock();
		const next = cozyStore.state.theme === 'dusk' ? 'day' : 'dusk';
		cozyStore.setTheme(next);
		cozyAudio.playChime(next === 'dusk' ? 2 : 7);
		cozyStore.pushToast({
			title: next === 'dusk' ? 'Lavender Twilight' : 'Sunlit Meadow',
			subtitle: next === 'dusk' ? 'Soft evening lights are on.' : 'Back to warm morning cream.',
			emoji: next === 'dusk' ? '🌙' : '🌤️'
		});
	}
</script>

<header class="site-header" id="top">
    <div class="header-inner">
      <a href="#top" class="brand" aria-label="Cloudberry Corner home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38">
            <circle cx="32" cy="36" r="19" fill="#F4BAC6" />
            <circle cx="21" cy="37" r="12" fill="#F8CCD5" />
            <circle cx="43" cy="37" r="12" fill="#F8CCD5" />
            <circle cx="25" cy="25" r="10" fill="#FADCE2" />
            <circle cx="39" cy="25" r="10" fill="#FADCE2" />
            <path d="M32 17c-2-8 5-13 12-9-2 6-7 8-12 9z" fill="#A4CEAB" />
            <path d="M31 18c-5-6-12-7-14-1 5 4 9 3 14 1z" fill="#BBDDBB" />
            <ellipse cx="26" cy="36" rx="2.4" ry="2.8" fill="#4A3A47" />
            <ellipse cx="38" cy="36" rx="2.4" ry="2.8" fill="#4A3A47" />
            <circle cx="27" cy="34.8" r="0.9" fill="#FFFDF9" />
            <circle cx="39" cy="34.8" r="0.9" fill="#FFFDF9" />
            <ellipse cx="20.5" cy="40.5" rx="3.4" ry="2" fill="#EE90A6" opacity="0.6" />
            <ellipse cx="43.5" cy="40.5" rx="3.4" ry="2" fill="#EE90A6" opacity="0.6" />
            <path d="M29 41.2q3 3.2 6 0" stroke="#4A3A47" stroke-width="2" stroke-linecap="round" fill="none" />
          </svg>
        </span>
        <span class="brand-text">
          <strong>Cloudberry</strong>
          <small>Cozy Corner by Monica</small>
        </span>
      </a>

      <nav class="main-nav" aria-label="Primary navigation">
        <a href="#play" class="nav-link">Play</a>
        <a href="#games" class="nav-link">Games</a>
        <a href="#stickers" class="nav-link">Stickers</a>
        <a href="#sounds" class="nav-link">Sounds</a>
      </nav>

      <div class="header-actions">
        <div class="pill-stat dew-pill" bind:this={pill} title="Total Dewdrops collected across all cozy games">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M12 2.5C12 2.5 5 10.1 5 15a7 7 0 0 0 14 0c0-4.9-7-12.5-7-12.5z" fill="#9ED1EB" stroke="#6FA9C8" stroke-width="1.4" />
            <path d="M9.5 14.5a3 3 0 0 0 2 3.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.85" />
          </svg>
          <span>{cozyStore.state.dewdrops}</span>
        </div>

        <button type="button" class="icon-pill" id="btn-sound-toggle" aria-label="Toggle sound effects" aria-pressed={cozyStore.state.soundEnabled} onclick={toggleSound} title="Toggle cozy sounds">
          <svg class="icon-sound-on" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" opacity="0.18" />
            <path d="M11 5 6 9H3v6h3l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
          </svg>
          <svg class="icon-sound-off" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4V5z" />
            <path d="m16 9 5 6M21 9l-5 6" />
          </svg>
        </button>

        <button type="button" class="icon-pill" id="btn-theme-toggle" aria-label="Switch between Day and Dusk pastel theme" onclick={toggleTheme} title="Day / Lavender Dusk">
          <svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4.2" fill="#F9DB8D" />
            <path d="M12 2.5v2.2M12 19.3v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6" />
          </svg>
          <svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" fill="#E3D5F9" />
            <path d="M17 4.5v2M16 5.5h2M20 9v1.4M19.3 9.7h1.4" />
          </svg>
        </button>
      </div>
    </div>
  </header>
