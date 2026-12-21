/* ============================================================================
   Cloudberry Audio — Gentle Procedural Web Audio Synthesizer (TypeScript)
   ============================================================================ */

export type AmbientName = 'rain' | 'breeze' | 'hearth' | 'chimes';

interface AmbientLayer {
	on: boolean;
	vol: number;
	node: AudioBufferSourceNode | null;
	gain: GainNode | null;
	lfo: OscillatorNode | null;
	timer: ReturnType<typeof setInterval> | null;
}

interface ToneOptions {
	type?: OscillatorType;
	gain?: number;
	delay?: number;
	attack?: number;
	slideTo?: number;
}

const PENTATONIC = [
	261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0
];

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let soundEnabled = true;

const ambients: Record<AmbientName, AmbientLayer> = {
	rain: { on: false, vol: 0.55, node: null, gain: null, lfo: null, timer: null },
	breeze: { on: false, vol: 0.48, node: null, gain: null, lfo: null, timer: null },
	hearth: { on: false, vol: 0.5, node: null, gain: null, lfo: null, timer: null },
	chimes: { on: false, vol: 0.42, node: null, gain: null, lfo: null, timer: null }
};

function ensureContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!ctx) {
		const AudioCtor =
			window.AudioContext ||
			(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!AudioCtor) return null;
		ctx = new AudioCtor();
		masterGain = ctx.createGain();
		masterGain.gain.value = soundEnabled ? 0.72 : 0;
		masterGain.connect(ctx.destination);
	}
	if (ctx.state === 'suspended') {
		void ctx.resume().catch(() => {});
	}
	return ctx;
}

function createNoiseBuffer(type: 'pink' | 'hearth', seconds: number): AudioBuffer | null {
	const audio = ensureContext();
	if (!audio) return null;
	const length = Math.floor(audio.sampleRate * seconds);
	const buf = audio.createBuffer(1, length, audio.sampleRate);
	const data = buf.getChannelData(0);

	if (type === 'pink') {
		let b0 = 0;
		let b1 = 0;
		let b2 = 0;
		let b3 = 0;
		let b4 = 0;
		let b5 = 0;
		let b6 = 0;
		for (let i = 0; i < length; i++) {
			const white = Math.random() * 2 - 1;
			b0 = 0.99886 * b0 + white * 0.0555179;
			b1 = 0.99332 * b1 + white * 0.0750759;
			b2 = 0.969 * b2 + white * 0.153852;
			b3 = 0.8665 * b3 + white * 0.3104856;
			b4 = 0.55 * b4 + white * 0.5329522;
			b5 = -0.7616 * b5 - white * 0.016898;
			data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
			b6 = white * 0.115926;
		}
	} else {
		let last = 0;
		for (let i = 0; i < length; i++) {
			const white = Math.random() * 2 - 1;
			last = (last + 0.02 * white) / 1.02;
			let sample = last * 1.4;
			if (Math.random() < 0.00055) {
				sample += (Math.random() * 2 - 1) * 0.42;
			}
			data[i] = sample;
		}
	}
	return buf;
}

function tone(freq: number, duration: number, opts: ToneOptions = {}): void {
	if (!soundEnabled) return;
	const audio = ensureContext();
	if (!audio || !masterGain) return;

	const now = audio.currentTime + (opts.delay ?? 0);
	const osc = audio.createOscillator();
	const gain = audio.createGain();
	osc.type = opts.type ?? 'sine';
	osc.frequency.setValueAtTime(freq, now);
	if (opts.slideTo) {
		osc.frequency.exponentialRampToValueAtTime(opts.slideTo, now + duration);
	}

	const peak = opts.gain ?? 0.14;
	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.linearRampToValueAtTime(peak, now + (opts.attack ?? 0.012));
	gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

	osc.connect(gain);
	gain.connect(masterGain);
	osc.start(now);
	osc.stop(now + duration + 0.03);
}

