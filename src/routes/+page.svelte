<script lang="ts">
	import AmbientCanvas from '#lib/components/AmbientCanvas.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import GameStage from '#lib/components/GameStage.svelte';
	import GamesShelf from '#lib/components/GamesShelf.svelte';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import SoundLounge from '#lib/components/SoundLounge.svelte';
	import StickerBook from '#lib/components/StickerBook.svelte';
	import ToastStack from '#lib/components/ToastStack.svelte';
</script>

<svelte:head>
	<title>Cloudberry Corner — A Soft Pastel Cozy Game Sanctuary</title>
	<meta name="description" content="Slow down and play three gentle pastel browser games: Dewdrop Garden, Berry Bowl, and Lantern Path. Soft ambient sounds, collectible stickers, zero rush." />
</svelte:head>

<AmbientCanvas />
<Header />

<main>
	<Hero />
	<GameStage />
	<GamesShelf />
	<StickerBook />
	<SoundLounge />
</main>

<Footer />
<ToastStack />
