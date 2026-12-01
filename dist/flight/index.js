/**
 * The sword flight: a small cultivator on a flying sword, steered over an ink painting.
 *
 * The world is the host's painting: its pictures of one stretch of the scroll (on the site, the very files its band
 * shows, so they come from the cache), laid side by side as the scroll lays them. On it a small cultivator stands on
 * a flying sword, drawn as the painting draws its people (a white robe over ink, a pale indigo sash, an ink head),
 * larger only so a hand can steer it; a sash, a hair ribbon and the sword's tassel stream behind, and the sword leaves
 * a thin trail of light. Mist drifts before and behind it. The view follows it along the stretch.
 *
 * Motes of light float among the peaks. Each one gathered fills the realm's line; a full line is a breakthrough to
 * the next realm (a ring of light, the realm's name). After the last, the heavenly tribulation: the sky darkens, three
 * strokes of ink lightning fall on the cultivator, it clears, and the cultivator rises out of the picture: ascended.
 * "Fly again" begins it over.
 *
 * The hand: with a mouse the cultivator follows the pointer over the picture; on a touch screen "Fly" gives the
 * picture to the finger (until "Land", or until it leaves the window), so a page is never caught by it.
 *
 * Nothing runs when nothing moves. Frames are asked for only while it is in the window and something moves: the
 * cultivator under the hand or coasting, a mote being gathered, a breakthrough or the tribulation; left alone it
 * hovers, at half the screen's rate, and stops a minute after the visitor last did anything. Where motion is not
 * wanted (`quiet`: reduced motion, or the host's own switch) it does not hover or drift by itself and the lightning
 * does not flash, and it still flies under the hand.
 *
 * The markup it runs in, its pictures and every word it shows belong to the host: README.md, "The contract".
 */
