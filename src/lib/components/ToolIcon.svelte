<script lang="ts">
	import type { DecorId } from '#lib/stickers.ts';
	import type { GardenTool } from '#lib/gardenEngine.ts';

	interface Props {
		id: GardenTool | DecorId;
	}

	let { id }: Props = $props();
</script>

<svg viewBox="0 0 28 28" width="24" height="24" aria-hidden="true">
	{#if id === 'water'}
		<path
			d="M9 11h11v9a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3v-9z"
			fill="#A5D3EC"
			stroke="#5A86A1"
			stroke-width="1.8"
		/>
		<path
			d="M9 14l-5-3v2l5 4"
			fill="#A5D3EC"
			stroke="#5A86A1"
			stroke-width="1.5"
			stroke-linejoin="round"
		/>
		<path d="M10 11a4.5 4.5 0 0 1 9 0" fill="none" stroke="#5A86A1" stroke-width="1.8" />
		<circle cx="4" cy="18" r="1.8" fill="#82BCE0" />
	{:else if id === 'tulip'}
		<path d="M14 24V13" stroke="#6E9E75" stroke-width="2.6" stroke-linecap="round" />
		<path
			d="M14 14c-6 0-7-8-2-9l2 2 2-2c5 1 4 9-2 9z"
			fill="#F39DB2"
			stroke="#9B5E6F"
			stroke-width="1.3"
		/>
	{:else if id === 'chamomile'}
		<path d="M14 24V13" stroke="#6E9E75" stroke-width="2.6" stroke-linecap="round" />
		<circle cx="14" cy="11" r="6.5" fill="#FFFDF6" stroke="#C5B69C" stroke-width="1.4" />
		<circle cx="14" cy="11" r="3" fill="#F5C962" />
	{:else if id === 'lavender'}
		<path d="M14 24V10" stroke="#6E9E75" stroke-width="2.4" stroke-linecap="round" />
		<ellipse cx="14" cy="8.5" rx="3.4" ry="4.5" fill="#BFA8EE" />
		<ellipse cx="11" cy="12.5" rx="2.7" ry="3.2" fill="#D5C5F6" />
		<ellipse cx="17" cy="12.5" rx="2.7" ry="3.2" fill="#D5C5F6" />
	{:else if id === 'strawberry'}
		<path
			d="M14 8c-6 0-8 5-6 10s6 6 6 6 4-1 6-6 0-10-6-10z"
			fill="#EE8699"
			stroke="#9E4F60"
			stroke-width="1.3"
		/>
		<path d="M10 9l4-4 4 4-4 2z" fill="#82B689" />
		<circle cx="12" cy="14" r="1" fill="#FFF2CC" />
		<circle cx="16" cy="14" r="1" fill="#FFF2CC" />
		<circle cx="14" cy="18" r="1" fill="#FFF2CC" />
	{:else if id === 'mushroom'}
		<rect
			x="11"
			y="14"
			width="6"
			height="9"
			rx="3"
			fill="#FBF1E3"
			stroke="#9C7A68"
			stroke-width="1.4"
		/>
		<path
			d="M5 16c0-7 4-11 9-11s9 4 9 11H5z"
			fill="#F2B68E"
			stroke="#9C6A50"
			stroke-width="1.4"
		/>
		<circle cx="11" cy="11" r="2" fill="#FFF5DF" />
		<circle cx="17" cy="12" r="1.5" fill="#FFF5DF" />
	{:else if id === 'sakura'}
		<rect x="12.5" y="15" width="3" height="9" rx="1.5" fill="#A67A69" />
		<circle cx="14" cy="11" r="7.5" fill="#F6B8C9" />
		<circle cx="9" cy="13" r="4.5" fill="#FAD6E0" />
		<circle cx="19" cy="13" r="4.5" fill="#F3A6BC" />
	{:else if id === 'lantern'}
		<rect x="12.5" y="16" width="3" height="8" rx="1" fill="#8E756B" />
		<rect
			x="8.5"
			y="7"
			width="11"
			height="10"
			rx="3"
			fill="#FFE79E"
			stroke="#8E756B"
			stroke-width="1.5"
		/>
		<path d="M6.5 7L14 2l7.5 5z" fill="#8E756B" />
	{:else if id === 'bench'}
		<rect
			x="5"
			y="11"
			width="18"
			height="4"
			rx="2"
			fill="#E3C4A4"
			stroke="#8E6E56"
			stroke-width="1.4"
		/>
		<rect
			x="5"
			y="16"
			width="18"
			height="3.5"
			rx="1.5"
			fill="#F2D7BC"
			stroke="#8E6E56"
			stroke-width="1.4"
		/>
		<path d="M7.5 19.5V23M20.5 19.5V23" stroke="#8E6E56" stroke-width="2.2" stroke-linecap="round" />
	{:else}
		<ellipse cx="14" cy="21" rx="8" ry="3.5" fill="#CFE5F7" stroke="#6E99BA" stroke-width="1.4" />
		<path
			d="M9 13h10a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z"
			fill="#FFFDF9"
			stroke="#B698A3"
			stroke-width="1.4"
		/>
		<path
			d="M14 13V8M14 8c-2-2-4-1-4 1M14 8c2-2 4-1 4 1"
			stroke="#89C4E4"
			stroke-width="1.8"
			stroke-linecap="round"
			fill="none"
		/>
	{/if}
</svg>
