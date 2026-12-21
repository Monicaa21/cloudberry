<script lang="ts">
	import { cozyAudio } from '#lib/audio.ts';
	import { cozyStore } from '#lib/store.svelte.ts';
	import { STICKERS, type GameId } from '#lib/stickers.ts';

	function progress(game: GameId): string {
		const group = STICKERS.filter((s) => s.game === game);
		const got = group.filter((s) => cozyStore.state.stickers.includes(s.id)).length;
		return `${got}/${group.length} stickers`;
	}

	function jump(game: GameId) {
		cozyAudio.unlock();
		cozyAudio.playChime(5);
		cozyStore.setActiveGame(game);
		document.getElementById('play')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

<section class="section games-shelf" id="games" aria-labelledby="shelf-title">
      <div class="section-head">
        <span class="section-eyebrow">Pick your mood</span>
        <h2 id="shelf-title">Three gentle games, one soft sanctuary</h2>
        <p>Switch seamlessly anytime — your garden keeps growing while you browse, and every game feeds your shared Dewdrop jar and sticker book.</p>
      </div>

      <div class="cards-grid">
        <article class="game-card card-sage">
          <div class="card-art" aria-hidden="true">
            <svg viewBox="0 0 280 150" width="100%" height="100%">
              <rect width="280" height="150" fill="#DDEEE0" />
              <circle cx="222" cy="36" r="22" fill="#FFF1BA" opacity="0.85" />
              <path d="M0 105 Q75 78 150 98 T280 90 V150 H0Z" fill="#BBDAB9" />
              <rect x="40" y="96" width="200" height="32" rx="12" fill="#C99E83" />
              <rect x="46" y="100" width="188" height="22" rx="9" fill="#9E765F" />
              <!-- Sprouts & blooms -->
              <g transform="translate(80,98)">
                <path d="M0 2 Q0 -16 0 -28" stroke="#6E9E75" stroke-width="4" stroke-linecap="round" />
                <path d="M0 -24 C-12 -24 -12 -40 0 -34 C12 -40 12 -24 0 -24Z" fill="#F4A8BB" />
              </g>
              <g transform="translate(136,99)">
                <path d="M0 2 Q2 -18 0 -32" stroke="#6E9E75" stroke-width="4" stroke-linecap="round" />
                <circle cx="0" cy="-32" r="10" fill="#FFFDF8" />
                <circle cx="0" cy="-32" r="4.5" fill="#F5CA66" />
              </g>
              <g transform="translate(194,98)">
                <path d="M0 2 Q-2 -18 0 -34" stroke="#6E9E75" stroke-width="4" stroke-linecap="round" />
                <ellipse cx="0" cy="-32" rx="6" ry="12" fill="#C9B7F2" />
              </g>
              <!-- Watering droplets -->
              <circle cx="110" cy="48" r="3.5" fill="#8BC4E6" />
              <circle cx="122" cy="60" r="3" fill="#A9D7F0" />
              <circle cx="102" cy="66" r="2.8" fill="#8BC4E6" />
              <!-- Pastel butterfly -->
              <g transform="translate(185,46) rotate(-12)">
                <ellipse cx="-5" cy="0" rx="6" ry="4" fill="#F7C2D0" />
                <ellipse cx="5" cy="0" rx="6" ry="4" fill="#F7C2D0" />
                <ellipse cx="-4" cy="5" rx="4" ry="3" fill="#FCE5A2" />
                <ellipse cx="4" cy="5" rx="4" ry="3" fill="#FCE5A2" />
              </g>
            </svg>
          </div>
          <div class="card-body">
            <div class="card-tags">
              <span>Gardening</span>
              <span>Ambient</span>
            </div>
            <h3>Dewdrop Garden</h3>
            <p>Tend 18 cozy raised soil beds, unlock cherry blossoms &amp; lanterns, watch dusk fireflies drift, and greet passing butterflies.</p>
            <div class="card-footer">
              <span class="sticker-mini">{progress('garden')}</span>
              <button type="button" class="card-play-btn" onclick={() => jump('garden')}>Play →</button>
            </div>
          </div>
        </article>

        <article class="game-card card-blush">
          <div class="card-art" aria-hidden="true">
            <svg viewBox="0 0 280 150" width="100%" height="100%">
              <rect width="280" height="150" fill="#FBE4E9" />
              <circle cx="52" cy="36" r="26" fill="#FFFDF9" opacity="0.65" />
              <circle cx="236" cy="42" r="18" fill="#FCE9B5" opacity="0.65" />
              <!-- Ceramic bowl -->
              <path d="M72 82 Q72 132 140 132 Q208 132 208 82 Z" fill="#FFFDF9" stroke="#C9A8B0" stroke-width="4" />
              <ellipse cx="140" cy="82" rx="68" ry="12" fill="#F6ECF0" stroke="#C9A8B0" stroke-width="3" />
              <!-- Cute stacked berries -->
              <circle cx="118" cy="100" r="20" fill="#B5DBB9" stroke="#769E7A" stroke-width="2" />
              <circle cx="112" cy="99" r="2" fill="#4A3A47" />
              <circle cx="124" cy="99" r="2" fill="#4A3A47" />
              <circle cx="160" cy="102" r="18" fill="#F7C4A8" stroke="#BC8A71" stroke-width="2" />
              <circle cx="155" cy="101" r="2" fill="#4A3A47" />
              <circle cx="165" cy="101" r="2" fill="#4A3A47" />
              <circle cx="140" cy="70" r="22" fill="#F3A7B5" stroke="#B67281" stroke-width="2" />
              <path d="M135 49 c2 -6 8 -6 10 0" stroke="#85B38A" stroke-width="4" stroke-linecap="round" fill="none" />
              <circle cx="133" cy="69" r="2.3" fill="#4A3A47" />
              <circle cx="147" cy="69" r="2.3" fill="#4A3A47" />
              <path d="M137 74 q3 3 6 0" stroke="#4A3A47" stroke-width="1.8" stroke-linecap="round" fill="none" />
              <circle cx="127" cy="73" r="3" fill="#E36D87" opacity="0.45" />
              <circle cx="153" cy="73" r="3" fill="#E36D87" opacity="0.45" />
              <!-- Sparkles -->
              <path d="M206 54l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#F4CC6C" />
              <circle cx="76" cy="58" r="4" fill="#C9B7F2" />
            </svg>
          </div>
          <div class="card-body">
            <div class="card-tags">
              <span>Physics Merge</span>
              <span>Score</span>
            </div>
            <h3>Berry Bowl</h3>
            <p>Drop squishy blueberries, matcha mochi, honey tarts, and taro buns into a porcelain bowl. Chain cozy combos for bonus points.</p>
            <div class="card-footer">
              <span class="sticker-mini">{progress('berry')}</span>
              <button type="button" class="card-play-btn" onclick={() => jump('berry')}>Play →</button>
            </div>
          </div>
        </article>

        <article class="game-card card-lilac">
          <div class="card-art" aria-hidden="true">
            <svg viewBox="0 0 280 150" width="100%" height="100%">
              <rect width="280" height="150" fill="#E6DFF7" />
              <!-- Soft rounded puzzle tiles -->
              <rect x="64" y="25" width="46" height="46" rx="10" fill="#FFFDF9" stroke="#C5B8E0" stroke-width="2" />
              <rect x="117" y="25" width="46" height="46" rx="10" fill="#FFFDF9" stroke="#C5B8E0" stroke-width="2" />
              <rect x="170" y="25" width="46" height="46" rx="10" fill="#FFFDF9" stroke="#C5B8E0" stroke-width="2" />
              <rect x="64" y="78" width="46" height="46" rx="10" fill="#FFFDF9" stroke="#C5B8E0" stroke-width="2" />
              <rect x="117" y="78" width="46" height="46" rx="10" fill="#FFFDF9" stroke="#C5B8E0" stroke-width="2" />
              <rect x="170" y="78" width="46" height="46" rx="10" fill="#FFFDF9" stroke="#C5B8E0" stroke-width="2" />
              <!-- Glowing connected ribbon path -->
              <path d="M87 48 H140 V101 H193" fill="none" stroke="#F6C873" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M87 48 H140 V101 H193" fill="none" stroke="#FFF4C9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 6" />
              <!-- Unlit branch -->
              <path d="M87 101 H110" fill="none" stroke="#CFC7DE" stroke-width="8" stroke-linecap="round" />
              <path d="M193 48 V71" fill="none" stroke="#CFC7DE" stroke-width="8" stroke-linecap="round" />
              <!-- Start cottage lamp & end tea lantern -->
              <circle cx="87" cy="48" r="11" fill="#F29DB0" stroke="#7A5D68" stroke-width="1.8" />
              <circle cx="87" cy="48" r="4" fill="#FFF4C2" />
              <circle cx="193" cy="101" r="12" fill="#A9CEAF" stroke="#62806A" stroke-width="1.8" />
              <circle cx="193" cy="101" r="5" fill="#FFF2B8" />
            </svg>
          </div>
          <div class="card-body">
            <div class="card-tags">
              <span>Relaxing Puzzle</span>
              <span>Infinite</span>
            </div>
            <h3>Lantern Path</h3>
            <p>Twist stone garden ribbons to weave golden light from cottage to tea house. Every generated level is guaranteed solvable.</p>
            <div class="card-footer">
              <span class="sticker-mini">{progress('lantern')}</span>
              <button type="button" class="card-play-btn" onclick={() => jump('lantern')}>Play →</button>
            </div>
          </div>
        </article>
      </div>
    </section>
