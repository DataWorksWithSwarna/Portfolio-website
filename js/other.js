(function () {
    var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    /* reveal */
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }) }, { threshold: .15 });
    document.querySelectorAll('.rv').forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el) });
    /* scroll: depth + parallax */
    var depth = document.getElementById('depth'), par = [].slice.call(document.querySelectorAll('[data-speed]')), tick = false;
    function onScroll() {
        if (tick) return; tick = true; requestAnimationFrame(function () {
            var y = scrollY, max = Math.max(1, document.body.scrollHeight - innerHeight);
            depth.style.opacity = (y / max * .5).toFixed(3);
            if (!reduce) par.forEach(function (p) { p.style.translate = '0 ' + (y * parseFloat(p.dataset.speed)).toFixed(1) + 'px' });
            tick = false
        })
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    /* fish + bubbles */
    var cv = document.getElementById('fish'), ctx = cv.getContext('2d'), W, H;
    function rs() { var d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0) }
    rs(); addEventListener('resize', rs);
    var m = { x: -999, y: -999, t: -1e9 };
    addEventListener('pointermove', function (e) { m.x = e.clientX; m.y = e.clientY; m.t = performance.now() }, { passive: true });
    var bub = [];
    function burst(x, y, n) { for (var i = 0; i < n; i++)bub.push({ x: x + (Math.random() - .5) * 20, y: y, r: 1 + Math.random() * 4, v: .4 + Math.random() * 1.2, p: Math.random() * 6 }) }
    addEventListener('pointerdown', function (e) { burst(e.clientX, e.clientY, 10) });
    var R = Math.random, fish = [];
    /* Optional real images: put transparent PNG/WebP files in /assets and list them here, e.g. {clown:'assets/clownfish.png'} (nose pointing right) */
    var SPRITES = {}, IMG = {};
    Object.keys(SPRITES).forEach(function (k) { var i = new Image(); i.src = SPRITES[k]; IMG[k] = i });
    var SP = {
        clown: { h: .5, c: ['#ffb24d', '#f07a14', '#c4500a'], belly: '#ffd49a', tail: '#e3600c', bands: true, len: 1 },
        tang: { h: .62, c: ['#5aa6ff', '#2766d6', '#133a94'], belly: '#8cc3ff', tail: '#ffd23c', stripe: true, len: 1 },
        yellow: { h: .58, c: ['#fff07a', '#ffc92a', '#e09a00'], belly: '#fff6b0', tail: '#ffc92a', len: 1 },
        teal: { h: .42, c: ['#a8fff6', '#34d4cc', '#0e8e9a'], belly: '#e6fffc', tail: '#34d4cc', len: 1 },
        dol: { h: .24, c: ['#a9d9ea', '#4f9bbd', '#2a6486'], belly: '#eef9fc', tail: '#3b83a6', dol: true, len: 1.7 }
    };
    function mk(type) {
        var d = type == 'dol', z = .65 + R() * .35, s = (d ? 30 + R() * 10 : 9 + R() * 9) * z;
        return { type: type, sp: SP[type], z: z, x: R() * W, y: R() * H, vx: 0, vy: 0, a: R() * 6, w: R() * 6, s: s, dol: d, max: d ? 2.4 : 1.8 + R() * 1.6, r: d ? 110 + R() * 60 : 30 + R() * 110, ph: R() * 6.28, dir: R() < .5 ? 1 : -1, t: R() * 9 }
    }
    var kinds = ['clown', 'clown', 'tang', 'tang', 'yellow', 'yellow', 'teal', 'teal', 'teal'];
    for (var i = 0; i < (innerWidth < 600 ? 9 : 16); i++)fish.push(mk(kinds[i % kinds.length]));
    fish.push(mk('dol')); fish.push(mk('dol'));
    function draw(f) {
        var sp = f.sp, s = f.s, L = s * 1.5 * sp.len, hh = s * sp.h, N = 18, top = [], bot = [], i, u, x, yo, w, amp = sp.dol ? .2 : .3;
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); if (Math.cos(f.a) < 0) ctx.scale(1, -1); ctx.globalAlpha = .55 + .45 * f.z;
        var im = IMG[f.type];
        if (im && im.naturalWidth) { ctx.rotate(Math.sin(f.t) * .07); ctx.drawImage(im, -s * 1.6, -s * 1.6 * im.naturalHeight / im.naturalWidth, s * 3.2, s * 3.2 * im.naturalHeight / im.naturalWidth * 1); ctx.restore(); return }
        function sy(u) { return Math.sin(f.t - u * 2.4) * amp * s * u * u * 1.6 }
        for (i = 0; i <= N; i++) { u = i / N; x = L * (.6 - 1.5 * u + .0); w = hh * Math.sin(Math.PI * Math.pow(u, .75) * .93 + .2) * (u > .8 ? 1 - (u - .8) * 1.6 : 1); if (sp.dol) w *= 1 + .3 * Math.sin(u * 3); yo = sy(u); top.push([x, yo - w]); bot.push([x, yo + w]) }
        var ex = top[N][0], ey = sy(1), tl = s * (sp.dol ? .9 : .8), tw = s * (sp.dol ? .9 : .62), fl = Math.sin(f.t - 2.8) * tw * .4;
        ctx.fillStyle = sp.tail; ctx.beginPath(); ctx.moveTo(ex + 2, ey);
        ctx.quadraticCurveTo(ex - tl * .4, ey - tw * .5 + fl, ex - tl, ey - tw + fl); ctx.quadraticCurveTo(ex - tl * .55, ey + fl * .4, ex - tl, ey + tw + fl); ctx.quadraticCurveTo(ex - tl * .4, ey + tw * .5 + fl, ex + 2, ey); ctx.fill();
        /* dorsal fin */
        var dx = top[6][0], dy = top[6][1]; ctx.fillStyle = sp.c[2]; ctx.beginPath(); ctx.moveTo(dx + s * .5, dy + 1); ctx.quadraticCurveTo(dx + s * .1, dy - s * (sp.dol ? .55 : .75), dx - s * .7, dy + 1); ctx.closePath(); ctx.fill();
        /* body */
        ctx.beginPath(); ctx.moveTo(top[0][0] + s * .12, sy(0));
        for (i = 0; i <= N; i++)ctx.lineTo(top[i][0], top[i][1]); for (i = N; i >= 0; i--)ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath();
        var g = ctx.createLinearGradient(0, -hh, 0, hh); g.addColorStop(0, sp.c[2]); g.addColorStop(.3, sp.c[0]); g.addColorStop(.62, sp.c[1]); g.addColorStop(1, sp.belly);
        ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
        if (sp.bands) { [.22, .52, .78].forEach(function (b, k) { var bx = L * (.6 - 1.5 * b), by = sy(b), bw = s * (k == 1 ? .22 : .14); ctx.fillStyle = '#fff'; ctx.fillRect(bx - bw / 2, by - hh * 1.3, bw, hh * 2.6); ctx.strokeStyle = 'rgba(20,10,0,.75)'; ctx.lineWidth = 1.2; ctx.strokeRect(bx - bw / 2, by - hh * 1.3, bw, hh * 2.6) }) }
        if (sp.stripe) { ctx.strokeStyle = '#0a1c4a'; ctx.lineWidth = s * .16; ctx.beginPath(); for (i = 2; i <= N; i++)ctx.lineTo(top[i][0], top[i][1] + (bot[i][1] - top[i][1]) * .38); ctx.stroke() }
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(L * .05, -hh * .45 + sy(.3), L * .38, hh * .2, 0, 0, 6.3); ctx.fill();
        if (!sp.dol) { ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; for (i = 3; i < N - 1; i += 2) { ctx.beginPath(); ctx.moveTo(top[i][0], top[i][1] + hh * .5); ctx.lineTo(top[i][0], bot[i][1] - hh * .3); ctx.stroke() } }
        ctx.restore();
        /* pectoral fin */
        var px = top[4][0], py = sy(.22) + hh * .25, fa = Math.sin(f.t * 1.3) * .4; ctx.save(); ctx.translate(px, py); ctx.rotate(.5 + fa); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(-s * .25, 0, s * .4, s * (sp.dol ? .14 : .2), 0, 0, 6.3); ctx.fill(); ctx.restore();
        /* eye + gill */
        var ey2 = top[1][0] - s * .1, eyy = sy(.07) - hh * .15; ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(top[3][0] + s * .1, sy(.17), hh * .62, -1, 1); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ey2, eyy, Math.max(1.6, s * .15), 0, 6.3); ctx.fill();
        ctx.fillStyle = '#020a14'; ctx.beginPath(); ctx.arc(ey2 + s * .025, eyy, Math.max(1, s * .09), 0, 6.3); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ey2 + s * .05, eyy - s * .04, Math.max(.5, s * .03), 0, 6.3); ctx.fill();
        ctx.restore()
    }
    function step(now) {
        ctx.clearRect(0, 0, W, H);
        var active = now - m.t < 4500;
        fish.forEach(function (f) {
            var tx, ty;
            if (active) { var an = f.ph + now * .0007 * f.dir; tx = m.x + Math.cos(an) * f.r; ty = m.y + Math.sin(an) * f.r * .7 }
            else {
                f.w += (R() - .5) * .2; tx = f.x + Math.cos(f.w) * 140; ty = f.y + Math.sin(f.w) * 80;
                if (f.x < 40) tx = f.x + 120; if (f.x > W - 40) tx = f.x - 120; if (f.y < 40) ty = f.y + 100; if (f.y > H - 40) ty = f.y - 100
            }
            var dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1, sp = f.max * Math.min(1, d / 90) + .35;
            f.vx += (dx / d * sp - f.vx) * .045; f.vy += (dy / d * sp - f.vy) * .045;
            f.x += f.vx; f.y += f.vy;
            var ta = Math.atan2(f.vy, f.vx), da = Math.atan2(Math.sin(ta - f.a), Math.cos(ta - f.a)); f.a += da * .12;
            f.t += .06 + Math.hypot(f.vx, f.vy) * .03;
            if (f.x < -80) f.x = W + 60; if (f.x > W + 80) f.x = -60; if (f.y < -80) f.y = H + 60; if (f.y > H + 80) f.y = -60;
            draw(f)
        });
        if (R() < .04) burst(R() * W, H + 6, 1);
        ctx.strokeStyle = 'rgba(180,255,250,.6)'; ctx.fillStyle = 'rgba(180,255,250,.12)'; ctx.lineWidth = 1;
        for (var i = bub.length - 1; i >= 0; i--) {
            var b = bub[i]; b.y -= b.v; b.p += .05; b.x += Math.sin(b.p) * .4;
            if (b.y < -10) { bub.splice(i, 1); continue }
            ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.3); ctx.fill(); ctx.stroke()
        }
        if (!reduce) requestAnimationFrame(step)
    }
    if (reduce) { step(0) } else { requestAnimationFrame(step) }
})();