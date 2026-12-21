<script lang="ts">
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';
	import { STICKERS } from '#lib/stickers.ts';

	const phrases = ['tap the cottage', 'tea is warm', 'take a soft breath', 'listen to the chimes', 'have a gentle day'];
	const glyphs = ['✨', '🌸', '💛', '🍃'];

	let btn: HTMLButtonElement | undefined = $state();
	let pIdx = $state(0);
	let sparks = $state<{ id: number; left: number; top: number; dx: number; dy: number; glyph: string }[]>([]);
	let sparkId = 0;

	function tilt(e: PointerEvent) {
		if (!btn) return;
		const r = btn.getBoundingClientRect();
		const px = (e.clientX - r.left) / r.width - 0.5;
		const py = (e.clientY - r.top) / r.height - 0.5;
		btn.style.transform = `rotateY(${px * 9}deg) rotateX(${-py * 7}deg)`;
	}

	function untilt() {
		if (btn) btn.style.transform = '';
	}

	function ring() {
		cozyAudio.unlock();
		cozyAudio.playChime(pIdx + 3);
		if (btn) {
			btn.classList.remove('chime-bounce');
			void btn.offsetWidth;
			btn.classList.add('chime-bounce');
		}
		pIdx = (pIdx + 1) % phrases.length;
		for (let i = 0; i < 6; i++) {
			const id = sparkId++;
			sparks.push({
				id,
				left: 44 + Math.random() * 14,
				top: 42 + Math.random() * 12,
				dx: (Math.random() - 0.5) * 110,
				dy: -40 - Math.random() * 65,
				glyph: glyphs[i % glyphs.length]
			});
			setTimeout(() => {
				sparks = sparks.filter((s) => s.id !== id);
			}, 950);
		}
	}
</script>

