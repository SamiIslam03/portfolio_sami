(function () {
  var root = document.documentElement;
  var head = document.querySelector(".site-head");
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("mobile-menu");
  var themeBtn = document.querySelector(".theme-btn");

  // ---- theme toggle (remembers the choice when the browser allows it)
  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // ---- mobile menu
  function setMenu(open) {
    if (!menu) return;
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.textContent = open ? "Close" : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
    if (open) head.classList.remove("hide");
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 760) setMenu(false); });
  }

  // ---- header hides when scrolling down, comes back when scrolling up
  var lastY = window.scrollY;
  var progress = document.querySelector(".progress span");
  var spy = [];

  function onScroll() {
    var y = window.scrollY;
    var menuOpen = menu && !menu.hidden;
    head.classList.toggle("scrolled", y > 8);
    if (!menuOpen) {
      if (y > lastY && y > 240) head.classList.add("hide");
      else if (y < lastY - 4 || y < 240) head.classList.remove("hide");
    }
    document.body.classList.toggle("head-visible", !head.classList.contains("hide"));
    lastY = y;

    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    }

    spy.forEach(function (group) {
      var line = window.innerHeight * 0.3;
      var current = null;
      group.targets.forEach(function (t) {
        if (t.el.getBoundingClientRect().top - line <= 0) current = t;
      });
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 4 && group.targets.length) {
        current = group.targets[group.targets.length - 1];
      }
      group.targets.forEach(function (t) {
        if (t === current) t.link.setAttribute("aria-current", "true");
        else t.link.removeAttribute("aria-current");
      });
      if (current && group.scrollIntoView && current.link.scrollIntoView) {
        var bar = current.link.parentElement;
        var left = current.link.offsetLeft - 18;
        if (left < bar.scrollLeft || left + current.link.offsetWidth > bar.scrollLeft + bar.clientWidth) {
          bar.scrollLeft = left;
        }
      }
    });
  }

  // ---- "on this page" highlighting for case studies and the about page
  function addSpy(selector, scrollBar) {
    var links = Array.prototype.slice.call(document.querySelectorAll(selector));
    var targets = links
      .map(function (a) { return { link: a, el: document.querySelector(a.getAttribute("href")) }; })
      .filter(function (t) { return t.el; });
    if (targets.length) spy.push({ targets: targets, scrollIntoView: scrollBar });
  }
  addSpy(".toc a", false);
  addSpy(".chips a", true);

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(function () { onScroll(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  // ---- copy email
  Array.prototype.forEach.call(document.querySelectorAll(".copy-btn"), function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      function done() {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { window.location.href = "mailto:" + text; });
      } else {
        window.location.href = "mailto:" + text;
      }
    });
  });
})();
