<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { cozyStore } from '#lib/store.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Muat progress dari localStorage sebelum komponen anak dibuat (app ini ssr = false).
	cozyStore.hydrate();

	// Terapkan tema (day / dusk) ke <html data-theme="...">
	$effect(() => {
		document.documentElement.dataset.theme = cozyStore.state.theme;
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
