/* Bonce game engine: decks, rounds, results and the tilt detector.
   Pure logic with no screen code, so it can be tested on its own. */
(function (root) {
  'use strict';

  function shuffle(list, rand) {
    var a = list.slice();
    rand = rand || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Build a shuffled deck. Words not yet seen come first, so repeats only
     happen once a theme has been played right through. Duplicates removed. */
  function buildDeck(words, seen, rand) {
    var uniq = [];
    var keys = {};
    words.forEach(function (w) {
      var k = String(w).trim().toLowerCase();
      if (k && !keys[k]) { keys[k] = 1; uniq.push(String(w).trim()); }
    });
    seen = seen || {};
    var fresh = uniq.filter(function (w) { return !seen[w.toLowerCase()]; });
    var old = uniq.filter(function (w) { return seen[w.toLowerCase()]; });
    return shuffle(fresh, rand).concat(shuffle(old, rand));
  }

  /* One round. Times are in milliseconds from whatever clock the caller uses. */
  function Round(deck, lengthMs) {
    this.deck = deck.slice();
    this.lengthMs = lengthMs || 60000;
    this.log = [];
    this.index = -1;
    this.current = null;
    this.shownAt = null;
    this.startedAt = 0;
    this.finished = false;
  }
  Round.prototype.start = function (now) {
    this.startedAt = now;
    this._next();
    this.markShown(now);
    return this.current;
  };
  /* The word goes on screen. Kept separate so the app can show a short
     'got it' flash first without that counting against the next word. */
  Round.prototype.markShown = function (now) {
    if (this.current != null && this.shownAt == null) this.shownAt = now;
  };
  Round.prototype._next = function () {
    this.index++;
    if (this.index >= this.deck.length) {
      // Deck ran out: go round again rather than stop the game.
      this.deck = this.deck.concat(shuffle(this.deck));
    }
    this.current = this.deck[this.index];
    this.shownAt = null;
  };
  Round.prototype.timeLeft = function (now) {
    return Math.max(0, this.lengthMs - (now - this.startedAt));
  };
  Round.prototype.isOver = function (now) {
    return this.finished || this.timeLeft(now) <= 0;
  };
  /* result is 'correct' or 'pass'. Returns the next word, or null if time is up. */
  Round.prototype.answer = function (result, now) {
    if (this.finished) return null;
    if (this.isOver(now)) { this.finish(now); return null; }
    if (this.shownAt == null) return this.current; // word not on screen yet
    this.log.push({ word: this.current, result: result, ms: Math.max(0, now - this.shownAt) });
    this._next();
    return this.current;
  };
  Round.prototype.finish = function (now) {
    if (this.finished) return;
    var end = Math.min(now, this.startedAt + this.lengthMs);
    if (this.current != null && this.shownAt != null) {
      this.log.push({ word: this.current, result: 'timeout', ms: Math.max(0, end - this.shownAt) });
    }
    this.current = null;
    this.finished = true;
  };

  function summarise(log) {
    var correct = log.filter(function (e) { return e.result === 'correct'; });
    var passed = log.filter(function (e) { return e.result === 'pass'; });
    var timeout = log.filter(function (e) { return e.result === 'timeout'; });
    var fastest = null;
    correct.forEach(function (e) { if (!fastest || e.ms < fastest.ms) fastest = e; });
    var total = correct.reduce(function (s, e) { return s + e.ms; }, 0);
    return {
      score: correct.length,
      passed: passed.length,
      unfinished: timeout.length,
      seen: log.length,
      fastest: fastest,
      averageCorrectMs: correct.length ? Math.round(total / correct.length) : null,
      entries: log.slice()
    };
  }

  /* Tilt detector.
     Uses the browser's device orientation angles (beta and gamma, in degrees).
     cos(beta) x cos(gamma) is how much the screen faces the ceiling:
     +1 face up, 0 upright, -1 face down. That works whichever way round
     (portrait or landscape) the phone is held.
     Phone on the forehead, screen facing the group:
       nod forward  -> screen faces the floor   -> 'correct'
       tip head back -> screen faces the ceiling -> 'pass'
     After a tilt, the phone must come back to upright before the next one counts. */
  function TiltDetector(opts) {
    opts = opts || {};
    this.trigger = opts.trigger || 0.55;   // about 33 degrees past the starting position
    this.neutral = opts.neutral || 0.3;    // about 17 degrees
    this.minGapMs = opts.minGapMs || 450;
    this.smooth = opts.smooth == null ? 0.5 : opts.smooth;
    this.reset();
  }
  TiltDetector.faceUp = function (beta, gamma) {
    var r = Math.PI / 180;
    return Math.cos(beta * r) * Math.cos(gamma * r);
  };
  TiltDetector.prototype.reset = function () {
    this.baseline = null;
    this.value = null;
    this.armed = false;
    this.lastFire = -Infinity;
    this.samples = 0;
  };
  /* Take the current position as 'upright'. Kept within reason so a phone
     that starts lying flat can't make one direction impossible. */
  TiltDetector.prototype.calibrate = function () {
    if (this.value == null) { this.baseline = 0; return; }
    this.baseline = Math.max(-0.4, Math.min(0.4, this.value));
    this.armed = Math.abs(this.value - this.baseline) < this.neutral;
  };
  TiltDetector.prototype.feed = function (beta, gamma, now) {
    if (beta == null || gamma == null || isNaN(beta) || isNaN(gamma)) return null;
    var v = TiltDetector.faceUp(beta, gamma);
    this.value = this.value == null ? v : this.value + (v - this.value) * (1 - this.smooth);
    this.samples++;
    if (this.baseline == null) return null;
    var d = this.value - this.baseline;
    if (!this.armed) {
      if (Math.abs(d) < this.neutral) this.armed = true;
      return null;
    }
    if (now - this.lastFire < this.minGapMs) return null;
    if (d <= -this.trigger) { this.armed = false; this.lastFire = now; return 'correct'; }
    if (d >= this.trigger) { this.armed = false; this.lastFire = now; return 'pass'; }
    return null;
  };

  function formatSeconds(ms) {
    return (ms / 1000).toFixed(1) + ' s';
  }

  var api = {
    shuffle: shuffle, buildDeck: buildDeck, Round: Round, summarise: summarise,
    TiltDetector: TiltDetector, formatSeconds: formatSeconds
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BonceGame = api;
})(this);
