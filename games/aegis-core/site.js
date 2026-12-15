(function () {
  "use strict";

  var MECHS = [
    {
      num: "01",
      code: "ACX-01",
      name: "VANGUARD-01",
      roleEn: "Balanced Assault",
      roleZh: "均衡突击型",
      tierEn: "★ COMMON",
      tierZh: "★ 普通",
      accent: "#28e8ff",
      tierColor: "#9cb0cb",
      img: "aegis-core/mech-vanguard.png",
      alt: "VANGUARD-01 balanced assault battle mech",
      cp: "1,480",
      hull: "130",
      spd: "5.4",
      dmg: "18",
      hullSeg: 5,
      spdSeg: 5,
      dmgSeg: 4,
      wpnEn: "Twin Pulse",
      wpnZh: "双联脉冲炮",
      wpnIcon: "aegis-core/wpn-pulse.png",
      skillEn: "EMP Nova · 10.0s",
      skillZh: "电磁新星 · 10.0秒",
      skillIcon: "aegis-core/skill-emp.png"
    },
    {
      num: "02",
      code: "ACX-02",
      name: "STRIKER-X",
      roleEn: "Agile Assassin",
      roleZh: "高机动刺客",
      tierEn: "★★ RARE",
      tierZh: "★★ 稀有",
      accent: "#ff4d6d",
      tierColor: "#3ea8ff",
      img: "aegis-core/mech-striker.png",
      alt: "STRIKER-X agile plasma blade mech",
      cp: "1,645",
      hull: "104",
      spd: "6.3",
      dmg: "22",
      hullSeg: 4,
      spdSeg: 8,
      dmgSeg: 5,
      wpnEn: "Plasma Blade",
      wpnZh: "等离子光刃",
      wpnIcon: "aegis-core/wpn-sword.png",
      skillEn: "Phase Dash · 7.5s",
      skillZh: "相位闪袭 · 7.5秒",
      skillIcon: "aegis-core/skill-dash.png"
    },
    {
      num: "03",
      code: "ACX-03",
      name: "AEGIS-IX",
      roleEn: "Heavy Juggernaut",
      roleZh: "重装堡垒",
      tierEn: "★★★ RARE+",
      tierZh: "★★★ 精良",
      accent: "#ffb830",
      tierColor: "#2ee6c8",
      img: "aegis-core/mech-aegis.png",
      alt: "AEGIS-IX heavy railgun juggernaut mech",
      cp: "1,830",
      hull: "168",
      spd: "4.8",
      dmg: "47",
      hullSeg: 8,
      spdSeg: 4,
      dmgSeg: 8,
      wpnEn: "Heavy Railgun",
      wpnZh: "重型电磁轨炮",
      wpnIcon: "aegis-core/wpn-rail.png",
      skillEn: "Titan Barrier · 13.5s",
      skillZh: "泰坦力场 · 13.5秒",
      skillIcon: "aegis-core/skill-barrier.png"
    },
    {
      num: "04",
      code: "ACX-04",
      name: "SWARM-M7",
      roleEn: "Drone Commander",
      roleZh: "无人机指挥官",
      tierEn: "★★★★ EPIC",
      tierZh: "★★★★ 史诗",
      accent: "#2ce5a7",
      tierColor: "#b57bff",
      img: "aegis-core/mech-swarm.png",
      alt: "SWARM-M7 homing missile drone commander mech",
      cp: "2,035",
      hull: "148",
      spd: "5.5",
      dmg: "21",
      hullSeg: 6,
      spdSeg: 6,
      dmgSeg: 6,
      wpnEn: "Homing Pods",
      wpnZh: "追踪导弹巢",
      wpnIcon: "aegis-core/wpn-homing.png",
      skillEn: "Drone Overclock · 11.0s",
      skillZh: "蜂群超频 · 11.0秒",
      skillIcon: "aegis-core/skill-overclock.png"
    },
    {
      num: "05",
      code: "ACX-05",
      name: "VOLT-K4",
      roleEn: "Arc Specialist",
      roleZh: "电弧特化型",
      tierEn: "★★★★★ LEGENDARY",
      tierZh: "★★★★★ 传说",
      accent: "#b57bff",
      tierColor: "#ffc94a",
      img: "aegis-core/mech-volt.png",
      alt: "VOLT-K4 tesla arc specialist mech",
      cp: "2,260",
      hull: "148",
      spd: "5.8",
      dmg: "37",
      hullSeg: 6,
      spdSeg: 7,
      dmgSeg: 7,
      wpnEn: "Tesla Arc",
      wpnZh: "特斯拉电弧",
      wpnIcon: "aegis-core/wpn-tesla.png",
      skillEn: "Thunder Spire · 10.5s",
      skillZh: "雷霆尖塔 · 10.5秒",
      skillIcon: "aegis-core/skill-storm.png"
    },
    {
      num: "06",
      code: "ACX-06",
      name: "NOVA-OMEGA",
      roleEn: "Orbital Apex",
      roleZh: "轨道终极翼",
      tierEn: "★★★★★★ MYTHIC",
      tierZh: "★★★★★★ 神话",
      accent: "#ffe066",
      tierColor: "#ff4d8d",
      img: "aegis-core/mech-nova.png",
      alt: "NOVA-OMEGA winged orbital apex battle mech",
      cp: "2,498",
      hull: "155",
      spd: "5.8",
      dmg: "30",
      hullSeg: 7,
      spdSeg: 7,
      dmgSeg: 7,
      wpnEn: "Plasma Lance",
      wpnZh: "星穹光矛",
      wpnIcon: "aegis-core/wpn-beam.png",
      skillEn: "Singularity · 11.5s",
      skillZh: "奇点坍缩 · 11.5秒",
      skillIcon: "aegis-core/skill-singularity.png"
    }
  ];

  var isZh = false;
  var activeIdx = 5; // Start on iconic 06 NOVA-OMEGA like the Command Deck hero

  var root = document.documentElement;
  var toggle = document.getElementById("lang-toggle");
  var nodes = document.querySelectorAll("[data-zh]");
  nodes.forEach(function (el) {
    el.setAttribute("data-en", el.textContent);
  });

  var deckNum = document.getElementById("deck-num");
  var deckName = document.getElementById("deck-name");
  var deckRole = document.getElementById("deck-role");
  var deckTier = document.getElementById("deck-tier");
  var deckWatermark = document.getElementById("deck-watermark");
  var deckImg = document.getElementById("deck-mech-img");
  var deckCp = document.getElementById("deck-cp");
  var deckHull = document.getElementById("deck-hull");
  var deckSpd = document.getElementById("deck-spd");
  var deckDmg = document.getElementById("deck-dmg");
  var trackHull = document.getElementById("track-hull");
  var trackSpd = document.getElementById("track-spd");
  var trackDmg = document.getElementById("track-dmg");
  var deckWpnIcon = document.getElementById("deck-wpn-icon");
  var deckWpnName = document.getElementById("deck-wpn-name");
  var deckSkillIcon = document.getElementById("deck-skill-icon");
  var deckSkillName = document.getElementById("deck-skill-name");
  var deckTabs = document.querySelectorAll(".deck-tab");

  function fillTrack(el, count) {
    if (!el) return;
    var segs = el.querySelectorAll(".tacho-seg");
    segs.forEach(function (seg, i) {
      seg.classList.toggle("is-on", i < count);
    });
  }

  function renderMech(idx) {
    activeIdx = (idx + MECHS.length) % MECHS.length;
    var m = MECHS[activeIdx];
    root.style.setProperty("--mech-accent", m.accent);
    root.style.setProperty("--mech-tier", m.tierColor);

    if (deckNum) deckNum.textContent = m.num;
    if (deckName) deckName.textContent = m.name;
    if (deckRole) deckRole.textContent = m.code + " · " + (isZh ? m.roleZh : m.roleEn);
    if (deckTier) deckTier.textContent = isZh ? m.tierZh : m.tierEn;
    if (deckWatermark) deckWatermark.textContent = m.num;
    if (deckImg) {
      deckImg.setAttribute("src", m.img);
      deckImg.setAttribute("alt", m.alt);
    }
    if (deckCp) deckCp.textContent = "CP " + m.cp;
    if (deckHull) deckHull.textContent = m.hull;
    if (deckSpd) deckSpd.textContent = m.spd;
    if (deckDmg) deckDmg.textContent = m.dmg;
    fillTrack(trackHull, m.hullSeg);
    fillTrack(trackSpd, m.spdSeg);
    fillTrack(trackDmg, m.dmgSeg);

    if (deckWpnIcon) deckWpnIcon.setAttribute("src", m.wpnIcon);
    if (deckWpnName) deckWpnName.textContent = isZh ? m.wpnZh : m.wpnEn;
    if (deckSkillIcon) deckSkillIcon.setAttribute("src", m.skillIcon);
    if (deckSkillName) deckSkillName.textContent = isZh ? m.skillZh : m.skillEn;

    deckTabs.forEach(function (tab, i) {
      var active = i === activeIdx;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function applyLang(zh) {
    isZh = zh;
    document.documentElement.lang = zh ? "zh-CN" : "en";
    nodes.forEach(function (el) {
      el.textContent = zh ? el.getAttribute("data-zh") : el.getAttribute("data-en");
    });
    if (toggle) {
      toggle.textContent = zh ? "EN" : "中文";
    }
    renderMech(activeIdx);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      applyLang(!isZh);
    });
  }

  deckTabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      renderMech(i);
    });
  });

  var prevBtn = document.getElementById("deck-prev");
  var nextBtn = document.getElementById("deck-next");
  if (prevBtn) prevBtn.addEventListener("click", function () { renderMech(activeIdx - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { renderMech(activeIdx + 1); });

  renderMech(activeIdx);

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
