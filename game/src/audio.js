let ctx = null;
let masterGain = null;
let muted = false;

export function ensureAudio() {
    if (ctx) return;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        ctx = new AudioContext();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.15;
        masterGain.connect(ctx.destination);
    } catch (e) {
        console.error("Audio error:", e);
    }
}

export function toggleMute() {
    muted = !muted;
    if (masterGain) {
        masterGain.gain.value = muted ? 0 : 0.15;
    }
    return muted;
}

function playTone(freq, type, duration, volume, slide = 0) {
    if (!ctx || muted) return;
    try {
        if (ctx.state === 'suspended') ctx.resume();
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        if (slide) osc.frequency.exponentialRampToValueAtTime(slide, ctx.currentTime + duration);
        g.gain.setValueAtTime(volume, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    } catch (e) {}
}

function playNoise(duration, volume) {
    if (!ctx || muted) return;
    try {
        if (ctx.state === 'suspended') ctx.resume();
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        g.gain.setValueAtTime(volume, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        src.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        src.start();
    } catch (e) {}
}

export function sfx(name) {
    ensureAudio();
    switch (name) {
        case 'step': playTone(150, 'triangle', 0.05, 0.05); break;
        case 'bell':
            playTone(880, 'sine', 0.4, 0.2);
            setTimeout(() => playTone(1108.73, 'sine', 0.4, 0.2), 100);
            setTimeout(() => playTone(1318.51, 'sine', 0.4, 0.2), 200);
            break;
        case 'coin':
            playTone(987.77, 'sine', 0.1, 0.1);
            setTimeout(() => playTone(1318.51, 'sine', 0.2, 0.1), 50);
            break;
        case 'quest':
            playTone(523.25, 'square', 0.1, 0.1);
            setTimeout(() => playTone(659.25, 'square', 0.1, 0.1), 100);
            setTimeout(() => playTone(783.99, 'square', 0.3, 0.1), 200);
            break;
        case 'talk': playTone(300 + Math.random() * 200, 'triangle', 0.1, 0.1); break;
        case 'splash': playNoise(0.3, 0.1); break;
        case 'mount': playTone(200, 'sine', 0.2, 0.1, 600); break;
        case 'berry': playTone(600, 'sine', 0.1, 0.1, 800); break;
        case 'gear': playTone(400, 'square', 0.1, 0.1, 300); break;
        case 'win':
            [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
                setTimeout(() => playTone(f, 'sine', 0.6, 0.2), i * 150);
            });
            break;
        case 'click': playTone(1000, 'sine', 0.02, 0.05); break;
    }
}