<section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <div class="soft-kicker">
          <span class="kicker-dot" aria-hidden="true"></span>
          Soft pastel arcade · play at your own pace
        </div>
        <h1 id="hero-title">
          A cozy little corner to <em>slow down</em> &amp; play.
        </h1>
        <p class="hero-lead">
          Water sunlit flower beds, merge sleepy pastel treats, and connect glowing lantern paths in a calm browser hideaway — complete with soft chimes and collectible stickers.
        </p>
        <div class="hero-cta">
          <a href="#play" class="btn btn-primary" id="hero-play-btn">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
              <path d="M6.2 4.3c0-.9 1-1.5 1.8-1l8.1 5.7c.7.5.7 1.5 0 2L8 16.7c-.8.5-1.8-.1-1.8-1V4.3z" />
            </svg>
            Step inside &amp; play
          </a>
          <a href="#stickers" class="btn btn-soft">
            Sticker book
            <span class="btn-badge">{cozyStore.state.stickers.length}/{STICKERS.length}</span>
          </a>
        </div>
        <div class="hero-chips">
          <span class="mini-chip"><i class="chip-dot dot-sage"></i> No timers or stress</span>
          <span class="mini-chip"><i class="chip-dot dot-blush"></i> Soft procedural audio</span>
          <span class="mini-chip"><i class="chip-dot dot-lilac"></i> Auto-saved locally</span>
        </div>
      </div>

      <!-- Interactive Storybook Window Diorama -->
      <div class="hero-diorama-wrap">
        <button type="button" class="diorama-window" id="diorama-btn" bind:this={btn} aria-label="Tap the cozy cottage to ring its wind chime and send sparkles" onpointermove={tilt} onpointerleave={untilt} onclick={ring}>
          <span class="diorama-sky-pill">{phrases[pIdx]}</span>
          <svg class="diorama-svg" viewBox="0 0 420 380" role="img" aria-label="Pastel storybook cottage on rolling meadow hills with drifting clouds, flowers, and a sleepy bunny">
            <defs>
              <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#D3E8F8" />
                <stop offset="56%" stop-color="#FBE8E2" />
                <stop offset="100%" stop-color="#FDF1CE" />
              </linearGradient>
              <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#CBE3CD" />
                <stop offset="100%" stop-color="#B7D7BD" />
              </linearGradient>
              <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#B8D9B9" />
                <stop offset="100%" stop-color="#A3CAA8" />
              </linearGradient>
              <clipPath id="archClip">
                <path d="M22 380V195C22 90 106 16 210 16s188 74 188 179v185H22z" />
              </clipPath>
            </defs>

            <!-- Arch frame fill -->
            <g clip-path="url(#archClip)">
              <rect class="diorama-sky-rect" x="0" y="0" width="420" height="380" fill="url(#skyDay)" />

              <!-- Sun / Moon glow -->
              <g class="diorama-celestial">
                <circle cx="315" cy="98" r="52" fill="#FFF3C8" opacity="0.45" />
                <circle cx="315" cy="98" r="30" fill="#FCE69D" />
              </g>

              <!-- Twinkling stars (visible mainly in Dusk theme) -->
              <g class="diorama-stars" fill="#FFF7DC">
                <circle cx="96" cy="108" r="2.2" />
                <circle cx="145" cy="70" r="1.8" />
                <circle cx="220" cy="58" r="2.5" />
                <circle cx="255" cy="118" r="1.6" />
                <circle cx="348" cy="150" r="2" />
                <circle cx="76" cy="175" r="1.8" />
              </g>

              <!-- Drifting clouds -->
              <g class="cloud cloud-a" fill="#FFFDF9" opacity="0.9">
                <circle cx="105" cy="130" r="18" />
                <circle cx="126" cy="122" r="24" />
                <circle cx="150" cy="130" r="17" />
                <rect x="98" y="130" width="58" height="17" rx="8" />
              </g>
              <g class="cloud cloud-b" fill="#FFFDF9" opacity="0.82">
                <circle cx="255" cy="166" r="13" />
                <circle cx="272" cy="160" r="18" />
                <circle cx="290" cy="166" r="12" />
                <rect x="250" y="166" width="45" height="12" rx="6" />
              </g>

              <!-- Distant lavender mountains -->
              <path d="M0 245 Q90 175 185 232 T420 220 V380 H0Z" fill="#DFD8F2" opacity="0.72" />

              <!-- Back sage hill -->
              <path d="M-10 272 Q125 198 258 256 T435 245 V385 H-10Z" fill="url(#hillBack)" />

              <!-- Chimney smoke puffs -->
              <g class="smoke-group" fill="#FFFDF9" opacity="0.72">
                <circle class="smoke s1" cx="236" cy="182" r="7" />
                <circle class="smoke s2" cx="242" cy="166" r="9.5" />
                <circle class="smoke s3" cx="252" cy="148" r="11" />
              </g>

              <!-- Cozy Pastel Cottage -->
              <g class="cottage" transform="translate(154, 180)">
                <!-- Chimney -->
                <rect x="74" y="6" width="16" height="32" rx="4" fill="#E8B9AF" stroke="#8C6C73" stroke-width="1.6" />
                <rect x="71" y="3" width="22" height="7" rx="3" fill="#F2D1C9" stroke="#8C6C73" stroke-width="1.6" />
                <!-- Main wall -->
                <rect x="14" y="42" width="84" height="62" rx="9" fill="#FFF7EC" stroke="#8C6C73" stroke-width="1.8" />
                <!-- Scalloped pastel roof -->
                <path d="M2 48 L56 8 L110 48 C113 51 111 56 106 56 H6 C1 56 -1 51 2 48Z" fill="#F0B1BE" stroke="#8C6C73" stroke-width="1.8" stroke-linejoin="round" />
                <path d="M18 48 Q27 40 36 48 T54 48 T72 48 T90 48" fill="none" stroke="#FADCE2" stroke-width="3" stroke-linecap="round" opacity="0.8" />
                <!-- Round attic window -->
                <circle cx="56" cy="36" r="8" fill="#FCE7A2" stroke="#8C6C73" stroke-width="1.6" />
                <path d="M56 28v16M48 36h16" stroke="#8C6C73" stroke-width="1.2" />
                <!-- Arched front door -->
                <path d="M44 104V76a12 12 0 0 1 24 0v28z" fill="#C7D7E8" stroke="#8C6C73" stroke-width="1.6" />
                <circle cx="62" cy="88" r="2.2" fill="#EBC369" />
                <!-- Side glowing windows -->
                <rect x="23" y="68" width="15" height="17" rx="5" fill="#FCE7A2" stroke="#8C6C73" stroke-width="1.5" />
                <rect x="74" y="68" width="15" height="17" rx="5" fill="#FCE7A2" stroke="#8C6C73" stroke-width="1.5" />
                <path d="M30.5 68v17M23 76.5h15M81.5 68v17M74 76.5h15" stroke="#8C6C73" stroke-width="1.1" />
                <!-- Window flower boxes -->
                <rect x="21" y="83" width="19" height="5" rx="2" fill="#D5A98C" />
                <rect x="72" y="83" width="19" height="5" rx="2" fill="#D5A98C" />
                <circle cx="26" cy="82" r="2.5" fill="#F29DB0" />
                <circle cx="31" cy="81" r="2.5" fill="#FFF3B2" />
                <circle cx="35" cy="82" r="2.5" fill="#D5C2F5" />
                <circle cx="77" cy="82" r="2.5" fill="#F29DB0" />
                <circle cx="82" cy="81" r="2.5" fill="#FFF3B2" />
                <circle cx="86" cy="82" r="2.5" fill="#D5C2F5" />
              </g>

              <!-- Winding cream pebble path -->
              <path d="M196 284 Q170 315 210 342 T202 385 H238 Q242 350 222 332 T222 284Z" fill="#F9EEDF" />
              <ellipse cx="206" cy="306" rx="8" ry="4" fill="#EFE0CE" />
              <ellipse cx="220" cy="326" rx="9" ry="4.5" fill="#EFE0CE" />
              <ellipse cx="212" cy="354" rx="11" ry="5" fill="#EFE0CE" />

              <!-- Front hill -->
              <path d="M-12 316 Q96 276 196 312 T432 292 V385 H-12Z" fill="url(#hillFront)" />

              <!-- Left pastel tree -->
              <g transform="translate(88, 224)">
                <rect x="15" y="42" width="10" height="36" rx="5" fill="#C49A83" />
                <circle cx="20" cy="30" r="25" fill="#F5C7D4" />
                <circle cx="7" cy="39" r="15" fill="#FADCE5" />
                <circle cx="34" cy="38" r="16" fill="#F2B8C8" />
              </g>

              <!-- Right sage bush & lantern -->
              <g transform="translate(310, 272)">
                <circle cx="14" cy="18" r="14" fill="#9BC2A2" />
                <circle cx="29" cy="16" r="17" fill="#A9CFAF" />
                <circle cx="44" cy="21" r="12" fill="#9BC2A2" />
                <circle cx="17" cy="15" r="3" fill="#F7C2CF" />
                <circle cx="31" cy="10" r="3" fill="#FFF0A8" />
                <circle cx="38" cy="20" r="2.8" fill="#DDD0F5" />
              </g>

              <!-- Tiny garden lantern -->
              <g transform="translate(150, 286)">
                <rect x="6" y="14" width="3" height="22" rx="1.5" fill="#8C736B" />
                <rect x="2" y="4" width="11" height="12" rx="3" fill="#FFE8A3" stroke="#8C736B" stroke-width="1.3" />
                <circle cx="7.5" cy="10" r="10" fill="#FFE89C" opacity="0.28" class="lantern-aura" />
                <path d="M0 4 L7.5 -2 L15 4Z" fill="#8C736B" />
              </g>

              <!-- Sleepy bunny friend on front meadow -->
              <g class="diorama-bunny" transform="translate(278, 304)">
                <ellipse cx="20" cy="31" rx="16" ry="5" fill="#83A889" opacity="0.45" />
                <!-- Ears -->
                <ellipse cx="14" cy="5" rx="4.5" ry="11" transform="rotate(-14 14 5)" fill="#FFF9F2" stroke="#8C736B" stroke-width="1.3" />
                <ellipse cx="14" cy="5" rx="2.2" ry="6.5" transform="rotate(-14 14 5)" fill="#F6C8D2" />
                <ellipse cx="25" cy="4" rx="4.5" ry="11" transform="rotate(12 25 4)" fill="#FFF9F2" stroke="#8C736B" stroke-width="1.3" />
                <ellipse cx="25" cy="4" rx="2.2" ry="6.5" transform="rotate(12 25 4)" fill="#F6C8D2" />
                <!-- Body & Head -->
                <ellipse cx="20" cy="21" rx="14" ry="12" fill="#FFF9F2" stroke="#8C736B" stroke-width="1.3" />
                <circle cx="33" cy="25" r="4.5" fill="#FFF9F2" stroke="#8C736B" stroke-width="1.2" />
                <!-- Face -->
                <path d="M12.5 19.5 q2 1.8 4 0M20.5 19.5 q2 1.8 4 0" stroke="#4A3A47" stroke-width="1.5" stroke-linecap="round" fill="none" />
                <ellipse cx="10.5" cy="22.5" rx="2.8" ry="1.6" fill="#F2A4B5" opacity="0.65" />
                <ellipse cx="26.5" cy="22.5" rx="2.8" ry="1.6" fill="#F2A4B5" opacity="0.65" />
                <circle cx="18.5" cy="22" r="1.4" fill="#F296AA" />
              </g>

              <!-- Swaying pastel tulips foreground -->
              <g class="flower-sway" transform="translate(88, 326)">
                <path d="M0 32 Q-3 18 0 8" stroke="#7BA682" stroke-width="2.6" fill="none" stroke-linecap="round" />
                <path d="M0 9 C-8 9 -8 -2 0 1 C8 -2 8 9 0 9Z" fill="#F4A8BB" />
              </g>
              <g class="flower-sway flower-delay" transform="translate(110, 336)">
                <path d="M0 28 Q3 14 0 6" stroke="#7BA682" stroke-width="2.4" fill="none" stroke-linecap="round" />
                <path d="M0 7 C-7 7 -7 -2 0 1 C7 -2 7 7 0 7Z" fill="#FCE292" />
              </g>
              <g class="flower-sway" transform="translate(342, 332)">
                <path d="M0 26 Q-2 14 0 6" stroke="#7BA682" stroke-width="2.4" fill="none" stroke-linecap="round" />
                <path d="M0 7 C-7 7 -7 -2 0 1 C7 -2 7 7 0 7Z" fill="#C9B7F2" />
              </g>
              <g class="flower-sway flower-delay" transform="translate(164, 344)">
                <circle cx="0" cy="0" r="4.5" fill="#FFFDF9" />
                <circle cx="0" cy="0" r="2.2" fill="#F6CF69" />
              </g>
              <g class="flower-sway" transform="translate(248, 348)">
                <circle cx="0" cy="0" r="4.5" fill="#FFFDF9" />
                <circle cx="0" cy="0" r="2.2" fill="#F6CF69" />
              </g>
            </g>

            <!-- Soft storybook arch border -->
            <path d="M22 380V195C22 90 106 16 210 16s188 74 188 179v185" fill="none" stroke="var(--card-border-strong)" stroke-width="6" />
            <path d="M22 380V195C22 90 106 16 210 16s188 74 188 179v185" fill="none" stroke="#FFFDF9" stroke-width="3" opacity="0.7" />
          </svg>
          <span class="diorama-burst" aria-hidden="true">
            {#each sparks as sp (sp.id)}
              <span class="sparkle-pop" style="left:{sp.left}%;top:{sp.top}%;--dx:{sp.dx}px;--dy:{sp.dy}px">{sp.glyph}</span>
            {/each}
          </span>
        </button>
      </div>
    </section>
