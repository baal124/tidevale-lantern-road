export function createRng(seed = 7) {
    let state = seed;
    
    // mulberry32
    function next() {
        state |= 0; state = state + 0x6D2B79F5 | 0;
        let t = Math.imul(state ^ state >>> 15, 1 | state);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }

    function range(a, b) {
        return a + next() * (b - a);
    }

    function int(a, b) {
        return Math.floor(range(a, b + 1));
    }

    function pick(arr) {
        return arr[Math.floor(next() * arr.length)];
    }

    function chance(p) {
        return next() < p;
    }

    function shuffle(arr) {
        const result = [...arr];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(next() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    return {
        next,
        range,
        int,
        pick,
        chance,
        shuffle
    };
}
