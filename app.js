(function () {
  "use strict";
  var app = document.getElementById("app");
  var cache = { cast: null, days: null, issues: {} };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return ("00" + n).slice(-3); }
  function getJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    });
  }
  function loadCast() {
    return cache.cast ? Promise.resolve(cache.cast) : getJSON("data/cast.json").then(function (c) { return (cache.cast = c); });
  }
  function loadDays() {
    return cache.days ? Promise.resolve(cache.days) : getJSON("data/days.json").then(function (d) {
      setTown(d.town);
      return (cache.days = d.days.slice().sort(function (a, b) { return b - a; }));
    });
  }
  function setTown(t) {
    var el = document.getElementById("town");
    if (el) { el.textContent = t || ""; el.hidden = !t; }
  }
  function loadIssue(n) {
    if (cache.issues[n]) return Promise.resolve(cache.issues[n]);
    return getJSON("data/days/day-" + pad(n) + ".json").then(function (d) { return (cache.issues[n] = d); });
  }
  function loadAll() {
    return Promise.all([loadCast(), loadDays()]).then(function (r) {
      return Promise.all(r[1].map(loadIssue)).then(function (issues) { return { cast: r[0], days: r[1], issues: issues }; });
    });
  }
  function person(cast, id) {
    return cast[id] || { name: id, handle: id, avatar: "avatars/townsfolk.svg", species: "", role: "" };
  }

  function renderPaper(data, n) {
    var days = data.days;
    if (!days.length) { app.innerHTML = '<p class="empty">No issues yet.</p>'; return; }
    if (!n || days.indexOf(n) < 0) n = days[0];
    var issue = data.issues[days.indexOf(n)];
    var s = issue.paper.stories || [];
    var lead = s[0], rest = s.slice(1);
    var idx = days.indexOf(n);
    var newer = idx > 0 ? days[idx - 1] : null, older = idx < days.length - 1 ? days[idx + 1] : null;
    var h = '<article class="newspaper"><div class="masthead"><h1>The Canopy Crier</h1>' +
      '<div class="tag">' + (issue.town ? 'The Canopy Crier of ' + esc(issue.town) : 'All the news that floats down the river') + '</div></div>' +
      '<div class="dateline"><span>Day ' + esc(issue.day) + '</span><span>' + esc(issue.season) + '</span><span>One acorn</span></div>';
    if (lead) h += '<section class="lead">' + storyImg(lead) + '<h2>' + esc(lead.headline) + '</h2><p>' + esc(lead.body) + '</p></section>';
    h += '<div class="cols">' + rest.map(function (st) {
      return '<section class="story">' + storyImg(st) + '<h3>' + esc(st.headline) + '</h3><p>' + esc(st.body) + '</p></section>';
    }).join("") + '</div></article>';
    h += '<div class="issue-nav"><span>' + (older ? '<a href="#/paper/' + older + '">&larr; Day ' + older + '</a>' : '') + '</span>' +
      '<span>' + (newer ? '<a href="#/paper/' + newer + '">Day ' + newer + ' &rarr;</a>' : '') + '</span></div>';
    h += '<section class="archive"><h2>Every issue</h2><ul>' + days.map(function (d, i) {
      var is = data.issues[i], first = (is.paper.stories || [])[0];
      return '<li><a href="#/paper/' + d + '"' + (d === n ? ' class="on"' : '') + '><span class="num">Day ' + d +
        '</span><span class="hl">' + esc(is.season) + (first ? ': ' + esc(first.headline) : '') + '</span></a></li>';
    }).join("") + '</ul></section>';
    app.innerHTML = h;
  }

  function storyImg(st) {
    return st.image ? '<img class="story-img" src="' + esc(st.image) + '" alt="' + esc(st.image_alt || "") + '">' : '';
  }

  function commentHTML(cast, c) {
    var p = person(cast, c.author);
    var h = '<div class="comment"><img class="avatar sm" src="' + esc(p.avatar) + '" alt="' + esc(p.name) + '">' +
      '<div class="bubble"><b>' + esc(p.handle) + '</b><span>' + esc(c.text) + '</span></div></div>';
    if (c.replies && c.replies.length) h += '<div class="replies">' + c.replies.map(function (r) { return commentHTML(cast, r); }).join("") + '</div>';
    return h;
  }

  function renderFeed(data) {
    var cast = data.cast;
    if (!data.days.length) { app.innerHTML = '<p class="empty">Nothing posted yet.</p>'; return; }
    app.innerHTML = data.days.map(function (d, i) {
      var is = data.issues[i];
      return '<div class="day-divider">Day ' + esc(d) + ' &middot; ' + esc(is.season) + '</div>' + (is.feed || []).map(function (post) {
        var p = person(cast, post.author);
        var reacts = Object.keys(post.reactions || {}).map(function (k) {
          return '<span class="react">' + esc(k) + ' ' + esc(post.reactions[k]) + '</span>';
        }).join("");
        return '<article class="post"><div class="post-head"><img class="avatar" src="' + esc(p.avatar) + '" alt="' + esc(p.name) + '">' +
          '<div class="who"><b>' + esc(p.name) + '</b><span>@' + esc(p.handle) + ' &middot; Day ' + esc(d) + ', ' + esc(post.time || "") + '</span></div></div>' +
          '<div class="post-text">' + esc(post.text) + '</div>' +
          (post.image ? '<img class="post-img" src="' + esc(post.image) + '" alt="' + esc(post.image_alt || "") + '">' : '') +
          '<div class="post-bar"><span class="votes"><span class="up">&#9650;</span>' + esc(post.votes || 0) + '</span>' + reacts +
          '<span class="react">&#128172; ' + countComments(post.comments) + '</span></div>' +
          ((post.comments && post.comments.length) ? '<div class="comments">' + post.comments.map(function (c) { return commentHTML(cast, c); }).join("") + '</div>' : '') +
          '</article>';
      }).join("");
    }).join("");
  }
  function countComments(list) {
    return (list || []).reduce(function (n, c) { return n + 1 + countComments(c.replies); }, 0);
  }

  function renderCast(cast, id) {
    var ids = Object.keys(cast).filter(function (k) { return cast[k].named; });
    if (id && cast[id] && cast[id].named) { renderCharacter(cast[id]); return; }
    app.innerHTML = '<p class="cast-hint">Tap anyone to open their card.</p><div class="cast-grid">' + ids.map(function (k) {
      var p = cast[k];
      return '<a class="cast-card" href="#/cast/' + esc(k) + '"><img src="' + esc(p.avatar) + '" alt="' + esc(p.name) + '"><h3>' + esc(p.name) +
        '</h3><div class="sp">' + esc(p.species) + '</div><div class="role">' + esc(p.role) + '</div><div class="handle">@' + esc(p.handle) + '</div></a>';
    }).join("") + '</div>';
  }

  function spoiler(label, text) {
    if (!text) return '';
    return '<section class="facet"><h4>' + esc(label) + '</h4><button type="button" class="spoiler" aria-expanded="false">' +
      '<span class="spoiler-text">' + esc(text) + '</span><span class="spoiler-cover">Tap to reveal</span></button></section>';
  }

  function renderCharacter(p) {
    app.innerHTML = '<a class="back" href="#/cast">&larr; Everyone</a><article class="character">' +
      '<div class="char-head"><img src="' + esc(p.avatar) + '" alt="' + esc(p.name) + '"><div><h2>' + esc(p.name) + '</h2>' +
      '<div class="handle">@' + esc(p.handle) + '</div></div></div>' +
      '<dl class="facts"><dt>Animal</dt><dd>' + esc(p.species) + '</dd><dt>Role</dt><dd>' + esc(p.role) + '</dd>' +
      (p.attitude ? '<dt>Attitude</dt><dd>' + esc(p.attitude) + '</dd>' : '') + '</dl>' +
      '<p class="spoiler-note">Spoilers below. Tap a box to uncover it.</p>' +
      spoiler("Secret", p.secret) + spoiler("Goal", p.goal) + spoiler("Grudge", p.grudge) + '</article>';
    Array.prototype.forEach.call(app.querySelectorAll(".spoiler"), function (b) {
      b.addEventListener("click", function () {
        var open = b.classList.toggle("shown");
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  var BOTTLE_ICON = '<svg class="bottle-icon" viewBox="0 0 40 80" aria-hidden="true"><rect x="15" y="2" width="10" height="8" rx="2" fill="#a8783f"/><path d="M14 10 h12 v10 q10 6 10 18 v32 q0 8 -8 8 h-16 q-8 0 -8 -8 v-32 q0 -12 10 -18 Z" fill="#cfe9e4" fill-opacity=".7" stroke="#6a8f88" stroke-width="2"/><rect x="11" y="40" width="18" height="24" rx="2" fill="#f4e7c8" stroke="#b5a07a" stroke-width="1" transform="rotate(-8 20 52)"/></svg>';

  function renderBottles(list, cast) {
    var h = '<div class="bottles-intro">' + BOTTLE_ICON + '<p>Notes that drift downstream, out of town, to us. Nobody in Lantern Hollow ever reads these.</p></div>';
    if (!list.length) { app.innerHTML = h + '<p class="empty">No bottles yet. Keep an eye on the river.</p>'; return; }
    h += list.slice().sort(function (a, b) { return b.number - a.number; }).map(function (b) {
      var p = person(cast, b.writer);
      var body = String(b.text || "").split(/\n\s*\n/).map(function (para) { return '<p>' + esc(para).replace(/\n/g, "<br>") + '</p>'; }).join("");
      return '<article class="bottle"><div class="bottle-meta">' + BOTTLE_ICON + '<span>Bottle #' + esc(b.number) + ' &middot; washed up Day ' + esc(b.day) + '</span></div>' +
        '<div class="parchment">' + body + '<p class="sig">' + esc(b.signature || (p.name || "?").charAt(0) + ".") + '</p></div></article>';
    }).join("");
    app.innerHTML = h;
  }

  function route() {
    var parts = (location.hash || "#/paper").replace(/^#\/?/, "").split("/");
    var tab = parts[0] || "paper";
    Array.prototype.forEach.call(document.querySelectorAll(".tabs a"), function (a) {
      a.classList.toggle("on", a.getAttribute("data-tab") === tab);
    });
    window.scrollTo(0, 0);
    loadDays();
    var p = tab === "bottles" ? Promise.all([getJSON("data/bottles.json"), loadCast()]).then(function (r) { renderBottles(r[0].bottles || [], r[1]); })
      : tab === "cast" ? loadCast().then(function (c) { renderCast(c, parts[1]); }) : loadAll().then(function (data) {
      if (tab === "feed") renderFeed(data); else renderPaper(data, parseInt(parts[1], 10));
    });
    p.catch(function (e) { app.innerHTML = '<p class="empty">Could not load the town news. ' + esc(e.message) + '</p>'; });
  }
  window.addEventListener("hashchange", route);
  route();
})();