const PHONE = '(max-width: 39.99rem)';
const TOUCH = '(hover: none) and (pointer: coarse)';
const NEED = [4, 5, 6, 7]; // motes to fill each realm's line
const SLEEP_MS = 60_000;
const SELF_MS = 32;
const INK = '12, 21, 28';
const ROBE = 'rgba(248, 250, 251, 0.97)';
const SASH = 'rgba(112, 146, 184, 0.92)';
const SASH_FAINT = 'rgba(128, 160, 196, 0.85)';
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const later = () => new Promise((done) => setTimeout(done, 0));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const load = (src) => new Promise((ok, no) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => ok(img);
    img.onerror = no;
    img.src = src;
});
/** A small seeded random, so the mist and the motes lie the same way every visit. */
const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** A soft puff of mist (or, darkened, of storm cloud), drawn once into a small picture. */
function puff(R, dark) {
    const c = document.createElement('canvas');
    c.width = 400;
    c.height = 200;
    const g = c.getContext('2d');
    const rgb = dark ? '58, 70, 82' : '242, 247, 249';
    // (every puff stays inside the picture, so its edge never shows)
    for (let i = 0; i < 22; i++) {
        const t = R();
        const x = 90 + t * 220;
        const y = 100 + (R() - 0.5) * 34 * Math.sin(t * Math.PI);
        const r = 34 + R() * 44 * Math.sin(t * Math.PI);
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        const a = (dark ? 0.2 : 0.22) + R() * 0.16;
        grad.addColorStop(0, `rgba(${rgb}, ${a})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        g.fillStyle = grad;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return c;
}
/** A mote of light: a white core in a pale azurite halo. */
function moteSprite() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.12, 'rgba(252, 254, 255, 1)');
    grad.addColorStop(0.26, 'rgba(168, 210, 240, 0.8)');
    grad.addColorStop(0.55, 'rgba(96, 156, 204, 0.26)');
    grad.addColorStop(1, 'rgba(96, 156, 204, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    // a glint across it
    g.globalCompositeOperation = 'lighter';
    for (const [w, h] of [
        [26, 1.6],
        [1.6, 20],
    ]) {
        const l = g.createRadialGradient(32, 32, 0, 32, 32, Math.max(w, h));
        l.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        l.addColorStop(1, 'rgba(255, 255, 255, 0)');
        g.fillStyle = l;
        g.fillRect(32 - w, 32 - h, w * 2, h * 2);
    }
    return c;
}
/** A stroke of lightning from (x0, y0) to (x1, y1): jagged, with a branch or two. */
function bolt(R, x0, y0, x1, y1) {
    const main = [
        [x0, y0],
        [x1, y1],
    ];
    const split = (pts, depth, amp) => {
        if (!depth)
            return pts;
        const out = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
            const [ax, ay] = pts[i - 1];
            const [bx, by] = pts[i];
            const len = Math.hypot(bx - ax, by - ay);
            const nx = -(by - ay) / (len || 1);
            const ny = (bx - ax) / (len || 1);
            const k = (R() - 0.5) * amp * len;
            out.push([(ax + bx) / 2 + nx * k, (ay + by) / 2 + ny * k], [bx, by]);
        }
        return split(out, depth - 1, amp * 0.9);
    };
    const path = split(main, 6, 0.42);
    const branches = [];
    for (let b = 0; b < 2; b++) {
        const at = path[Math.floor(path.length * (0.25 + R() * 0.45))];
        const len = Math.hypot(x1 - x0, y1 - y0) * (0.18 + R() * 0.16);
        const ang = Math.atan2(y1 - y0, x1 - x0) + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.5);
        branches.push(split([at, [at[0] + Math.cos(ang) * len, at[1] + Math.sin(ang) * len]], 4, 0.4));
    }
    return { path, branches };
}
/**
 * Start the flight in its figure (the host's `[data-flight]` element: README.md, "The contract"). Resolves to what
 * undoes it. Nothing here throws: where it cannot run, it marks the figure `data-flight="off"` and the painting stays.
 */
export async function attach(el, options = {}) {
    const quiet = options.quiet ?? reducedMotion;
    const { quietEvent, qa = false } = options;
    const canvas = el.querySelector('canvas');
    const stage = canvas?.parentElement;
    const g = canvas?.getContext('2d');
    const fail = () => {
        el.dataset.flight = 'off';
        return () => { };
    };
    if (!canvas || !stage || !g)
        return fail();
    // ---- the world: the host's pictures of its stretch, side by side ----
    const phone = matchMedia(PHONE).matches;
    let data = [];
    try {
        data = JSON.parse((phone ? el.dataset.phone : el.dataset.wide) ?? '[]');
    }
    catch {
        return fail();
    }
    if (!data.length)
        return fail();
    const dense = (window.devicePixelRatio || 1) > 1.25;
    let imgs;
    try {
        imgs = await Promise.all(data.map(([files]) => load((dense && files[1]) || files[0])));
    }
    catch {
        return fail();
    }
    await later();
    // (world units are the first picture's pixels; the scroll lays the pictures out in window widths of the cut)
    const perWidth = imgs[0].naturalWidth / data[0][2];
    const H = imgs[0].naturalHeight;
    // (a phone's pictures are cut further east along the scroll: the world begins where the first one does)
    const west = data[0][1];
    const parts = data.map(([, x, w], i) => ({ img: imgs[i], x: (x - west) * perWidth, w: w * perWidth }));
    const W = Math.max(...parts.map((p) => p.x + p.w));
    // the part of the picture the flight shows: the sky, the peaks, the top of the sea of cloud
    const [Y0, Y1] = (phone ? [0.1, 0.72] : [0.05, 0.7]).map((f) => f * H);
    // ---- the words it needs ----
    const realmEl = el.querySelector('[data-realm]');
    const meterEl = el.querySelector('[data-meter]');
    const burstEl = el.querySelector('[data-burst]');
    const startBtn = el.querySelector('[data-fly-start]');
    const landBtn = el.querySelector('[data-fly-land]');
    const againBtn = el.querySelector('[data-fly-again]');
    const hintEl = el.querySelector('[data-hint-touch]');
    let words = { realms: [], trial: '', ascended: '' };
    try {
        words = JSON.parse(el.dataset.words ?? '{}');
    }
    catch {
        /* the realms stay as served */
    }
    const touchy = matchMedia(TOUCH).matches;
    if (touchy) {
        el.dataset.touch = '';
        if (hintEl?.dataset.hintTouch)
            hintEl.textContent = hintEl.dataset.hintTouch;
    }
    // ---- what it draws with ----
    const R = seeded(1082);
    const mist = [puff(R, false), puff(R, false), puff(R, false)];
    const storm = [puff(R, true), puff(R, true)];
    const mote = moteSprite();
    const veils = Array.from({ length: phone ? 9 : 12 }, (_, i) => ({
        x: (i / (phone ? 9 : 12)) * W * 1.25 + R() * 120,
        y: Y0 + (Y1 - Y0) * (0.5 + R() * 0.48),
        k: i % 3,
        near: i % 4 === 0, // a few lie before the cultivator, the rest behind
        a: 0.45 + R() * 0.35,
        sc: 0.8 + R() * 0.8,
    }));
    // ---- the cultivator ----
    const fs = phone ? 1.08 : 1.3; // its size: about 46 CSS px tall on a laptop, 38 on a phone
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let dir = 1;
    let bank = 0;
    let lean = 0;
    let camX = 0;
    let placed = false;
    let target = null; // in the stage's CSS pixels
    let flying = !touchy; // a touch screen hands the picture to the finger only after "Fly"
    let phase = 'play';
    let realm = 0;
    let qi = 0;
    let phaseT = 0;
    let t = 0;
    let shake = 0;
    let dark = 0;
    let flash = 0;
    let light = 0;
    const strikes = [1.7, 2.75, 3.7];
    let struck = 0;
    const bolts = [];
    const rings = [];
    const trail = [];
    const chain = (n) => Array.from({ length: n }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
    const sash = chain(9);
    const hair = chain(6);
    const tassel = chain(5);
    const motes = [];
    const spawn = (m, away) => {
        for (let k = 0; k < 12; k++) {
            m.x = W * (0.03 + R() * 0.94);
            m.y = Y0 + (Y1 - Y0) * (0.12 + R() * 0.7);
            if (Math.hypot(m.x - x, m.y - y) > away)
                break;
        }
        m.take = 0;
        m.ph = R() * Math.PI * 2;
    };
    // ---- the window onto it ----
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    const size = () => {
        cw = canvas.clientWidth;
        ch = canvas.clientHeight;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        const pw = Math.max(1, Math.round(cw * dpr));
        const ph = Math.max(1, Math.round(ch * dpr));
        if (canvas.width !== pw || canvas.height !== ph) {
            canvas.width = pw;
            canvas.height = ph;
        }
    };
    /** CSS pixels per world unit, and how much of the world the window shows across */
    const scale = () => ch / (Y1 - Y0);
    const across = () => cw / scale();
    const camFor = (fx) => {
        const vw = across();
        if (vw >= W)
            return (W - vw) / 2;
        return clamp(fx - vw * (dir > 0 ? 0.42 : 0.58), 0, W - vw);
    };
    const place = () => {
        // it begins hovering west of the first peak, a little above the middle of the window
        const s = scale();
        camX = across() >= W ? (W - across()) / 2 : 0;
        x = camX + (cw * 0.26) / s;
        y = Y0 + (ch * 0.4) / s;
        for (const c of [sash, hair, tassel])
            for (const b of c) {
                b.x = b.px = x;
                b.y = b.py = y;
            }
        if (!motes.length)
            for (let i = 0; i < (phone ? 12 : 18); i++) {
                const m = { x: 0, y: 0, ph: 0, take: 0, back: 0 };
                spawn(m, (cw * 0.3) / s);
                motes.push(m);
            }
        placed = true;
    };
    /**
     * A point on the cultivator in the world: on the sword (CSS px, facing east, the blade's middle at 0, 0), or, with
     * `body`, on the figure (its feet at 0, 0, before it leans), as draw() lays them.
     */
    const toWorld = (lx, ly, body = false) => {
        const s = scale();
        let px = lx;
        let py = ly;
        if (body) {
            const c = Math.cos(lean);
            const sn = Math.sin(lean);
            px = -1 + lx * c - ly * sn;
            py = -0.8 + lx * sn + ly * c;
        }
        const ax = px * fs * dir;
        const ay = py * fs;
        const c = Math.cos(bank);
        const sn = Math.sin(bank);
        return [x + (ax * c - ay * sn) / s, y + (ax * sn + ay * c) / s];
    };
    /** One ribbon: its first bead held at `at`, the rest trailing, pulled down a little and fluttering. */
    const stream = (c, at, seg, dt, flutter) => {
        const s = scale();
        const len = (seg * fs) / s;
        c[0].x = c[0].px = at[0];
        c[0].y = c[0].py = at[1];
        const grav = (60 * fs) / s;
        for (let i = 1; i < c.length; i++) {
            const b = c[i];
            const nx = b.x + (b.x - b.px) * 0.9;
            const ny = b.y + (b.y - b.py) * 0.9 + grav * dt * dt * 60;
            b.px = b.x;
            b.py = b.y;
            // the air: a flutter across the ribbon, stronger toward its end
            const f = Math.sin(t * 7.3 + i * 0.9 + flutter) * (i / c.length) * len * 0.22;
            b.x = nx - dir * (len * 0.04);
            b.y = ny + f;
        }
        for (let k = 0; k < 2; k++)
            for (let i = 1; i < c.length; i++) {
                const a = c[i - 1];
                const b = c[i];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const d = Math.hypot(dx, dy) || 1;
                const pull = (d - len) / d;
                b.x -= dx * pull;
                b.y -= dy * pull;
            }
    };
    // ---- the words in the picture ----
    const say = () => {
        if (realmEl)
            realmEl.textContent =
                phase === 'play' ? (words.realms[realm] ?? '') : phase === 'done' ? words.ascended : words.trial;
        if (meterEl)
            meterEl.style.transform = `scaleX(${phase === 'play' ? (qi / NEED[realm]).toFixed(3) : '1'})`;
    };
    const burst = (text) => {
        if (!burstEl)
            return;
        burstEl.textContent = text;
        burstEl.getAnimations().forEach((a) => a.cancel());
        burstEl.animate(quiet()
            ? [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }]
            : [
                { opacity: 0, transform: 'translate(-50%, -30%)' },
                { opacity: 1, transform: 'translate(-50%, -50%)', offset: 0.18 },
                { opacity: 1, transform: 'translate(-50%, -50%)', offset: 0.78 },
                { opacity: 0, transform: 'translate(-50%, -62%)' },
            ], { duration: phase === 'done' ? 3600 : 1900, easing: 'ease-out', fill: 'forwards' });
    };
    // ---- one step of the world ----
    const step = (dt) => {
        const s = scale();
        const calm = quiet();
        t += dt;
        // the hand, or coasting
        if (phase === 'play' || phase === 'trial') {
            if (target && flying) {
                const tx = camX + target[0] / s;
                const ty = Y0 + target[1] / s;
                const dx = tx - x;
                const dy = ty - y;
                const d = Math.hypot(dx, dy);
                const want = Math.min(640 / s, d * 3.4);
                const ux = d > 0.5 ? dx / d : 0;
                const uy = d > 0.5 ? dy / d : 0;
                const k = 1 - Math.exp(-dt * 4.2);
                vx += (ux * want - vx) * k;
                vy += (uy * want - vy) * k;
            }
            else {
                const k = Math.exp(-dt * 1.6);
                vx *= k;
                vy *= k;
            }
        }
        else if (phase === 'rise') {
            vx *= Math.exp(-dt * 3);
            vy += (-520 / s - vy) * (1 - Math.exp(-dt * 2.2));
        }
        else {
            // ascended: it waits above the picture for "Fly again"
            vx = vy = 0;
        }
        x += vx * dt;
        y += vy * dt;
        if (phase !== 'rise' && phase !== 'done') {
            x = clamp(x, 30 / s, W - 30 / s);
            y = clamp(y, Y0 + 46 / s, Y1 - 24 / s);
        }
        const sx = vx * s;
        const sy = vy * s;
        if (sx > 40)
            dir = 1;
        else if (sx < -40)
            dir = -1;
        bank += (clamp(sy / 760, -0.32, 0.32) * dir - bank) * (1 - Math.exp(-dt * 6));
        lean += (clamp(Math.abs(sx) / 900, 0, 1) * 0.3 - lean) * (1 - Math.exp(-dt * 5));
        camX += (camFor(x) - camX) * (1 - Math.exp(-dt * 2.4));
        // the ribbons and the trail
        stream(sash, toWorld(-3.8, -13.2, true), 3.1, dt, 0);
        stream(hair, toWorld(-1.2, -30.4, true), 2.3, dt, 2.1);
        stream(tassel, toWorld(-16.6, 0.6), 1.7, dt, 4.4);
        const tail = toWorld(-13, 0.6);
        const lastT = trail[trail.length - 1];
        if (!lastT || Math.hypot((tail[0] - lastT.x) * s, (tail[1] - lastT.y) * s) > 1.5)
            trail.push({ x: tail[0], y: tail[1], age: 0 });
        for (const p of trail)
            p.age += dt;
        while (trail.length && trail[0].age > 0.55)
            trail.shift();
        // the mist drifts east, slowly
        if (!calm)
            for (const v of veils)
                v.x += dt * (v.near ? 9 : 5);
        // the motes
        const [chx, chy] = toWorld(0.5, -18, true);
        for (const m of motes) {
            if (m.take < 0) {
                if (phase === 'play' && t > m.back)
                    spawn(m, (cw * 0.35) / s);
                continue;
            }
            if (m.take > 0) {
                m.take += dt / 0.32;
                m.x += (chx - m.x) * Math.min(1, dt * 14);
                m.y += (chy - m.y) * Math.min(1, dt * 14);
                if (m.take >= 1) {
                    m.take = -1;
                    m.back = t + 2 + R() * 2.5;
                    gather();
                }
                continue;
            }
            if (phase === 'play' && Math.hypot((m.x - chx) * s, (m.y - chy) * s) < 24 * fs)
                m.take = 0.001;
        }
        // what follows a breakthrough, and the tribulation
        for (const r of rings)
            r.age += dt;
        while (rings.length && rings[0].age > 1.1)
            rings.shift();
        for (const b of bolts)
            b.age += dt;
        while (bolts.length && bolts[0].age > 0.5)
            bolts.shift();
        flash = Math.max(0, flash - dt * 5);
        shake = Math.max(0, shake - dt * 3);
        if (phase === 'trial') {
            phaseT += dt;
            dark = Math.min(1, phaseT / 1.4) * (phaseT > 4.3 ? Math.max(0, 1 - (phaseT - 4.3) / 1.1) : 1);
            // (the realm's words turn light while the sky is dark)
            if (dark > 0.35)
                el.dataset.dark = '';
            else
                delete el.dataset.dark;
            while (struck < strikes.length && phaseT >= strikes[struck]) {
                struck++;
                const [bx, by] = [(x - camX) * s, (y - Y0) * s - 18 * fs];
                bolts.push({ ...bolt(R, bx + (R() - 0.5) * cw * 0.35, -8, bx, by), age: 0 });
                if (!calm)
                    flash = 1;
                shake = 1;
                rings.push({ x: chx, y: chy, age: 0.35 });
            }
            if (phaseT > 4.5)
                light = Math.min(1, (phaseT - 4.5) / 0.9);
            if (phaseT > 5.3) {
                phase = 'rise';
                phaseT = 0;
                say();
            }
        }
        else if (phase === 'rise') {
            phaseT += dt;
            light = Math.max(0, 1 - phaseT / 2.6);
            if ((y - Y0) * s < -80 * fs) {
                phase = 'done';
                dark = 0;
                say();
                burst(words.ascended);
                el.dataset.ascended = '';
            }
        }
    };
    const gather = () => {
        if (phase !== 'play')
            return;
        qi++;
        if (qi >= NEED[realm]) {
            const [cx, cy] = toWorld(0.5, -18, true);
            rings.push({ x: cx, y: cy, age: 0 });
            if (realm < NEED.length - 1) {
                realm++;
                qi = 0;
                burst(words.realms[realm] ?? '');
            }
            else {
                phase = 'trial';
                phaseT = 0;
                struck = 0;
                burst(words.trial);
            }
        }
        say();
    };
    // ---- drawing ----
    const draw = () => {
        size();
        if (!cw || !ch)
            return;
        if (!placed)
            place();
        const s = scale();
        const vw = across();
        const sh = shake ? Math.sin(t * 90) * shake * 3 : 0;
        // the painting
        g.setTransform(dpr * s, 0, 0, dpr * s, -camX * dpr * s, -Y0 * dpr * s);
        g.globalAlpha = 1;
        g.fillStyle = '#e9f0f4';
        g.fillRect(camX, Y0, vw, Y1 - Y0);
        for (const p of parts) {
            const x0 = Math.max(camX, p.x);
            const x1 = Math.min(camX + vw, p.x + p.w);
            if (x1 <= x0)
                continue;
            const kx = p.img.naturalWidth / p.w;
            const ky = p.img.naturalHeight / H;
            g.drawImage(p.img, (x0 - p.x) * kx, Y0 * ky, (x1 - x0) * kx, (Y1 - Y0) * ky, x0, Y0, x1 - x0, Y1 - Y0);
        }
        // from here on, in CSS pixels of the window
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const X = (wx) => (wx - camX) * s;
        const Y = (wy) => (wy - Y0) * s;
        const veil = (near) => {
            for (const v of veils) {
                if (v.near !== near)
                    continue;
                const span = W * 1.25;
                const wx = ((((v.x - camX * (near ? 0.25 : -0.1)) % span) + span) % span) - W * 0.12;
                const img = mist[v.k];
                const w = img.width * v.sc * (near ? 1.3 : 1) * fs;
                const h = img.height * v.sc * (near ? 1.3 : 1) * fs;
                const px = X(wx) - w / 2;
                if (px > cw || px + w < 0)
                    continue;
                g.globalAlpha = v.a * (near ? 0.75 : 1) * (1 - dark * 0.6);
                g.drawImage(img, px, Y(v.y) - h / 2, w, h);
            }
            g.globalAlpha = 1;
        };
        veil(false);
        // the motes
        for (const m of motes) {
            if (m.take < 0)
                continue;
            const pulse = 0.86 + 0.16 * Math.sin(t * 2.4 + m.ph);
            const size = (phone ? 26 : 30) * pulse * (m.take > 0 ? 1 - m.take * 0.7 : 1);
            const bob = Math.sin(t * 1.3 + m.ph) * 3;
            g.globalAlpha = (m.take > 0 ? 1 - m.take * 0.5 : 1) * (1 - dark * 0.8);
            g.drawImage(mote, X(m.x) - size / 2, Y(m.y) + bob - size / 2, size, size);
        }
        g.globalAlpha = 1;
        // the trail of light behind the sword
        if (trail.length > 1) {
            g.lineCap = 'round';
            for (let i = 1; i < trail.length; i++) {
                const a = trail[i - 1];
                const b = trail[i];
                const k = 1 - b.age / 0.55;
                g.strokeStyle = `rgba(190, 222, 244, ${(0.75 * k).toFixed(3)})`;
                g.lineWidth = (0.5 + 3.2 * k) * fs;
                g.beginPath();
                g.moveTo(X(a.x), Y(a.y));
                g.lineTo(X(b.x), Y(b.y));
                g.stroke();
            }
        }
        // the rings of a breakthrough
        for (const r of rings) {
            const k = r.age / 1.1;
            const rad = (10 + k * 230) * fs;
            const a = Math.pow(1 - k, 2);
            g.strokeStyle = `rgba(150, 198, 232, ${(0.4 * a).toFixed(3)})`;
            g.lineWidth = 7 * (1 - k) + 1;
            g.beginPath();
            g.arc(X(r.x), Y(r.y), rad, 0, Math.PI * 2);
            g.stroke();
            g.strokeStyle = `rgba(255, 255, 255, ${(0.85 * a).toFixed(3)})`;
            g.lineWidth = 1.4;
            g.stroke();
        }
        // the ribbons (behind the figure), then the cultivator on the sword
        const ribbon = (c, color, w0) => {
            g.strokeStyle = color;
            g.lineCap = 'round';
            g.lineJoin = 'round';
            for (let i = 1; i < c.length; i++) {
                g.lineWidth = Math.max(0.35, w0 * (1 - i / c.length)) * fs;
                g.beginPath();
                g.moveTo(X(c[i - 1].x) + sh, Y(c[i - 1].y));
                g.lineTo(X(c[i].x) + sh, Y(c[i].y));
                g.stroke();
            }
        };
        ribbon(sash, SASH, 2.2);
        ribbon(hair, SASH_FAINT, 1.4);
        ribbon(tassel, SASH, 1.3);
        const idle = !target || !flying ? Math.sin(t * 1.7) * 2.2 : 0;
        g.save();
        g.translate(X(x) + sh, Y(y) + idle);
        g.rotate(bank);
        g.scale(dir * fs, fs);
        // the sword's breath of light under it
        const glow = g.createRadialGradient(1, 1.5, 0, 1, 1.5, 26);
        glow.addColorStop(0, `rgba(160, 208, 238, ${(0.5 + light * 0.4).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(160, 208, 238, 0)');
        g.fillStyle = glow;
        g.save();
        g.scale(1, 0.3);
        g.fillRect(-28, -22, 56, 44);
        g.restore();
        // the blade, its edge catching the light, the guard and the grip
        g.fillStyle = 'rgba(60, 78, 92, 0.95)';
        g.beginPath();
        g.moveTo(-12, -0.95);
        g.lineTo(13.5, -0.7);
        g.lineTo(17.5, 0.05);
        g.lineTo(13.5, 0.75);
        g.lineTo(-12, 0.95);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        g.lineWidth = 0.45;
        g.beginPath();
        g.moveTo(-10.5, -0.35);
        g.lineTo(15.5, -0.15);
        g.stroke();
        g.strokeStyle = `rgba(${INK}, 0.9)`;
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(-12.2, -2.6);
        g.lineTo(-12.2, 2.6);
        g.stroke();
        g.strokeStyle = 'rgba(56, 72, 100, 0.95)';
        g.lineWidth = 1.7;
        g.beginPath();
        g.moveTo(-12.4, 0);
        g.lineTo(-16.6, 0.15);
        g.stroke();
        // the figure, standing on the blade, leaning into the flight
        g.translate(-1, -0.8);
        g.rotate(lean);
        const fl = Math.sin(t * 6.1) * 0.9;
        const stream1 = clamp((Math.hypot(vx, vy) * s) / 520, 0, 1);
        // the sleeve trailing behind
        g.fillStyle = ROBE;
        g.strokeStyle = `rgba(${INK}, 0.34)`;
        g.lineWidth = 0.75;
        g.beginPath();
        g.moveTo(-2.6, -22.2);
        g.quadraticCurveTo(-7 - stream1 * 3, -20 + fl, -9.5 - stream1 * 4, -15.4 + fl);
        g.lineTo(-7.6 - stream1 * 3, -14.6 + fl);
        g.quadraticCurveTo(-5.4, -17, -3.4, -18.2);
        g.closePath();
        g.fill();
        g.stroke();
        // the robe
        const hemBack = -6.4 - stream1 * 5.5 - fl * (0.6 + stream1);
        g.beginPath();
        g.moveTo(-3.6, -23.5);
        g.lineTo(2.8, -24);
        g.quadraticCurveTo(4.1, -21, 3.6, -18.4);
        g.lineTo(2.7, -13);
        g.quadraticCurveTo(4.4, -6.5, 5.6 + fl * 0.4, -1);
        g.quadraticCurveTo(0.6, 0.1, hemBack, -1.8);
        g.quadraticCurveTo(-4.6, -7, -3.9, -13);
        g.quadraticCurveTo(-4.5, -18.5, -3.6, -23.5);
        g.closePath();
        g.fillStyle = ROBE;
        g.fill();
        // its edges: the shade side and the hem in ink, the lit side faint, as the painting's robes are
        g.strokeStyle = `rgba(${INK}, 0.55)`;
        g.lineWidth = 0.85;
        g.beginPath();
        g.moveTo(2.8, -24);
        g.quadraticCurveTo(4.1, -21, 3.6, -18.4);
        g.lineTo(2.7, -13);
        g.quadraticCurveTo(4.4, -6.5, 5.6 + fl * 0.4, -1);
        g.quadraticCurveTo(0.6, 0.1, hemBack, -1.8);
        g.stroke();
        g.strokeStyle = `rgba(${INK}, 0.3)`;
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(hemBack, -1.8);
        g.quadraticCurveTo(-4.6, -7, -3.9, -13);
        g.quadraticCurveTo(-4.5, -18.5, -3.6, -23.5);
        g.stroke();
        // a fold, and the sash at the waist
        g.strokeStyle = `rgba(${INK}, 0.2)`;
        g.lineWidth = 0.55;
        g.beginPath();
        g.moveTo(0.4, -12.4);
        g.quadraticCurveTo(1.4, -6, 1.2, -1.2);
        g.stroke();
        g.strokeStyle = SASH;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(-3.9, -13.3);
        g.lineTo(2.8, -13.5);
        g.stroke();
        // the near arm, raised in the sword hand's sign
        g.fillStyle = ROBE;
        g.strokeStyle = `rgba(${INK}, 0.5)`;
        g.lineWidth = 0.75;
        g.beginPath();
        g.moveTo(1.8, -22.6);
        g.quadraticCurveTo(5.4, -20.4, 6.4, -18.2);
        g.lineTo(8.3, -20.6);
        g.lineTo(9, -19.8);
        g.quadraticCurveTo(7.6, -16.4, 5.6, -15.8);
        g.quadraticCurveTo(3.4, -17.6, 2.2, -19);
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = `rgba(${INK}, 0.7)`;
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(8.6, -20.3);
        g.lineTo(9.6, -22.6);
        g.stroke();
        // the head: ink, with the topknot
        g.fillStyle = `rgba(${INK}, 0.88)`;
        g.beginPath();
        g.ellipse(0.7, -27.3, 2.45, 2.75, 0.1, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(-0.3, -30.5, 1.25, 1.05, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        veil(true);
        // the tribulation: the sky darkens over the painting, storm cloud gathers, the lightning falls
        if (dark > 0) {
            const grad = g.createLinearGradient(0, 0, 0, ch);
            grad.addColorStop(0, `rgba(20, 30, 40, ${(0.5 * dark).toFixed(3)})`);
            grad.addColorStop(1, `rgba(20, 30, 40, ${(0.18 * dark).toFixed(3)})`);
            g.fillStyle = grad;
            g.fillRect(0, 0, cw, ch);
            g.globalAlpha = dark;
            for (let i = 0; i < 6; i++) {
                const img = storm[i % 2];
                const w = img.width * 1.5 * fs;
                const h = img.height * 1.3 * fs;
                g.drawImage(img, (i / 5) * cw - w / 2 + Math.sin(t * 0.4 + i) * 12, -h * 0.42 + (i % 2) * 16, w, h);
            }
            g.globalAlpha = 1;
        }
        for (const b of bolts) {
            // (it strikes, flickers once, and fades)
            const a = (1 - b.age / 0.5) * (b.age > 0.08 && b.age < 0.14 ? 0.35 : 1);
            const line = (pts, w, color) => {
                g.strokeStyle = color;
                g.lineWidth = w;
                g.beginPath();
                pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
                g.stroke();
            };
            g.lineJoin = 'miter';
            line(b.path, 14, `rgba(170, 212, 242, ${(0.22 * a).toFixed(3)})`);
            line(b.path, 6, `rgba(190, 224, 246, ${(0.4 * a).toFixed(3)})`);
            line(b.path, 3.6, `rgba(${INK}, ${(0.8 * a).toFixed(3)})`);
            line(b.path, 1.8, `rgba(255, 255, 255, ${a.toFixed(3)})`);
            for (const br of b.branches) {
                line(br, 2.4, `rgba(${INK}, ${(0.6 * a).toFixed(3)})`);
                line(br, 1, `rgba(255, 255, 255, ${(0.85 * a).toFixed(3)})`);
            }
        }
        if (flash > 0) {
            g.fillStyle = `rgba(255, 255, 255, ${(0.32 * flash).toFixed(3)})`;
            g.fillRect(0, 0, cw, ch);
        }
        if (light > 0) {
            const lx = X(x);
            const grad = g.createRadialGradient(lx, 0, 0, lx, 0, ch * 1.1);
            grad.addColorStop(0, `rgba(255, 255, 255, ${(0.7 * light).toFixed(3)})`);
            grad.addColorStop(0.5, `rgba(214, 234, 246, ${(0.3 * light).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(214, 234, 246, 0)');
            g.fillStyle = grad;
            g.fillRect(0, 0, cw, ch);
        }
    };
    // ---- the loop: only while it is in the window and something moves ----
    let raf = 0;
    let visible = false;
    let dead = false;
    let last = 0;
    let drawn = 0;
    let stirred = performance.now();
    const hovering = () => !quiet() && performance.now() - stirred < SLEEP_MS;
    const moving = () => (!!target && flying) ||
        Math.hypot(vx, vy) * scale() > 4 ||
        phase === 'trial' ||
        phase === 'rise' ||
        rings.length > 0 ||
        bolts.length > 0 ||
        trail.length > 0 ||
        motes.some((m) => m.take > 0);
    const frame = (now) => {
        raf = 0;
        if (dead)
            return;
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
        last = now;
        const busy = moving();
        if (busy || hovering()) {
            if (busy || now - drawn >= SELF_MS) {
                step(busy ? dt : Math.min(0.05, (now - drawn) / 1000));
                draw();
                drawn = now;
            }
            ask();
        }
        else {
            draw();
            last = 0;
        }
    };
    function ask() {
        if (!raf && visible && !dead)
            raf = requestAnimationFrame(frame);
    }
    // ---- the hand ----
    const local = (e) => {
        const r = canvas.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    };
    const onMove = (e) => {
        // a mouse steers by passing over the picture; a finger only once "Fly" has given it the picture, and while down
        if (e.pointerType === 'touch' && (!flying || !e.buttons))
            return;
        target = local(e);
        stirred = performance.now();
        ask();
    };
    const onDown = (e) => {
        if (e.pointerType === 'touch' && !flying)
            return;
        target = local(e);
        if (e.pointerType === 'touch')
            try {
                canvas.setPointerCapture(e.pointerId);
            }
            catch {
                /* the pointer is already gone */
            }
        stirred = performance.now();
        ask();
    };
    const onUp = (e) => {
        if (e.pointerType === 'touch')
            target = null;
        ask();
    };
    const onLeave = (e) => {
        if (e.pointerType !== 'touch')
            target = null;
        ask();
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    const setFlying = (on) => {
        flying = on || !touchy;
        if (touchy) {
            if (on)
                el.dataset.flying = '';
            else
                delete el.dataset.flying;
        }
        if (!on)
            target = null;
        stirred = performance.now();
        ask();
    };
    const onStart = () => setFlying(true);
    const onLand = () => setFlying(false);
    const onAgain = () => {
        phase = 'play';
        realm = 0;
        qi = 0;
        light = 0;
        dark = 0;
        delete el.dataset.ascended;
        const s = scale();
        x = camX + (cw * 0.2) / s;
        y = Y0 - 30 / s;
        vx = 120 / s;
        vy = 260 / s;
        for (const m of motes)
            if (m.take < 0)
                m.back = t + R();
        say();
        burst(words.realms[0] ?? '');
        stirred = performance.now();
        ask();
    };
    startBtn?.addEventListener('click', onStart);
    landBtn?.addEventListener('click', onLand);
    againBtn?.addEventListener('click', onAgain);
    const STIR = ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart'];
    const stir = () => {
        stirred = performance.now();
        ask();
    };
    STIR.forEach((type) => window.addEventListener(type, stir, { passive: true }));
    const still = () => ask();
    if (quietEvent)
        document.addEventListener(quietEvent, still);
    const seen = new IntersectionObserver((entries) => {
        const e = entries[entries.length - 1];
        visible = !!e?.isIntersecting;
        // (a finger that scrolled the flight away has given the page back)
        if (touchy && flying && (e?.intersectionRatio ?? 0) < 0.25)
            setFlying(false);
        if (visible)
            ask();
        else if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
            last = 0;
        }
    }, { threshold: [0, 0.25] });
    seen.observe(canvas);
    const sized = new ResizeObserver(() => {
        if (placed)
            camX = camFor(x);
        if (visible && !raf)
            draw();
    });
    sized.observe(canvas);
    // previews only: a handle for the tools that film it
    if (qa)
        window.__flight = {
            state: () => ({ x, y, camX, realm, qi, phase, flying }),
            /** gather `n` motes at once (to see a breakthrough, or the tribulation) */
            gather: (n) => {
                for (let i = 0; i < n; i++)
                    gather();
                stirred = performance.now();
                ask();
            },
            steer: (px, py) => {
                target = [px, py];
                flying = true;
                ask();
            },
        };
    say();
    draw();
    el.dataset.flight = 'on';
    return () => {
        dead = true;
        if (raf)
            cancelAnimationFrame(raf);
        seen.disconnect();
        sized.disconnect();
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        canvas.removeEventListener('pointerleave', onLeave);
        startBtn?.removeEventListener('click', onStart);
        landBtn?.removeEventListener('click', onLand);
        againBtn?.removeEventListener('click', onAgain);
        STIR.forEach((type) => window.removeEventListener(type, stir));
        if (quietEvent)
            document.removeEventListener(quietEvent, still);
        if (qa)
            delete window.__flight;
    };
}
