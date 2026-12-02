/* DEAD LOAD — touch controls for iOS.
   Drives the game's own input object (window.__dlInput) rather than faking
   pointer-lock: left floating stick -> pad.mx/mz, right drag -> dx/dy,
   buttons -> key codes / mouse bitmask. */
(() => {
  // Published build only: the touch overlay covers the window, so it must not
  // load on a machine with a mouse and a keyboard (the game's own controls are
  // better there). Re-apply this line after copying ../web/touch.js over.
  if (!matchMedia('(hover: none) and (pointer: coarse)').matches) return;
  const CSS = `
#dlt{position:fixed;inset:0;z-index:40;display:none;touch-action:none;
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
  font:600 11px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.08em}
body.play #dlt{display:block}
body.play .hud{pointer-events:none}
body.play .hud .br,body.play .hud .bc{display:none}
/* The keyboard controls card (shown 14 s on first run, toggled by H) is
   useless without a keyboard and there is no H key to dismiss it. */
.helpcard{display:none!important}
/* The HUD is laid out for a desktop window: shrink it and clear the corners
   our own buttons occupy. */
body.play .hud .tl{left:calc(96px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));transform:scale(.58);transform-origin:0 0}
body.play .hud .tr{right:calc(16px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));transform:scale(.58);transform-origin:100% 0}
body.play .diag{left:calc(96px + env(safe-area-inset-left));top:calc(70px + env(safe-area-inset-top));transform:scale(.52);transform-origin:0 0}
body.play .hud .bl{left:calc(14px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));transform:scale(.58);transform-origin:0 100%}
#dlt .z{position:absolute;pointer-events:auto}
#dlt .move{left:78px;bottom:0;width:40%;height:78%}
#dlt .look{right:0;top:0;width:54%;height:100%}
#dlt b{position:absolute;display:grid;place-items:center;pointer-events:auto;
  border:1px solid rgba(255,255,255,.28);border-radius:50%;
  background:rgba(12,16,20,.34);color:rgba(255,255,255,.82);
  text-transform:uppercase;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
#dlt b.on{background:rgba(255,255,255,.82);color:#0b0f13;border-color:#fff}
#dlt b.sq{border-radius:7px}
#dlt #stick{position:absolute;width:132px;height:132px;border-radius:50%;
  border:1px solid rgba(255,255,255,.2);background:rgba(12,16,20,.2);
  display:none;pointer-events:none;transform:translate(-50%,-50%)}
#dlnote{position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top));transform:translateX(-50%);
  z-index:60;max-width:76%;padding:9px 14px;border-radius:8px;text-align:center;
  background:rgba(120,30,20,.9);color:#fff;border:1px solid rgba(255,255,255,.35);
  font:600 13px/1.35 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em}
#dlt #knob{position:absolute;left:50%;top:50%;width:52px;height:52px;border-radius:50%;
  background:rgba(255,255,255,.3);border:1px solid rgba(255,255,255,.5);
  transform:translate(-50%,-50%)}
/* The title screen is a fixed 520x443 box and a phone gives it neither
   dimension: 375 px across upright, 360-400 px tall on its side. Its flex
   centring puts the overflow out of reach rather than scrolling, so the logo
   loses its top and Settings its bottom. Shrink it to fit. The other menus
   are sized from the viewport and are left alone. */
@media (max-height:480px){.menu.title>*{transform:scale(.78);transform-origin:center}}
@media (max-width:560px){.menu.title>*{transform:scale(.7);transform-origin:center}}
/* Below about 780 px the 1-4 buttons sit on top of the HUD's top-left block
   (site name and target), so drop that block under them. */
@media (max-width:780px){
  body.play .hud .tl{top:calc(52px + env(safe-area-inset-top))}
  body.play .diag{top:calc(110px + env(safe-area-inset-top))}
}
`;
  const BTNS = [
    // id,    label,   kind,        css
    ['fire',  'Work',  'm1',  'right:calc(18px + env(safe-area-inset-right));bottom:calc(26px + env(safe-area-inset-bottom));width:92px;height:92px;font-size:13px'],
    ['grab',  'Grab',  'm2',  'right:calc(122px + env(safe-area-inset-right));bottom:calc(30px + env(safe-area-inset-bottom));width:62px;height:62px'],
    ['jump',  'Jump',  'Space',   'right:calc(28px + env(safe-area-inset-right));bottom:calc(130px + env(safe-area-inset-bottom));width:72px;height:72px'],
    ['down',  'Desc',  'KeyC',    'right:calc(116px + env(safe-area-inset-right));bottom:calc(104px + env(safe-area-inset-bottom));width:58px;height:58px'],
    ['boost', 'Boost', 'ShiftLeft','right:calc(18px + env(safe-area-inset-right));bottom:calc(212px + env(safe-area-inset-bottom));width:58px;height:58px'],
    ['fly',   'Fly',   'KeyF',    'right:calc(86px + env(safe-area-inset-right));bottom:calc(206px + env(safe-area-inset-bottom));width:58px;height:58px'],
    ['melee', 'Melee', 'KeyE',    'left:calc(16px + env(safe-area-inset-left));top:46%;width:50px;height:50px'],
    ['boom',  'Boom',  'KeyR',    'left:calc(16px + env(safe-area-inset-left));top:calc(46% + 58px);width:50px;height:50px'],
    ['slow',  'Slow',  'AltLeft', 'left:calc(16px + env(safe-area-inset-left));top:calc(46% - 58px);width:50px;height:50px'],
  ];
  const TAPS = [
    ['w1', '1', 'Digit1', 0], ['w2', '2', 'Digit2', 1],
    ['w3', '3', 'Digit3', 2], ['w4', '4', 'Digit4', 3],
  ];

  const LOOK = 2.4;      // px -> game look units
  const DEAD = 6;        // stick dead zone, px
  const RANGE = 58;      // stick full deflection, px

  let I = null;

  // When iOS tears down the web content process the native side reloads us with
  // ?killed=N (plus how much memory was left and whether iOS had warned us).
  // Say so, rather than letting it look like a bug.
  function note(text) {
    const n = document.createElement('div');
    n.id = 'dlnote'; n.textContent = text;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 9000);
  }

  // The rubble cannot survive a memory kill, but the trip back to the game can:
  // remember which menu entry started play, and click it again after the reload.
  const MODE = 'deadload.ios.mode';
  let lastButton = '';

  function rememberMode() {
    addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('button');
      if (b) lastButton = b.textContent.trim();
    }, true);
    new MutationObserver(() => {
      if (document.body.classList.contains('play') && lastButton) {
        localStorage.setItem(MODE, lastButton);
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function resume() {
    const want = localStorage.getItem(MODE);
    if (!want) return;
    let tries = 0;
    const t = setInterval(() => {
      if (++tries > 60) { clearInterval(t); return; }   // 30 s then leave the menu alone
      const b = [...document.querySelectorAll('button')]
        .find((x) => x.textContent.trim() === want);
      if (!b) return;
      clearInterval(t);
      b.click();
    }, 500);
  }

  // Measured, 29 Nov: memory is NOT what kills us. Over 11 500 fractures the
  // physics module held 164 -> 216 MB, the vertex buffer never moved and the
  // content process peaked at 395 MB. What a collapse does do is reallocate the
  // geometry buffers (growV/growI), which asks the GPU process for a second
  // copy of a 40-90 MB buffer in one frame. The engine now starts with buffers
  // big enough that a session never reallocates them; this records what the
  // state was, so a kill that still happens says which of the two it was.
  const LAST = 'deadload.ios.last';
  // Les tableaux que le worker alloue à neuf (.slice()) et transfère par image.
  const FRAME_ARRAYS = ['xf', 'state', 'ev', 'pages', 'groups', 'dbg',
                        'vupd', 'vdata', 'iupd', 'idata'];
  const HOLD_BUDGET = 600 * 1048576;
  const KILLS = 'deadload.ios.kills';

  function sample() {
    const g = window.game;
    if (!g || !g.R || !g.sim) return null;
    const s = g.sim.s1 || [];
    return {
      fps: Math.round(1000 / Math.max(0.1, g.frameMs || 0)),
      pages: s[90] | 0, bodies: s[73] | 0, frac: s[80] | 0,
      wasm: Math.round((window.__dlWasm || 0) / 1048576),
      vcap: Math.round((g.R.vcap * 32) / 1048576),
      idx: Math.round((g.R.icap * 8) / 1048576),
      grew: g.R.grew | 0,
      sub: window.__dlSub | 0, rng: window.__dlRng | 0,
      worst: Math.round(g.worst || 0), cpu: Math.round(g.cpuMs || 0),
      dc: window.__dlDC | 0, dp: window.__dlDP | 0,
      fb: Math.round((window.__dlFB | 0) / 1048576),
        wMin: window.__dlWMin | 0, wMax: window.__dlWMax | 0, bMax: window.__dlBMax | 0,
      md: g.R.md ? 1 : 0, lost: window.__dlLost | 0,
      af: window.__dlAFAll | 0, gap: window.__dlGap | 0,
      af2: window.__dlAF2 | 0, gap2: window.__dlGap2 | 0,
      gpu: window.__dlGpuAll | 0, gpu2: window.__dlGpu2 | 0,
      room: window.__dlRoom === undefined ? -1 : window.__dlRoom,
      roomMin: window.__dlRoomMin === undefined ? -1 : window.__dlRoomMin,
      tot: Math.round((window.__dlTotal || 0) / 1048576),
      held: Math.round((window.__dlHeld || 0) / 1048576),
      q: g.save && g.save.set ? g.save.set.quality : -1,
      // Horodatage du relevé : comparé à l'heure du kill, il donne le temps
      // pendant lequel le thread principal n'a plus rien écrit. Un blocage
      // fatal est invisible autrement, puisque le dernier relevé est par
      // définition le dernier moment où le thread répondait encore.
      t: Date.now(),
    };
  }

  function watch() {
    // Retard de ce tick de 100 ms = temps pendant lequel le thread principal
    // n'a rien pu exécuter, d'où qu'il vienne.
    const tn = performance.now();
    // iOS suspend les timers quand l'app passe derrière : le tick reprend des
    // secondes plus tard et ce n'est pas un blocage. On jette ce tick-là.
    if (!window.__dlVisHook) {
      window.__dlVisHook = 1;
      document.addEventListener('visibilitychange', () => { window.__dlSkipGap = 1; });
    }
    let gapNow = window.__dlT ? (tn - window.__dlT) | 0 : 0;
    if (window.__dlSkipGap || document.hidden) { gapNow = 0; window.__dlSkipGap = 0; }
    if (gapNow > (window.__dlGap | 0)) window.__dlGap = gapNow;
    window.__dlT = tn;
    const g = window.game;
    if (g && g.R && !g.R.__dlWasmHook) {
      g.R.__dlWasmHook = 1;
      const af = g.R.applyFrame.bind(g.R);
      const hold = location.search.includes('hold');
      g.R.applyFrame = (f) => {
        // Battement du worker. Le build 22 a montre que le thread principal
        // repond encore a l'instant du kill : la mort est ailleurs. Le worker
        // porte la physique et le wasm, et on ne l'a jamais mesure. Chaque
        // image recue est une preuve de vie ; l'app lit l'age de la derniere a
        // chaque sonde, et sait donc, au moment du kill, depuis combien de
        // temps le worker s'etait tu.
        window.__dlWrkT = performance.now();
        window.__dlWasm = f.wasmBytes || window.__dlWasm;
        const t0 = performance.now();
        const r = af(f);
        const d = performance.now() - t0;
        if (d > (window.__dlAF | 0)) window.__dlAF = d | 0;
        // Le worker alloue un ArrayBuffer neuf par image et le transfère ; le
        // thread principal le lâche après upload. Ce compteur dit ce que
        // WebContent alloue et jette vraiment — hors tas wasm, hors tampons GL,
        // donc invisible à tous les autres compteurs.
        let n = 0;
        for (const k of FRAME_ARRAYS) if (f[k] && f[k].byteLength) n += f[k].byteLength;
        window.__dlTotal = (window.__dlTotal || 0) + n;
        // ?hold : on garde ces tampons au lieu de les lâcher, jusqu'au budget.
        // Si l'empreinte de WebContent est le mur, la page doit mourir bien
        // plus tôt ; si elle meurt au même endroit, l'empreinte est éliminée.
        if (hold && n) {
          const keep = window.__dlHold || (window.__dlHold = []);
          keep.push(FRAME_ARRAYS.map((k) => f[k]).filter(Boolean));
          window.__dlHeld = (window.__dlHeld || 0) + n;
          while (window.__dlHeld > HOLD_BUDGET && keep.length > 1) {
            let m = 0;
            for (const a of keep[0]) m += a.byteLength;
            keep.shift();
            window.__dlHeld -= m;
          }
        }
      };
    }
    if (g && g.R) {
      // Worst second, not the instant value: the spike is what matters.
      window.__dlSub = Math.max(window.__dlSub | 0, g.R.subCalls | 0);
      window.__dlRng = Math.max(window.__dlRng | 0, g.R.subRanges | 0);
      window.__dlDC = Math.max(window.__dlDC | 0, g.R.dCalls | 0);
      window.__dlDP = Math.max(window.__dlDP | 0, g.R.dPages | 0);
      window.__dlFB = Math.max(window.__dlFB | 0, g.R.frameBytes | 0);
      g.R.subCalls = 0; g.R.subRanges = 0; g.R.dCalls = 0; g.R.dPages = 0;
    }
    // Retard du GPU : on pose une barrière et on mesure le temps qu'elle met à
    // être franchie. C'est le seul moyen de voir le GPU prendre du retard —
    // aucun compteur JS ne le montre.
    const gl = g && g.R && g.R.gl;
    if (gl && gl.fenceSync) {
      if (window.__dlFence) {
        // Le relevé passe par ce tick de 100 ms : un thread principal bloqué
        // gonfle la mesure d'autant. Sans retirer ce retard on lit deux fois le
        // même blocage — build 14 affichait 826 ms des deux côtés.
        window.__dlFenceStall = (window.__dlFenceStall || 0) + Math.max(0, gapNow - 110);
        if (gl.getSyncParameter(window.__dlFence, gl.SYNC_STATUS) === gl.SIGNALED) {
          const d = Math.max(0,
            (performance.now() - window.__dlFenceT - window.__dlFenceStall) | 0);
          gl.deleteSync(window.__dlFence);
          window.__dlFence = null;
          window.__dlGpuNow = d;
          if (d > (window.__dlGpuAll | 0)) window.__dlGpuAll = d;
        }
      } else {
        window.__dlFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        window.__dlFenceT = performance.now();
        window.__dlFenceStall = 0;
        gl.flush();
      }
    }
    const cv = document.querySelector('canvas');
    if (cv && !cv.__dlLostHook) {
      cv.__dlLostHook = 1;
      cv.addEventListener('webglcontextlost', () => {
        window.__dlLost = 1;
        try { localStorage.setItem(LAST, JSON.stringify(sample())); } catch {}
        // localStorage peut ne pas \u00eatre \u00e9crit si le process meurt dans la
        // foul\u00e9e ; ce message part en IPC vers l'app et lui survit.
        try { window.webkit.messageHandlers.dl.postMessage('gllost'); } catch {}
      });
    }
    // Trajectoire glissante sur deux secondes : un pic juste avant le kill ne
    // doit pas tomber entre deux relevés.
    const wNow = Math.round((window.__dlWasm | 0) / 1048576);
    const bNow = g && g.sim && g.sim.s1 ? g.sim.s1[73] | 0 : 0;
    const ring = window.__dlRing || (window.__dlRing = []);
    // Valeur de CE tick, puis remise à zéro : le max depuis le lancement est
    // dominé par le chargement du monde et ne dit rien du moment du kill.
    const afNow = window.__dlAF | 0;
    window.__dlAF = 0;
    if (afNow > (window.__dlAFAll | 0)) window.__dlAFAll = afNow;
    const gpuNow = window.__dlGpuNow | 0;
    window.__dlGpuNow = 0;
    ring.push([wNow, bNow, gapNow, afNow, gpuNow]);
    if (ring.length > 20) ring.shift();
    window.__dlWMin = Math.min.apply(null, ring.map((r) => r[0]));
    window.__dlWMax = Math.max.apply(null, ring.map((r) => r[0]));
    window.__dlBMax = Math.max.apply(null, ring.map((r) => r[1]));
    window.__dlGap2 = Math.max.apply(null, ring.map((r) => r[2] | 0));
    window.__dlAF2 = Math.max.apply(null, ring.map((r) => r[3] | 0));
    window.__dlGpu2 = Math.max.apply(null, ring.map((r) => r[4] | 0));
    // iOS impose \u00e0 WebContent un plafond m\u00e9moire qui lui est propre, bien
    // en dessous de la m\u00e9moire libre de l'appareil, et rien ne l'expose. On
    // le sonde : une allocation trop grande l\u00e8ve RangeError sans tuer le
    // process, donc la plus grande qui passe mesure la marge restante.
    if (tn - (window.__dlProbeT || 0) > 2000) {
      window.__dlProbeT = tn;
      let mb = 0;
      for (const n of [512, 256, 128, 64, 32, 16, 8]) {
        try { new ArrayBuffer(n * 1048576); mb = n; break; } catch {}
      }
      window.__dlProbeMs = Math.round(performance.now() - tn);
      window.__dlRoom = mb;
      if (window.__dlRoomMin === undefined || mb < window.__dlRoomMin) {
        window.__dlRoomMin = mb;
      }
      // La sonde elle-m\u00eame prend du temps : ne pas la compter comme un blocage.
      window.__dlSkipGap = 1;
    }
    const s = sample();
    if (s) { try { localStorage.setItem(LAST, JSON.stringify(s)); } catch {} }
    if (s && location.search.includes('beacon') && tn - (window.__dlBeaconT || 0) > 1000) {
      window.__dlBeaconT = tn;
      fetch('/beacon?s=' + encodeURIComponent(JSON.stringify(s))).catch(() => {});
    }
  }

  function reportCrash() {
    const p = new URLSearchParams(location.search);
    const killed = Number(p.get('killed') || 0);
    // L'app passe l'heure exacte du kill ; sinon on prend le chargement.
    const killAt = Number(p.get('at') || 0) || Date.now();
    setInterval(watch, 100);
    if (!killed) return;
    let last = null;
    try { last = JSON.parse(localStorage.getItem(LAST) || 'null'); } catch {}
    // Keep the last few, so the state before each kill can be read back later.
    try {
      const h = JSON.parse(localStorage.getItem(KILLS) || '[]');
      h.push({ at: Date.now(), killed, free: p.get('free'), warned: p.get('warned'), last });
      localStorage.setItem(KILLS, JSON.stringify(h.slice(-6)));
    } catch {}
    const free = p.get('free'), warned = p.get('warned') === '1';
    const dev = p.get('dev'), total = p.get('total'), devwarn = p.get('devwarn');
    const glAgo = Number(p.get('gllost') || -1);
    // Code rendu par la SPI WebKit. L'ordre de cet enum a bouge entre versions
    // et j'ai d'abord lu le 3 comme un crash a tort : on n'affiche plus que le
    // numero brut tant qu'il n'est pas calibre sur une mort dont on connait la
    // cause.
    const why = Number(p.get('why'));
    const whyTxt = Number.isFinite(why) && why >= 0
      ? `raison WebKit n\u00b0${why}`
      : 'raison WebKit indisponible';
    // Gel du thread principal mesure PAR L'APP, qui survit au kill. La page ne
    // peut pas mesurer le blocage qui la tue : elle est dedans.
    const stall = Number(p.get('stall') || -1);
    const stalling = Number(p.get('stalling') || -1);
    // Silence du worker juste avant le kill, releve par l'app.
    const wrk = Number(p.get('wrk'));
    // Empreinte de WebContent mesuree par l'app : le plafond est 2048 Mo.
    const wc = Number(p.get('wc'));
    const wcmax = Number(p.get('wcmax'));
    const wcTxt = Number.isFinite(wc) && wc >= 0
      ? `, WebContent ${wc} Mo (pic ${wcmax} Mo) sur un plafond de 2048`
      : ', empreinte WebContent illisible';
        const wrkTxt = Number.isFinite(wrk) && wrk >= 0
      ? `, worker muet depuis ${wrk} ms au dernier relev\u00e9`
      : (wrk === -2 ? ', worker jamais d\u00e9marr\u00e9' : '');
    const stallTxt = stall >= 0
      ? `, gel vu de l'app ${stall} ms au pire`
        + (stalling >= 0 ? `, ${stalling} ms en cours au moment du kill` : ', page qui r\u00e9pondait au moment du kill')
      : '';
    const devMin = p.get('devmin'), devLast = p.get('devlast');
    const state = last
      ? `${last.pages} pages, ${last.bodies} corps, wasm ${last.wasm} Mo, tampons ${last.vcap}+${last.idx} Mo, `
        + `${last.grew} agrandissement(s), ${last.sub} envois pour ${last.rng} zones`
        + `, qualit\u00e9 ${['minimale', 'basse', '\u00e9lev\u00e9e', 'maximale'][last.q] || last.q}`
        + `${last.md ? '' : ', sans multiDraw'}, `
        + `dernier relevé ${last.t ? killAt - last.t : -1} ms avant le kill, `
        + `pire image ${last.worst} ms, applyFrame ${last.af2} ms sur 2 s `
        + `(${last.af} depuis le lancement), thread principal bloqu\u00e9 `
        + `${last.gap2} ms sur 2 s (${last.gap} depuis le lancement), `
        + `GPU en retard de ${last.gpu2} ms sur 2 s (${last.gpu} au pire), `
        + `${last.dc} appels de dessin pour ${last.dp} pages, `
        + `marge d'allocation ${last.room} Mo (plancher ${last.roomMin} Mo), `
        + `${last.fb} Mo re\u00e7us par image, ${last.tot} Mo allou\u00e9s depuis `
        + `le lancement${last.held ? `, ${last.held} Mo retenus` : ''}, `
        + `wasm ${last.wMin}\u2192${last.wMax} Mo `
        + `et jusqu'\u00e0 ${last.bMax} corps sur les 2 derni\u00e8res secondes`
      : 'état inconnu';
    const glTxt = glAgo >= 0
      ? `contexte GL perdu ${glAgo} ms avant le kill (le process GPU est parti en premier)`
      : 'contexte GL intact jusqu\u2019au bout';
    const devTxt = dev && dev !== '-1'
      ? `, appareil ${dev} Mo libres sur ${total}`
        + `${devLast && devLast !== '-1' ? `, ${devLast} Mo 500 ms avant` : ''}`
        + `${devMin && devMin !== '-1' ? `, plancher ${devMin} Mo` : ''}`
        + `${devwarn && devwarn !== '-1' ? ` (${devwarn} \u00e0 l'alerte)` : ''}`
      : '';
    const mem = free
      ? `${free} Mo libres pour l'app${devTxt}${warned ? ', iOS avait alerté' : ', aucune alerte mémoire'}`
      : '';
    // Three kills in one launch means the reload itself is failing: stop
    // relaunching the mode and leave the menu up.
    const again = killed < 3 ? ' Mode relancé, débris perdus, progression gardée.' : '';
    note(`Page rechargée (${killed}× depuis le lancement).${again} Avant : ${state}. ${whyTxt}${wcTxt}${stallTxt}${wrkTxt}. ${glTxt}. ${mem}`);
    if (killed < 3) resume();
  }
  const root = document.createElement('div');
  root.id = 'dlt';

  const capture = (el, id) => { try { el.setPointerCapture(id); } catch {} };

  const tag = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };

  function build() {
    const st = document.createElement('style'); st.textContent = CSS;
    document.head.appendChild(st);
    root.appendChild(tag('<div class="z move"></div>'));
    root.appendChild(tag('<div class="z look"></div>'));
    root.appendChild(tag('<div id="stick"><i id="knob"></i></div>'));
    for (const [id, label, kind, css] of BTNS) {
      const b = tag(`<b id="b-${id}">${label}</b>`); b.style.cssText = css;
      b.dataset.kind = kind; root.appendChild(b);
    }
    TAPS.forEach(([id, label, code], n) => {
      const b = tag(`<b class="sq" id="b-${id}">${label}</b>`);
      b.style.cssText = `left:calc(50% + ${(n - 1.5) * 46}px);top:calc(12px + env(safe-area-inset-top));width:38px;height:32px;transform:translateX(-50%)`;
      b.dataset.tap = code; root.appendChild(b);
    });
    const esc = tag('<b class="sq" id="b-esc">Menu</b>');
    esc.style.cssText = 'left:calc(18px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));width:54px;height:30px';
    esc.dataset.tap = 'Escape'; root.appendChild(esc);
    document.body.appendChild(root);
  }

  const kev = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));

  function wireButtons() {
    for (const b of root.querySelectorAll('b')) {
      if (b.id === 'b-esc') continue;   // wired on its own, see wireMenu
      const { kind, tap } = b.dataset;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); capture(b, e.pointerId); b.classList.add('on');
        if (tap) kev('keydown', tap);
        else if (kind === 'm1') I.mouse |= 1;
        else if (kind === 'm2') I.mouse |= 4;
        else kev('keydown', kind);
      });
      const up = (e) => {
        e.preventDefault(); b.classList.remove('on');
        if (tap) kev('keyup', tap);
        else if (kind === 'm1') I.mouse &= ~1;
        else if (kind === 'm2') I.mouse &= ~4;
        else kev('keyup', kind);
      };
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
    }
  }

  // Menu acts on release, so a long press can reach F3 (the performance
  // figures) — there is no function-key row on a phone.
  function wireMenu() {
    const b = root.querySelector('#b-esc');
    let hold = null, fired = false;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); capture(b, e.pointerId); b.classList.add('on'); fired = false;
      hold = setTimeout(() => { fired = true; kev('keydown', 'F3'); kev('keyup', 'F3'); }, 600);
    });
    const up = (e) => {
      e.preventDefault(); b.classList.remove('on'); clearTimeout(hold);
      if (!fired) { kev('keydown', 'Escape'); kev('keyup', 'Escape'); }
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  }

  function wireStick() {
    const zone = root.querySelector('.move');
    const ring = root.querySelector('#stick');
    const knob = root.querySelector('#knob');
    let id = null, ox = 0, oy = 0;
    const reset = () => { id = null; ring.style.display = 'none'; I.pad.mx = I.pad.mz = 0; };
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (id !== null) return;
      id = e.pointerId; ox = e.clientX; oy = e.clientY;
      capture(zone, id);
      ring.style.left = ox + 'px'; ring.style.top = oy + 'px'; ring.style.display = 'block';
      knob.style.left = '50%'; knob.style.top = '50%';
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      e.preventDefault();
      let dx = e.clientX - ox, dy = e.clientY - oy;
      const len = Math.hypot(dx, dy);
      if (len > RANGE) { dx *= RANGE / len; dy *= RANGE / len; }
      knob.style.left = `calc(50% + ${dx}px)`; knob.style.top = `calc(50% + ${dy}px)`;
      const amp = Math.min(1, Math.max(0, len - DEAD) / (RANGE - DEAD));
      I.pad.mx = len ? (dx / len) * amp : 0;
      I.pad.mz = len ? (-dy / len) * amp : 0;
    });
    zone.addEventListener('pointerup', (e) => { if (e.pointerId === id) { e.preventDefault(); reset(); } });
    zone.addEventListener('pointercancel', (e) => { if (e.pointerId === id) reset(); });
  }

  function wireLook() {
    const zone = root.querySelector('.look');
    let id = null, lx = 0, ly = 0;
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (id !== null) return;
      id = e.pointerId; lx = e.clientX; ly = e.clientY; capture(zone, id);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      e.preventDefault();
      I.dx += (e.clientX - lx) * LOOK;
      I.dy += (e.clientY - ly) * LOOK;
      lx = e.clientX; ly = e.clientY;
    });
    const end = (e) => { if (e.pointerId === id) id = null; };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
  }

  function takeOver(input) {
    I = input;
    // No pointer lock on iOS; the game's mouse fallback would fight our drag-look
    // and trigger its screen-edge turning, so keep it permanently off.
    Object.defineProperty(I, 'fallback', { get: () => false, set: () => {}, configurable: true });
    // We feed pad.mx/mz ourselves; the real gamepad poll would zero them every frame.
    I.pollPad = function () { this.pad.b = 0; this.pad.pressed = []; this.pad.lx = this.pad.ly = 0; };
    build(); wireButtons(); wireMenu(); wireStick(); wireLook();
    // A GPU-process loss is a different failure from a memory kill: name it.
    const cv = document.getElementById('view');
    if (cv) cv.addEventListener('webglcontextlost',
      () => note('Le contexte WebGL a été perdu (process GPU). Baisse la qualité dans Menu → Settings.'));
  }

  rememberMode();
  reportCrash();

  const wait = setInterval(() => {
    if (window.__dlInput) { clearInterval(wait); takeOver(window.__dlInput); }
  }, 50);

  // ?auto : lance la partie et pose des charges tout seul, pour faire tourner
  // le jeu dans un onglet qu'on ne peut ni cliquer ni inspecter.
  if (location.search.includes('auto')) {
    let n = 0;
    const a = setInterval(() => {
      const g = window.game;
      // Appeler startFree avant que le monde soit prêt ne démarre rien et
      // laisse le jeu sur le titre : on attend ready.
      if (!g || !g.sim || !g.ready) return;
      if (!g.sim.running) { try { g.startFree(); } catch {} return; }
      clearInterval(a);
      setInterval(() => {
        const i = n++;
        g.sim.post({ t: 'blast', x: (i % 5) * 13 - 26, y: 3 + ((i / 5) | 0 % 4) * 8,
                     z: (((i / 5) | 0) % 5) * 13 - 26, p: 9 });
      }, 3000);
    }, 500);
  }

  // ?lowq : qualité minimale imposée, pour voir si la charge GPU est en cause.
  if (location.search.includes('lowq')) {
    // On enveloppe applySettings : écrire save.set une fois ne suffit pas, le
    // chargement de la sauvegarde repasse derrière (build 14 restait en élevé).
    const q = setInterval(() => {
      const g = window.game;
      if (!g || !g.save || !g.save.set || !g.applySettings) return;
      clearInterval(q);
      const orig = g.applySettings.bind(g);
      g.applySettings = () => {
        g.save.set.quality = 0;
        orig();
        g.scale = 1;
        g.resize();
      };
      g.applySettings();
    }, 50);
  }
})();
