(function () {
  "use strict";

  var BASE = document.body.getAttribute("data-base") || "/0x3lr3yyy.github.io/";

  /* UTC clock */
  var clocks = document.querySelectorAll("[data-clock]");
  function tick() {
    var iso = new Date().toISOString().slice(11, 19);
    clocks.forEach(function (el) { el.textContent = iso + " UTC"; });
  }
  tick();
  setInterval(tick, 1000);

  /* search overlay */
  var modal = document.getElementById("search");
  if (modal) {
    var input = document.getElementById("search-input");
    var results = document.getElementById("search-results");
    var index = null;

    function esc(s) {
      return String(s || "").replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function render(q) {
      if (!index) return;
      var term = (q || "").trim().toLowerCase();
      var hits = term
        ? index.filter(function (x) {
            return ((x.title || "") + " " + (x.summary || "") + " " + (x.content || "")).toLowerCase().indexOf(term) !== -1;
          })
        : index;
      hits = hits.slice(0, 12);
      if (!hits.length) {
        results.innerHTML = '<div class="search__hint">no results for "' + esc(term) + '"</div>';
        return;
      }
      results.innerHTML = hits.map(function (h) {
        return '<a href="' + esc(h.permalink) + '">' +
          '<div class="t">' + esc(h.title) + "</div>" +
          '<div class="s">' + esc(h.section || "") + " · " + esc((h.summary || "").slice(0, 140)) + "</div></a>";
      }).join("");
    }

    function open() {
      modal.classList.add("is-open");
      input.value = "";
      results.innerHTML = "";
      input.focus();
      if (index) { render(""); return; }
      fetch(BASE + "index.json", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (d) { index = Array.isArray(d) ? d : []; render(""); })
        .catch(function () { index = []; results.innerHTML = '<div class="search__hint">index unavailable</div>'; });
    }
    function close() { modal.classList.remove("is-open"); }

    document.querySelectorAll("[data-search]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); open(); });
    });
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      if (e.key === "/" && !modal.classList.contains("is-open") && !/^(input|textarea)$/i.test(document.activeElement.tagName)) {
        e.preventDefault(); open();
      }
    });
    if (input) input.addEventListener("input", function () { render(input.value); });
  }

  /* case filters */
  var filters = document.querySelectorAll("[data-filter]");
  var cases = document.querySelectorAll("[data-tags]");
  if (filters.length && cases.length) {
    filters.forEach(function (f) {
      f.addEventListener("click", function () {
        filters.forEach(function (x) { x.classList.remove("is-active"); });
        f.classList.add("is-active");
        var key = f.getAttribute("data-filter");
        cases.forEach(function (c) {
          var tags = (c.getAttribute("data-tags") || "").split(" ");
          c.classList.toggle("is-hidden", key !== "all" && tags.indexOf(key) === -1);
        });
      });
    });
  }
})();