function buildAmbientLayer(name: AmbientName): void {
	const audio = ensureContext();
	if (!audio || !masterGain) return;
	const layer = ambients[name];

	if (name === 'chimes') {
		if (layer.timer) return;
		const fire = (): void => {
			if (!layer.on || !soundEnabled) return;
			const n = Math.floor(Math.random() * PENTATONIC.length);
			const f = PENTATONIC[n] ?? 523.25;
			const v = 0.08 * layer.vol;
			tone(f, 1.9, { type: 'sine', gain: v });
			tone(f * 2, 0.95, { type: 'triangle', gain: v * 0.3, delay: 0.02 });
		};
		fire();
		layer.timer = setInterval(() => {
			if (Math.random() < 0.72) fire();
		}, 2400);
		return;
	}

	if (layer.node) return;
	const buf = createNoiseBuffer(name === 'hearth' ? 'hearth' : 'pink', 4);
	if (!buf) return;

	const src = audio.createBufferSource();
	src.buffer = buf;
	src.loop = true;

	const gain = audio.createGain();
	gain.gain.value = 0.0001;

	if (name === 'rain') {
		const lp = audio.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 2100;
		const hp = audio.createBiquadFilter();
		hp.type = 'highpass';
		hp.frequency.value = 260;
		src.connect(lp);
		lp.connect(hp);
		hp.connect(gain);
		gain.connect(masterGain);
		gain.gain.setTargetAtTime(layer.vol * 0.48, audio.currentTime, 0.25);
	} else if (name === 'breeze') {
		const bp = audio.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = 520;
		bp.Q.value = 0.9;
		const lfo = audio.createOscillator();
		const lfoGain = audio.createGain();
		lfo.frequency.value = 0.14;
		lfoGain.gain.value = 260;
		lfo.connect(lfoGain);
		lfoGain.connect(bp.frequency);
		lfo.start();
		src.connect(bp);
		bp.connect(gain);
		gain.connect(masterGain);
		gain.gain.setTargetAtTime(layer.vol * 0.55, audio.currentTime, 0.35);
		layer.lfo = lfo;
	} else {
		const lp = audio.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 980;
		src.connect(lp);
		lp.connect(gain);
		gain.connect(masterGain);
		gain.gain.setTargetAtTime(layer.vol * 0.44, audio.currentTime, 0.3);
	}

	src.start();
	layer.node = src;
	layer.gain = gain;
}

function stopAmbientLayer(name: AmbientName): void {
	const layer = ambients[name];
	if (name === 'chimes') {
		if (layer.timer) {
			clearInterval(layer.timer);
			layer.timer = null;
		}
		return;
	}
	if (layer.gain && ctx) {
		layer.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
		const oldNode = layer.node;
		const oldLfo = layer.lfo;
		layer.node = null;
		layer.gain = null;
		layer.lfo = null;
		setTimeout(() => {
			try {
				oldNode?.stop();
			} catch {
				// Node may already be stopped
			}
			try {
				oldLfo?.stop();
			} catch {
				// LFO may already be stopped
			}
		}, 450);
	}
}

