<script lang="ts">
	import type { StickerId } from '#lib/stickers.ts';

	interface Props {
		id: StickerId;
		size?: number;
	}

	let { id, size = 46 }: Props = $props();
</script>

<svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
	{#if id === 'first_sprout'}
		<circle cx="32" cy="32" r="24" fill="#E3F2E4" />
		<ellipse cx="32" cy="46" rx="14" ry="5" fill="#B58E74" />
		<path d="M32 45V27" stroke="#6B9E73" stroke-width="4" stroke-linecap="round" />
		<ellipse cx="22" cy="27" rx="9" ry="5.5" transform="rotate(-26 22 27)" fill="#93CA98" />
		<ellipse cx="42" cy="25" rx="9" ry="5.5" transform="rotate(26 42 25)" fill="#A8D6AB" />
	{:else if id === 'bloom_keeper'}
		<circle cx="32" cy="32" r="24" fill="#FDE8EE" />
		<path d="M32 49V29" stroke="#6E9E75" stroke-width="4" stroke-linecap="round" />
		<circle cx="32" cy="25" r="11" fill="#F4A3B8" />
		<circle cx="23" cy="29" r="7" fill="#FAD0DC" />
		<circle cx="41" cy="29" r="7" fill="#FAD0DC" />
		<circle cx="32" cy="25" r="4.5" fill="#FCE59B" />
	{:else if id === 'butterfly_pal'}
		<circle cx="32" cy="32" r="24" fill="#E7F0FA" />
		<ellipse cx="21" cy="27" rx="11" ry="8" transform="rotate(-22 21 27)" fill="#F7BFD0" />
		<ellipse cx="43" cy="27" rx="11" ry="8" transform="rotate(22 43 27)" fill="#F7BFD0" />
		<ellipse cx="23" cy="39" rx="8" ry="6" transform="rotate(18 23 39)" fill="#FCE39C" />
		<ellipse cx="41" cy="39" rx="8" ry="6" transform="rotate(-18 41 39)" fill="#FCE39C" />
		<ellipse cx="32" cy="33" rx="3" ry="12" fill="#5B4854" />
	{:else if id === 'mochi_maker'}
		<circle cx="32" cy="32" r="24" fill="#E6F3E7" />
		<circle cx="32" cy="34" r="17" fill="#B6DEB9" stroke="#75A37B" stroke-width="2.4" />
		<path
			d="M24 33q2.5 2.5 5 0M35 33q2.5 2.5 5 0"
			stroke="#4A3A47"
			stroke-width="2.2"
			stroke-linecap="round"
			fill="none"
		/>
		<ellipse cx="21" cy="37" rx="3.4" ry="2" fill="#EF98AC" opacity="0.65" />
		<ellipse cx="43" cy="37" rx="3.4" ry="2" fill="#EF98AC" opacity="0.65" />
		<path
			d="M29 38q3 2.5 6 0"
			stroke="#4A3A47"
			stroke-width="1.8"
			stroke-linecap="round"
			fill="none"
		/>
	{:else if id === 'sweet_score'}
		<circle cx="32" cy="32" r="24" fill="#FEF4D8" />
		<ellipse cx="32" cy="34" rx="18" ry="16" fill="#F6D580" stroke="#C5984B" stroke-width="2.4" />
		<circle cx="32" cy="34" r="10" fill="#FFF2BE" />
		<circle cx="28" cy="33" r="2" fill="#4A3A47" />
		<circle cx="36" cy="33" r="2" fill="#4A3A47" />
		<path
			d="M30 37q2 2 4 0"
			stroke="#4A3A47"
			stroke-width="1.7"
			stroke-linecap="round"
			fill="none"
		/>
	{:else if id === 'pastel_tower'}
		<circle cx="32" cy="32" r="24" fill="#F1EBFC" />
		<circle cx="32" cy="40" r="12" fill="#CBB6F0" />
		<circle cx="32" cy="27" r="9.5" fill="#F6BAC9" />
		<circle cx="32" cy="17" r="6.5" fill="#FCE59B" />
		<path
			d="M46 18l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z"
			fill="#F5C962"
		/>
	{:else if id === 'warm_spark'}
		<circle cx="32" cy="32" r="24" fill="#FFF1CF" />
		<rect
			x="23"
			y="21"
			width="18"
			height="22"
			rx="6"
			fill="#FFE28B"
			stroke="#9C755C"
			stroke-width="2.4"
		/>
		<path
			d="M18 22L32 12l14 10z"
			fill="#C49A83"
			stroke="#856556"
			stroke-width="2"
			stroke-linejoin="round"
		/>
		<rect x="29" y="43" width="6" height="8" rx="2" fill="#9C755C" />
		<circle cx="32" cy="32" r="5" fill="#FFFDF2" />
	{:else if id === 'tea_time'}
		<circle cx="32" cy="32" r="24" fill="#E6F2EB" />
		<path
			d="M18 29h24v8a12 12 0 0 1-24 0v-8z"
			fill="#FFFDF9"
			stroke="#7A9681"
			stroke-width="2.4"
		/>
		<path d="M42 31c7 0 7 9 0 9" fill="none" stroke="#7A9681" stroke-width="2.4" />
		<ellipse cx="30" cy="49" rx="16" ry="3.5" fill="#B8D9BC" />
		<path
			d="M26 22c0-4 2-4 2-7M33 22c0-4 2-4 2-7"
			fill="none"
			stroke="#B7C8BA"
			stroke-width="2.2"
			stroke-linecap="round"
		/>
	{:else}
		<circle cx="32" cy="32" r="24" fill="#FCE9EE" />
		<path
			d="M32 13l5.5 11.2 12.3 1.8-8.9 8.6 2.1 12.2L32 41l-11 5.8 2.1-12.2-8.9-8.6 12.3-1.8z"
			fill="#FCE18B"
			stroke="#CC9C49"
			stroke-width="2.2"
			stroke-linejoin="round"
		/>
		<circle cx="28" cy="30" r="1.9" fill="#4A3A47" />
		<circle cx="36" cy="30" r="1.9" fill="#4A3A47" />
		<path
			d="M29.5 34.5q2.5 2 5 0"
			stroke="#4A3A47"
			stroke-width="1.8"
			stroke-linecap="round"
			fill="none"
		/>
	{/if}
</svg>
