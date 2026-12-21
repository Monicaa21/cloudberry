<script lang="ts">
	import { onDestroy } from 'svelte';
	import { cozyAudio, type AmbientName } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';

	let on = $state<Record<AmbientName, boolean>>({ rain: false, breeze: false, hearth: false, chimes: false });
	let remaining = $state(0);
	let activeTimer = $state<number | null>(null);
	let timerId: ReturnType<typeof setInterval> | null = null;

	const display = $derived(
		`${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
	);

	function toggleAmbient(name: AmbientName) {
		cozyAudio.unlock();
		on[name] = cozyAudio.toggleAmbient(name);
	}

	function setVolume(name: AmbientName, e: Event) {
		cozyAudio.setAmbientVolume(name, Number((e.currentTarget as HTMLInputElement).value) / 100);
	}

	function stopTimer() {
		if (timerId) clearInterval(timerId);
		timerId = null;
	}

	function startTimer(mins: number) {
		cozyAudio.unlock();
		stopTimer();
		if (mins <= 0) {
			remaining = 0;
			activeTimer = null;
			return;
		}
		activeTimer = mins;
		remaining = mins * 60;
		cozyAudio.playChime(4);
		timerId = setInterval(() => {
			remaining--;
			if (remaining <= 0) {
				stopTimer();
				activeTimer = null;
				cozyAudio.playTimerBell();
				cozyStore.pushToast({
					title: 'Cozy break complete',
					subtitle: 'Stretch your shoulders & grab a sip of water.',
					emoji: '🍵'
				});
			}
		}, 1000);
	}

	onDestroy(stopTimer);
</script>

<section class="section sounds-section" id="sounds" aria-labelledby="sounds-title">
      <div class="lounge-card">
        <div class="lounge-head">
          <div>
            <span class="section-eyebrow">Ambient sound lounge</span>
            <h2 id="sounds-title">Blend your own cozy soundtrack</h2>
            <p>Every loop is softly synthesized right in your browser — no external audio downloads required.</p>
          </div>
          <div class="timer-widget" aria-label="Cozy break timer">
            <span class="timer-label">Break timer</span>
            <span class="timer-display">{display}</span>
            <div class="timer-btns">
              <button type="button" class={["tiny-pill", { "active": activeTimer === 5 }]} onclick={() => startTimer(5)}>5m</button>
              <button type="button" class={["tiny-pill", { "active": activeTimer === 10 }]} onclick={() => startTimer(10)}>10m</button>
              <button type="button" class={["tiny-pill", { "active": activeTimer === 15 }]} onclick={() => startTimer(15)}>15m</button>
              <button type="button" class={["tiny-pill", { "active": activeTimer === 0 }]} onclick={() => startTimer(0)}>Off</button>
            </div>
          </div>
        </div>

        <div class="sound-mixers">
          <div class={["mixer-tile mixer-sky", { "is-on": on.rain }]}>
            <div class="mixer-top">
              <button type="button" class="mixer-toggle" aria-pressed={on.rain} onclick={() => toggleAmbient('rain')}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M7 14h10a4 4 0 0 0 .6-7.9A5.5 5.5 0 0 0 7.1 7.3 3.5 3.5 0 0 0 7 14z" fill="currentColor" opacity="0.2" />
                  <path d="M8.5 17.5l-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5" />
                </svg>
                <span>Soft Rain</span>
              </button>
              <span class="mixer-state">{on.rain ? 'on' : 'off'}</span>
            </div>
            <input type="range" min="0" max="100" value="55" oninput={(e) => setVolume('rain', e)} aria-label="Soft Rain volume" />
          </div>

          <div class={["mixer-tile mixer-sage", { "is-on": on.breeze }]}>
            <div class="mixer-top">
              <button type="button" class="mixer-toggle" aria-pressed={on.breeze} onclick={() => toggleAmbient('breeze')}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M3 9h10.5a2.5 2.5 0 1 0-2.5-2.5" />
                  <path d="M4 13.5h13a2.5 2.5 0 1 1-2.5 2.5" />
                  <path d="M6 18h6" />
                </svg>
                <span>Meadow Breeze</span>
              </button>
              <span class="mixer-state">{on.breeze ? 'on' : 'off'}</span>
            </div>
            <input type="range" min="0" max="100" value="48" oninput={(e) => setVolume('breeze', e)} aria-label="Meadow Breeze volume" />
          </div>

          <div class={["mixer-tile mixer-peach", { "is-on": on.hearth }]}>
            <div class="mixer-top">
              <button type="button" class="mixer-toggle" aria-pressed={on.hearth} onclick={() => toggleAmbient('hearth')}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 3c1.5 4 5 6.2 5 10.5a5 5 0 0 1-10 0c0-2.2 1.2-3.9 2-4.8.2 1.8 1.5 2.5 1.5 2.5C11 8.5 12 6 12 3z" fill="currentColor" opacity="0.22" />
                </svg>
                <span>Warm Hearth</span>
              </button>
              <span class="mixer-state">{on.hearth ? 'on' : 'off'}</span>
            </div>
            <input type="range" min="0" max="100" value="50" oninput={(e) => setVolume('hearth', e)} aria-label="Warm Hearth volume" />
          </div>

          <div class={["mixer-tile mixer-lilac", { "is-on": on.chimes }]}>
            <div class="mixer-top">
              <button type="button" class="mixer-toggle" aria-pressed={on.chimes} onclick={() => toggleAmbient('chimes')}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M5 6h14" />
                  <path d="M8 6v8M12 6v12M16 6v10" />
                  <circle cx="8" cy="15.5" r="1.5" fill="currentColor" />
                  <circle cx="12" cy="19.5" r="1.5" fill="currentColor" />
                  <circle cx="16" cy="17.5" r="1.5" fill="currentColor" />
                </svg>
                <span>Lo-Fi Chimes</span>
              </button>
              <span class="mixer-state">{on.chimes ? 'on' : 'off'}</span>
            </div>
            <input type="range" min="0" max="100" value="42" oninput={(e) => setVolume('chimes', e)} aria-label="Lo-Fi Chimes volume" />
          </div>
        </div>
      </div>
    </section>