export const cozyAudio = {
	unlock: ensureContext,
	setEnabled(flag: boolean): void {
		soundEnabled = Boolean(flag);
		if (ctx && masterGain) {
			masterGain.gain.setTargetAtTime(soundEnabled ? 0.72 : 0, ctx.currentTime, 0.06);
		}
	},
	isEnabled: (): boolean => soundEnabled,
	playChime(noteIndex = 4): void {
		const f = PENTATONIC[Math.abs(noteIndex) % PENTATONIC.length] ?? 440;
		tone(f, 0.75, { type: 'sine', gain: 0.13 });
		tone(f * 2, 0.42, { type: 'triangle', gain: 0.045, delay: 0.01 });
	},
	playPlant(): void {
		tone(190, 0.12, { type: 'triangle', slideTo: 135, gain: 0.14 });
		tone(330, 0.18, { type: 'sine', gain: 0.06, delay: 0.03 });
	},
	playWater(): void {
		const base = 540 + Math.random() * 140;
		tone(base, 0.1, { type: 'sine', slideTo: base * 1.45, gain: 0.09 });
		tone(base * 1.25, 0.09, { type: 'sine', slideTo: base * 1.7, gain: 0.07, delay: 0.055 });
		tone(base * 1.5, 0.1, { type: 'sine', slideTo: base * 1.9, gain: 0.05, delay: 0.11 });
	},
	playHarvest(): void {
		[4, 5, 7].forEach((n, idx) => {
			const f = PENTATONIC[n] ?? 523.25;
			tone(f, 0.55, { type: 'sine', gain: 0.11, delay: idx * 0.065 });
			tone(f * 2, 0.28, { type: 'triangle', gain: 0.03, delay: idx * 0.065 });
		});
	},
	playButterfly(): void {
		[6, 8, 9].forEach((n, idx) => {
			tone(PENTATONIC[n] ?? 659.25, 0.42, { type: 'sine', gain: 0.08, delay: idx * 0.045 });
		});
	},
	playDrop(): void {
		tone(290, 0.12, { type: 'sine', slideTo: 210, gain: 0.09 });
	},
	playMerge(tier = 0): void {
		const f = PENTATONIC[Math.min(tier + 2, PENTATONIC.length - 1)] ?? 523.25;
		tone(f, 0.34, { type: 'sine', gain: 0.13 });
		tone(f * 1.5, 0.28, { type: 'triangle', gain: 0.07, delay: 0.035 });
		if (tier >= 4) {
			tone(f * 2, 0.55, { type: 'sine', gain: 0.08, delay: 0.07 });
		}
	},
	playRotate(): void {
		tone(420, 0.08, { type: 'triangle', slideTo: 510, gain: 0.08 });
	},
	playLightUp(): void {
		tone(587.33, 0.38, { type: 'sine', gain: 0.08 });
		tone(880, 0.28, { type: 'triangle', gain: 0.035, delay: 0.02 });
	},
	playWin(): void {
		[0, 2, 4, 5, 7, 9].forEach((n, i) => {
			const f = PENTATONIC[n] ?? 523.25;
			tone(f, 0.8, { type: 'sine', gain: 0.11, delay: i * 0.085 });
			tone(f * 2, 0.38, { type: 'triangle', gain: 0.032, delay: i * 0.085 });
		});
	},
	playSticker(): void {
		[4, 6, 7, 9].forEach((n, i) => {
			tone(PENTATONIC[n] ?? 523.25, 0.52, { type: 'sine', gain: 0.09, delay: i * 0.07 });
		});
	},
	playTimerBell(): void {
		tone(523.25, 2.1, { type: 'sine', gain: 0.13 });
		tone(1046.5, 1.3, { type: 'sine', gain: 0.045, delay: 0.02 });
		tone(1567.98, 0.9, { type: 'triangle', gain: 0.02, delay: 0.03 });
	},
	toggleAmbient(name: AmbientName, forceState?: boolean): boolean {
		const layer = ambients[name];
		const next = typeof forceState === 'boolean' ? forceState : !layer.on;
		layer.on = next;
		if (next) {
			ensureContext();
			buildAmbientLayer(name);
		} else {
			stopAmbientLayer(name);
		}
		return layer.on;
	},
	setAmbientVolume(name: AmbientName, value01: number): void {
		const layer = ambients[name];
		layer.vol = Math.max(0, Math.min(1, value01));
		if (layer.gain && ctx && layer.on) {
			const scale = name === 'breeze' ? 0.55 : name === 'rain' ? 0.48 : 0.44;
			layer.gain.gain.setTargetAtTime(layer.vol * scale, ctx.currentTime, 0.12);
		}
	},
	stopAllAmbients(): void {
		(['rain', 'breeze', 'hearth', 'chimes'] as AmbientName[]).forEach((name) =>
			this.toggleAmbient(name, false)
		);
	}
};
