/* Dinner line box — static overlay below the host logos on the sponsor slideshow.
 *
 * Food service priority (Nikki's checklist, 2026-12-05, §6 "Food service
 * priority and wristband system"):
 *   1st  Sponsors                               — sponsor lanyard
 *   2nd  Registered guests who brought toys     — wristbands RT1, RT2, RT3…
 *   3rd  Unregistered guests who brought toys   — wristbands T1, T2, T3…
 *   4th  Everyone else                          — NR / NT
 * RT and T are called in number blocks (RT 1–20, RT 1–40, …). Every call stays
 * open to the groups called before it.
 *
 * Operator: the single "Dinner line" button in the control bar opens a modal
 * (group buttons, −/+ number range, show/hide) and pauses the slideshow;
 * closing it (×, Esc, click outside) resumes. No other keyboard shortcuts.
 * State persists in localStorage, so a reload keeps the current call.
 * URL: ?food=off hides the box for that visit only (not saved).
 */
(() => {
  "use strict";

  const STORE_KEY = "td2026-food-state";
  const HIDE_KEY = "td2026-food-hidden";
  const params = new URLSearchParams(location.search);
  const urlOff = params.get("food") === "off";

  const defaults = {
    enabled: true,
    stepSize: 20,
    maxNumber: null, // highest wristband number per group; null = no cap
    standbyText: "Dinner line opens at 5:30 PM",
  };

  // Order matters: this is the boarding order.
  const GROUPS = ["standby", "sponsors", "RT", "T", "all"];
  const NUMBERED = new Set(["RT", "T"]);
  const GROUP_NAMES = {
    standby: "Not started",
    sponsors: "Sponsors",
    RT: "RT wristbands",
    T: "T wristbands",
    all: "Everyone",
  };

  const $ = (id) => document.getElementById(id);
  const box = $("food-line");
  const labelEl = $("food-line-label");
  const mainEl = $("food-line-main");
  const subEl = $("food-line-sub");
  if (!box) return;

  const btn = $("btn-food");
  const backdrop = $("food-modal-backdrop");
  const nowEl = $("food-modal-now");
  const groupsEl = $("food-modal-groups");
  const rangeEl = $("food-modal-range");
  const rangeTextEl = $("food-modal-range-text");
  const lessBtn = $("food-modal-less");
  const moreBtn = $("food-modal-more");
  const showChk = $("food-modal-show");
  const closeBtn = $("food-modal-close");

  let cfg = { ...defaults };
  let hidden = localStorage.getItem(HIDE_KEY) === "1";
  // upTo[group] remembers how far each numbered group has been called.
  let state = { group: "standby", upTo: { RT: 0, T: 0 } };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && GROUPS.includes(saved.group)) {
      state = { group: saved.group, upTo: { RT: 0, T: 0, ...(saved.upTo || {}) } };
    }
  } catch (_) { /* ignore bad saved state */ }

  const cap = (n) => (cfg.maxNumber ? Math.min(n, cfg.maxNumber) : n);

  function describe() {
    const g = state.group;
    if (g === "standby") {
      return { label: "Dinner line", main: "Coming up", sub: cfg.standbyText, standby: true };
    }
    if (g === "sponsors") {
      return { label: "Now serving food for", main: "Sponsors", sub: "Sponsor lanyard holders" };
    }
    if (g === "RT") {
      return {
        label: "Now serving food for",
        unit: "Wristbands",
        main: `RT 1–${state.upTo.RT}`,
        sub: "Sponsors welcome as well",
      };
    }
    if (g === "T") {
      return {
        label: "Now serving food for",
        unit: "Wristbands",
        main: `T 1–${state.upTo.T}`,
        sub: "Sponsors & all RT wristbands welcome as well",
      };
    }
    return {
      label: "Now serving food for",
      main: "Everyone",
      sub: "All guests welcome — sponsors, RT & T too",
    };
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      localStorage.setItem(HIDE_KEY, hidden ? "1" : "0");
    } catch (_) { /* private mode */ }
  }

  function renderBox(pulse) {
    const d = describe();
    labelEl.textContent = d.label;
    mainEl.replaceChildren();
    if (d.unit) {
      const u = document.createElement("span");
      u.className = "food-line-unit";
      u.textContent = d.unit;
      mainEl.append(u);
    }
    mainEl.append(document.createTextNode(d.main));
    subEl.textContent = d.sub;
    box.classList.toggle("is-standby", !!d.standby);
    box.classList.toggle("is-numbered", !!d.unit);
    box.hidden = hidden || urlOff || !cfg.enabled;
    if (pulse && !d.standby) {
      box.classList.remove("is-pulse");
      void box.offsetWidth; // restart the attention pulse
      box.classList.add("is-pulse");
    }
  }

  function renderModal() {
    if (!backdrop) return;
    const d = describe();
    nowEl.textContent = d.standby ? "Not started (“Coming up”)" : d.main;
    groupsEl.replaceChildren(
      ...GROUPS.map((g, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "food-modal-group" + (g === state.group ? " is-current" : "");
        b.textContent = (g === "standby" ? "" : `${i}. `) + GROUP_NAMES[g];
        b.addEventListener("click", () => setGroup(g));
        return b;
      })
    );
    const numbered = NUMBERED.has(state.group);
    rangeEl.hidden = !numbered;
    if (numbered) {
      const g = state.group;
      const n = state.upTo[g];
      rangeTextEl.textContent = `${g} 1–${n}`;
      lessBtn.textContent = `− ${cfg.stepSize}`;
      moreBtn.textContent = `+ ${cfg.stepSize}`;
      lessBtn.disabled = n <= cfg.stepSize;
      moreBtn.disabled = !!cfg.maxNumber && n >= cfg.maxNumber;
    }
    showChk.checked = !hidden;
  }

  function update(pulse = true) {
    save();
    renderBox(pulse);
    renderModal();
  }

  function setGroup(g) {
    if (NUMBERED.has(g) && !state.upTo[g]) state.upTo[g] = cap(cfg.stepSize);
    state.group = g;
    update();
  }

  function stepGroup(dir) {
    const i = GROUPS.indexOf(state.group);
    const next = GROUPS[Math.max(0, Math.min(GROUPS.length - 1, i + dir))];
    if (next !== state.group) setGroup(next);
  }

  function stepNumber(dir) {
    const g = state.group;
    if (!NUMBERED.has(g)) {
      stepGroup(dir); // outside RT/T, ↑/↓ walk the groups
      return;
    }
    const n = state.upTo[g] + dir * cfg.stepSize;
    if (n < cfg.stepSize) return stepGroup(-1);
    if (cfg.maxNumber && state.upTo[g] >= cfg.maxNumber && dir > 0) return stepGroup(1);
    state.upTo[g] = cap(n);
    update();
  }

  // ---- modal ----
  let pausedByModal = false;
  const isOpen = () => backdrop && !backdrop.hidden;

  function openModal() {
    if (!backdrop) return;
    const ctl = window.slideshowControl;
    pausedByModal = !!ctl && !ctl.isPaused();
    if (pausedByModal) ctl.pause();
    renderModal();
    backdrop.hidden = false;
    document.body.classList.remove("cursor-hidden");
  }

  function closeModal() {
    if (!isOpen()) return;
    backdrop.hidden = true;
    if (pausedByModal) window.slideshowControl?.resume();
    pausedByModal = false;
  }

  btn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
  lessBtn?.addEventListener("click", () => stepNumber(-1));
  moreBtn?.addEventListener("click", () => stepNumber(1));
  showChk?.addEventListener("change", () => { hidden = !showChk.checked; update(false); });

  // Modal only — no food-line keyboard shortcuts (Bao: nobody remembers keys).
  // While open, Esc closes it and Space / arrows don't drive the slideshow underneath.
  document.addEventListener(
    "keydown",
    (e) => {
      if (!isOpen()) return;
      if (e.code === "Escape") closeModal();
      else if (!["Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true
  );

  fetch("./slideshow-config.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : {}))
    .then((json) => { cfg = { ...defaults, ...(json.foodLine || {}) }; })
    .catch(() => {})
    .finally(() => {
      for (const g of NUMBERED) if (state.upTo[g]) state.upTo[g] = cap(state.upTo[g]);
      if (NUMBERED.has(state.group) && !state.upTo[state.group]) state.upTo[state.group] = cap(cfg.stepSize);
      renderBox(false);
      renderModal();
    });
})();
