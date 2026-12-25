/* Bonce screens and controls. */
(function () {
  'use strict';
  var G = window.BonceGame;
  var THEMES = window.BonceWords.THEMES;
  var FLASH_MS = 650;
  var store = safeStorage();

  var $ = function (id) { return document.getElementById(id); };
  var state = {
    theme: null, round: null, raf: 0, tilt: new G.TiltDetector(), tiltSeen: false,
    tiltWanted: true, listening: false, flashUntil: 0, lastWhole: null, audio: null, master: null, wake: null, quitTimer: 0, soundLog: []
  };

  /* ---------- storage (works even if the browser blocks it) ---------- */
  function safeStorage() {
    var mem = {};
    var ls = null;
    try { ls = window.localStorage; ls.setItem('bonce.test', '1'); ls.removeItem('bonce.test'); } catch (e) { ls = null; }
    return {
      get: function (k, d) {
        try { var v = ls ? ls.getItem(k) : mem[k]; return v == null ? d : JSON.parse(v); } catch (e) { return d; }
      },
      set: function (k, v) {
        var s = JSON.stringify(v);
        try { if (ls) ls.setItem(k, s); else mem[k] = s; } catch (e) { mem[k] = s; }
      },
      del: function (k) { try { if (ls) ls.removeItem(k); } catch (e) {} delete mem[k]; }
    };
  }

  /* ---------- settings ---------- */
  function loadSettings() {
    var s = store.get('bonce.settings', {});
    $('set-length').value = String(s.length || 60);
    $('set-tilt').checked = s.tilt !== false;
    $('set-sound').checked = s.sound !== false;
    $('set-buzz').checked = s.buzz !== false;
  }
  function saveSettings() {
    store.set('bonce.settings', {
      length: parseInt($('set-length').value, 10) || 60,
      tilt: $('set-tilt').checked, sound: $('set-sound').checked, buzz: $('set-buzz').checked
    });
  }
  function setting(name) {
    var s = store.get('bonce.settings', {});
    if (name === 'length') return (s.length || 60) * 1000;
    return s[name] !== false;
  }

  /* ---------- screens ---------- */
  function show(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.toggle('active', screens[i].id === id);
    window.scrollTo(0, 0);
  }

  function allThemes() {
    var list = THEMES.slice();
    var mixWords = [];
    THEMES.forEach(function (t) { mixWords = mixWords.concat(t.words); });
    list.push({ id: 'mix', name: 'Mix It Up', emoji: '🎲', colour: '#5d6d7e', words: mixWords });
    var custom = store.get('bonce.custom', []);
    if (custom.length) list.push({ id: 'custom', name: 'My Words', emoji: '✏️', colour: '#8e7d3a', words: custom });
    return list;
  }

  function renderThemes() {
    var grid = $('theme-grid');
    grid.innerHTML = '';
    allThemes().forEach(function (t) {
      var b = document.createElement('button');
      b.className = 'theme';
      b.style.setProperty('--c', t.colour);
      b.setAttribute('data-theme', t.id);
      var count = uniqueCount(t.words);
      b.innerHTML = '<span class="emoji"></span><span><span class="name"></span><br><span class="count"></span></span>';
      b.querySelector('.emoji').textContent = t.emoji;
      b.querySelector('.name').textContent = t.name;
      b.querySelector('.count').textContent = count + ' words';
      b.addEventListener('click', function () { chooseTheme(t); });
      grid.appendChild(b);
    });
  }
  function uniqueCount(words) {
    var k = {}; words.forEach(function (w) { k[String(w).trim().toLowerCase()] = 1; }); return Object.keys(k).length;
  }

  function chooseTheme(t) {
    state.theme = t;
    document.documentElement.style.setProperty('--theme', t.colour);
    $('ready-theme').textContent = t.emoji + '  ' + t.name;
    $('ready-note').textContent = '';
    show('ready');
  }

  /* ---------- sound, buzz, screen awake ----------
     All sounds are made in code with the Web Audio API: nothing is downloaded,
     so they work offline. They go through a compressor so they can be loud
     without crackling on small phone speakers. Phone media volume still applies. */
  function initAudio() {
    if (!state.audio) {
      try {
        var C = window.AudioContext || window.webkitAudioContext;
        if (C) {
          var a = new C();
          var comp = a.createDynamicsCompressor();
          comp.threshold.value = -10; comp.knee.value = 6; comp.ratio.value = 4;
          comp.attack.value = 0.003; comp.release.value = 0.15;
          var master = a.createGain();
          master.gain.value = 1.0;
          master.connect(comp); comp.connect(a.destination);
          state.audio = a; state.master = master;
        }
      } catch (e) { state.audio = null; }
      // iPhone: let sound play even with the silent switch on (where supported).
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    }
    if (state.audio && state.audio.state === 'suspended') { try { state.audio.resume(); } catch (e) {} }
  }
  function soundOn() { return setting('sound'); }
  /* One note: frequency, start offset (s), length (s), wave type, peak volume. */
  function note(freq, start, len, type, vol, attack, hold) {
    var a = state.audio; if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + 0.01 + (start || 0);
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + (attack || 0.005));
      if (hold) g.gain.setValueAtTime(vol, t + hold); // stay loud, then fade
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(state.master); o.start(t); o.stop(t + len + 0.05);
    } catch (e) {}
  }
  /* A struck bell: a base note plus the off-key overtones real bells have. */
  function bell(base, start, len, vol) {
    note(base, start, len, 'sine', vol);
    note(base * 2.0, start, len * 0.8, 'sine', vol * 0.55);
    note(base * 2.76, start, len * 0.6, 'sine', vol * 0.35);
    note(base * 5.4, start, len * 0.35, 'sine', vol * 0.2);
  }
  function play(name, fn) {
    state.soundLog.push(name);
    if (state.soundLog.length > 100) state.soundLog.shift();
    if (!soundOn()) return;
    initAudio();
    fn();
  }
  var sounds = {
    tick: function () { play('tick', function () { note(1000, 0, 0.12, 'square', 0.35); }); },
    go: function () { play('go', function () { note(784, 0, 0.15, 'square', 0.4); note(1175, 0.15, 0.35, 'square', 0.45); }); },
    // Ding: bright two-note chime.
    correct: function () { play('ding', function () { bell(1319, 0, 0.9, 0.7); bell(1760, 0.09, 1.0, 0.6); }); },
    // Buzzer: harsh low square waves, slightly out of tune with each other.
    pass: function () { play('buzzer', function () {
      note(147, 0, 0.6, 'square', 0.55, 0.01, 0.42); note(151, 0, 0.6, 'sawtooth', 0.45, 0.01, 0.42); note(294, 0, 0.55, 'square', 0.25, 0.01, 0.4);
    }); },
    // End of round: a bell rung three times.
    end: function () { play('bell', function () { bell(880, 0, 1.6, 0.8); bell(880, 0.45, 1.6, 0.8); bell(880, 0.9, 2.2, 0.85); }); }
  };
  function updateMuteButton() {
    var b = $('btn-mute');
    if (!b) return;
    var on = soundOn();
    b.textContent = on ? '🔊' : '🔇';
    b.setAttribute('aria-label', on ? 'Sound on. Tap to mute' : 'Sound off. Tap to turn on');
    b.setAttribute('aria-pressed', on ? 'false' : 'true');
  }
  function toggleMute() {
    $('set-sound').checked = !$('set-sound').checked;
    saveSettings();
    updateMuteButton();
    if (soundOn()) { initAudio(); sounds.correct(); }
  }
  function buzz(pattern) { if (setting('buzz') && navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) {} } }
  function keepAwake() {
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then(function (l) { state.wake = l; }).catch(function () {});
  }
  function releaseAwake() { if (state.wake) { try { state.wake.release(); } catch (e) {} state.wake = null; } }
  function goFullscreenLandscape() {
    var el = document.documentElement;
    try {
      if (el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen({ navigationUI: 'hide' }).then(function () {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
        }).catch(function () {});
      }
    } catch (e) {}
  }
  function leaveFullscreen() {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); } catch (e) {}
  }

  /* ---------- tilt ---------- */
  function onOrientation(e) {
    if (e.beta == null || e.gamma == null) return;
    state.tiltSeen = true;
    var r = state.tilt.feed(e.beta, e.gamma, performance.now());
    if (r && state.round && !state.round.finished && document.getElementById('play').classList.contains('active')) {
      answer(r);
    }
  }
  function startListening() {
    if (state.listening) return;
    window.addEventListener('deviceorientation', onOrientation);
    state.listening = true;
  }
  function stopListening() {
    window.removeEventListener('deviceorientation', onOrientation);
    state.listening = false;
  }
  /* iPhones ask permission for motion. This must run straight from a tap. */
  function askForTilt() {
    state.tiltWanted = setting('tilt');
    if (!state.tiltWanted) return Promise.resolve('off');
    var D = window.DeviceOrientationEvent;
    if (!D) return Promise.resolve('none');
    if (typeof D.requestPermission === 'function') {
      return D.requestPermission().then(function (p) { return p === 'granted' ? 'granted' : 'denied'; })
        .catch(function () { return 'blocked'; });
    }
    return Promise.resolve('granted');
  }

  /* ---------- the round ---------- */
  function startRound() {
    if (soundOn()) initAudio();
    keepAwake();
    goFullscreenLandscape();
    askForTilt().then(function (perm) {
      state.tilt.reset();
      state.tiltSeen = false;
      if (perm === 'granted') startListening(); else stopListening();
      state.tiltPerm = perm;
      countdown();
    });
  }

  function countdown() {
    show('countdown');
    var n = 3;
    $('count-num').textContent = n;
    sounds.tick();
    var iv = setInterval(function () {
      n--;
      if (n > 0) { $('count-num').textContent = n; sounds.tick(); return; }
      clearInterval(iv);
      begin();
    }, 1000);
  }

  function themeKey() { return 'bonce.seen.' + state.theme.id; }

  function begin() {
    var t = state.theme;
    var seen = store.get(themeKey(), {});
    var total = uniqueCount(t.words);
    if (total - Object.keys(seen).length < 15) { seen = {}; store.set(themeKey(), seen); }
    var deck = G.buildDeck(t.words, seen);
    state.round = new G.Round(deck, setting('length'));
    state.tilt.calibrate();
    state.flashUntil = 0;
    state.lastWhole = null;
    $('live-score').textContent = '0';
    $('timer').classList.remove('low');
    $('flash').className = 'flash';
    show('play');
    sounds.go();
    state.round.start(performance.now());
    $('word').textContent = state.round.current;
    if (state.tiltWanted) {
      setTimeout(function () {
        if (state.round && !state.round.finished && !state.tiltSeen) {
          var msg = state.tiltPerm === 'denied' || state.tiltPerm === 'blocked'
            ? 'Tilt is switched off for this page. Use the buttons.'
            : 'No tilt on this device. Use the buttons.';
          flashNote(msg);
        }
      }, 1200);
    }
    loop();
  }

  function flashNote(text) {
    var h = $('rotate-hint');
    h.textContent = text;
    h.style.display = 'block';
    setTimeout(function () { h.style.display = ''; h.textContent = 'Turn me sideways'; }, 3500);
  }

  function loop() {
    cancelAnimationFrame(state.raf);
    var step = function () {
      var r = state.round;
      if (!r || r.finished) return;
      var now = performance.now();
      var left = r.timeLeft(now);
      var whole = Math.ceil(left / 1000);
      if (whole !== state.lastWhole) {
        $('timer').textContent = whole;
        $('timer').classList.toggle('low', whole <= 10);
        if (whole <= 5 && whole > 0 && state.lastWhole !== null) sounds.tick();
        state.lastWhole = whole;
      }
      if (state.flashUntil && now >= state.flashUntil) {
        state.flashUntil = 0;
        $('flash').className = 'flash';
        r.markShown(now);
        $('word').textContent = r.current;
      }
      if (left <= 0) { timeUp(); return; }
      state.raf = requestAnimationFrame(step);
    };
    state.raf = requestAnimationFrame(step);
  }

  function answer(result) {
    var r = state.round;
    if (!r || r.finished || state.flashUntil) return;
    var now = performance.now();
    if (r.isOver(now)) { timeUp(); return; }
    r.answer(result, now);
    var score = r.log.filter(function (e) { return e.result === 'correct'; }).length;
    $('live-score').textContent = score;
    var f = $('flash');
    f.className = 'flash show ' + result;
    f.textContent = result === 'correct' ? 'Got it!' : 'Pass';
    if (result === 'correct') { sounds.correct(); buzz(60); } else { sounds.pass(); buzz([30, 40, 30]); }
    state.flashUntil = now + FLASH_MS;
  }

  function timeUp() {
    var r = state.round;
    if (!r || r.finished) return;
    r.finish(performance.now());
    cancelAnimationFrame(state.raf);
    stopListening();
    sounds.end();
    buzz([200, 80, 200]);
    var f = $('flash');
    f.className = 'flash show timeup';
    f.textContent = "Time's up!";
    setTimeout(showResults, 1400);
  }

  function quitRound() {
    var r = state.round;
    cancelAnimationFrame(state.raf);
    stopListening();
    if (r) r.finished = true;
    state.round = null;
    releaseAwake();
    leaveFullscreen();
    show('home');
  }

  /* ---------- results ---------- */
  function showResults() {
    var r = state.round;
    releaseAwake();
    leaveFullscreen();
    var s = G.summarise(r.log);
    $('res-theme').textContent = state.theme.emoji + '  ' + state.theme.name;
    $('res-score').textContent = s.score;
    $('res-passed').textContent = s.passed;
    $('res-avg').textContent = s.averageCorrectMs == null ? '–' : G.formatSeconds(s.averageCorrectMs);
    $('res-fast').textContent = s.fastest ? G.formatSeconds(s.fastest.ms) : '–';
    $('res-fast-word').textContent = s.fastest ? 'fastest: ' + s.fastest.word : 'fastest';
    var list = $('res-list');
    list.innerHTML = '';
    s.entries.forEach(function (e, i) {
      var li = document.createElement('li');
      li.className = e.result + (s.fastest && e === s.fastest ? ' fastest' : '');
      var mark = e.result === 'correct' ? '✓' : e.result === 'pass' ? '↷' : '⏱';
      var tag = e.result === 'correct' ? 'got it' : e.result === 'pass' ? 'passed' : 'out of time';
      li.innerHTML = '<span class="mark"></span><span class="w"></span><span class="t"></span>';
      li.querySelector('.mark').textContent = mark;
      li.querySelector('.w').textContent = (i + 1) + '. ' + e.word;
      var tagEl = document.createElement('span'); tagEl.className = 'tag'; tagEl.textContent = tag;
      li.querySelector('.w').appendChild(tagEl);
      li.querySelector('.t').textContent = G.formatSeconds(e.ms);
      list.appendChild(li);
    });
    // Remember words seen so the next round brings fresh ones.
    var seen = store.get(themeKey(), {});
    s.entries.forEach(function (e) { seen[e.word.toLowerCase()] = 1; });
    store.set(themeKey(), seen);
    addHistory(s);
    show('results');
  }

  function addHistory(s) {
    var h = store.get('bonce.history', []);
    var d = new Date();
    h.unshift({ theme: state.theme.name, score: s.score, passed: s.passed,
      when: d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }) + ' ' +
        d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }) });
    store.set('bonce.history', h.slice(0, 20));
    renderHistory();
  }
  function renderHistory() {
    var h = store.get('bonce.history', []);
    var ol = $('history-list');
    ol.innerHTML = '';
    if (!h.length) { var li0 = document.createElement('li'); li0.textContent = 'No rounds yet.'; ol.appendChild(li0); return; }
    h.forEach(function (x) {
      var li = document.createElement('li');
      var b = document.createElement('b'); b.textContent = x.score + ' correct';
      li.appendChild(b);
      li.appendChild(document.createTextNode(', ' + x.passed + ' passed · ' + x.theme + ' · ' + x.when));
      ol.appendChild(li);
    });
  }

  /* ---------- custom theme ---------- */
  function loadCustom() { $('custom-words').value = store.get('bonce.custom', []).join('\n'); }
  function saveCustom() {
    var words = $('custom-words').value.split('\n').map(function (w) { return w.trim(); }).filter(Boolean).slice(0, 500);
    store.set('bonce.custom', words);
    store.del('bonce.seen.custom');
    $('custom-status').textContent = words.length ? 'Saved ' + words.length + ' words as "My Words".' : 'Cleared.';
    renderThemes();
  }

  /* ---------- wire up ---------- */
  function wire() {
    document.addEventListener('click', function (e) {
      var go = e.target.closest && e.target.closest('[data-go]');
      if (go) show(go.getAttribute('data-go'));
    });
    $('btn-help').addEventListener('click', function () { show('help'); });
    $('btn-go').addEventListener('click', startRound);
    $('btn-again').addEventListener('click', function () { chooseTheme(state.theme); startRound(); });
    $('btn-correct').addEventListener('click', function () { answer('correct'); });
    $('btn-pass').addEventListener('click', function () { answer('pass'); });
    $('btn-quit').addEventListener('click', function () {
      var q = $('btn-quit');
      if (q.classList.contains('armed')) { q.classList.remove('armed'); clearTimeout(state.quitTimer); quitRound(); return; }
      q.classList.add('armed');
      flashNote('Tap ✕ again to stop the round');
      state.quitTimer = setTimeout(function () { q.classList.remove('armed'); }, 2500);
    });
    ['set-length', 'set-tilt', 'set-sound', 'set-buzz'].forEach(function (id) { $(id).addEventListener('change', function () { saveSettings(); updateMuteButton(); }); });
    $('btn-mute').addEventListener('click', toggleMute);
    $('btn-test-sound').addEventListener('click', function () {
      if (!soundOn()) { $('set-sound').checked = true; saveSettings(); updateMuteButton(); }
      initAudio();
      sounds.correct();
      setTimeout(sounds.pass, 1100);
      setTimeout(sounds.end, 2000);
    });
    $('btn-save-custom').addEventListener('click', saveCustom);
    $('btn-clear-history').addEventListener('click', function () { store.set('bonce.history', []); renderHistory(); });
    document.addEventListener('keydown', function (e) {
      if (!$('play').classList.contains('active')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); answer('correct'); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); answer('pass'); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && state.round && !state.round.finished) keepAwake();
    });
  }

  loadSettings();
  updateMuteButton();
  renderThemes();
  renderHistory();
  loadCustom();
  wire();

  // Offline support when installed from a web address (skipped where not allowed).
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
  }
  window.BonceApp = { state: state, answer: answer, timeUp: timeUp };
})();
