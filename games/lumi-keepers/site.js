(function () {
  "use strict";

  // Bilingual EN / 中文 toggle
  var toggle = document.getElementById("lang-toggle");
  var isZh = false;
  var nodes = document.querySelectorAll("[data-zh]");
  nodes.forEach(function (el) {
    el.setAttribute("data-en", el.textContent);
  });

  function applyLang(zh) {
    isZh = zh;
    document.documentElement.lang = zh ? "zh-CN" : "en";
    nodes.forEach(function (el) {
      el.textContent = zh ? el.getAttribute("data-zh") : el.getAttribute("data-en");
    });
    if (toggle) {
      toggle.textContent = zh ? "EN" : "中文";
    }
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      applyLang(!isZh);
    });
  }

  // Interactive Lumi mood switcher in hero
  var lumiImg = document.getElementById("hero-lumi-img");
  var moodBtns = document.querySelectorAll(".mood-dot");
  moodBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = btn.getAttribute("data-src");
      if (lumiImg && src) {
        lumiImg.setAttribute("src", src);
      }
      moodBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
    });
  });

  // Screenshot lightbox
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbClose = document.getElementById("lightbox-close");
  document.querySelectorAll(".shot").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      if (!lb || !lbImg || !img) return;
      lbImg.setAttribute("src", img.getAttribute("src"));
      lbImg.setAttribute("alt", img.getAttribute("alt") || "");
      lb.showModal();
    });
  });
  if (lbClose && lb) {
    lbClose.addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) lb.close();
    });
  }
})();
