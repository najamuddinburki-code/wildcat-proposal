// Wildcat Golf Academy homepage mock-up: all movement, one scroll loop.
(() => {
  const { reduce, logos } = WGA;
  const $ = (s) => document.querySelector(s);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const wide = () => innerWidth >= 900;

  // 1. Their background video. It stays invisible over the still photo until the player reports that it is
  //    actually playing, so a blocked or failed player can never show its own message over the headline.
  if (!reduce) {
    const f = document.createElement("iframe");
    f.src = "https://player.vimeo.com/video/1179967979?background=1&autoplay=1&muted=1&loop=1&dnt=1";
    f.title = "Wildcat Golf Academy practice, video";
    f.allow = "autoplay";
    f.setAttribute("aria-hidden", "true");
    f.style.opacity = "0";
    f.style.transition = "opacity 1.1s ease";
    const listen = () => ["play", "playing", "timeupdate", "playProgress"].forEach((ev) =>
      f.contentWindow.postMessage(JSON.stringify({ method: "addEventListener", value: ev }), "https://player.vimeo.com"));
    f.addEventListener("load", listen);
    addEventListener("message", (e) => {
      if (e.origin !== "https://player.vimeo.com") return;
      let d; try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (!d) return;
      if (d.event === "ready") listen();
      if (["play", "playing", "timeupdate", "playProgress"].includes(d.event)) f.style.opacity = "1";
    });
    $("#media").append(f);
  }

  // 2. The logo wall.
  const wall = $("#wall");
  const imgs = logos.map((src) => { const i = new Image(); i.loading = "lazy"; i.src = src; i.alt = ""; i.decoding = "async"; wall.append(i); return i; });
  const seed = logos.map((_, i) => ({ a: (i * 137.5) % 360 * Math.PI / 180, r: 0.9 + (i % 5) * 0.12, rot: ((i * 53) % 70) - 35 }));
  const layout = () => {
    // Pick the column count that gives the biggest tiles in the space there is.
    const W = wall.clientWidth, H = wall.clientHeight || 300, gap = wide() ? 10 : 6;
    let cols = 6, cell = 0;
    for (let c = 4; c <= 11; c++) {
      const r = Math.ceil(imgs.length / c), s = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r);
      if (s > cell) { cell = s; cols = c; }
    }
    const rows = Math.ceil(imgs.length / cols);
    cell = Math.max(32, cell);
    wall.style.setProperty("--cell", cell + "px");
    const x0 = (W - (cols * cell + (cols - 1) * gap)) / 2, y0 = Math.max(0, (H - (rows * cell + (rows - 1) * gap)) / 2);
    imgs.forEach((im, i) => { im.style.left = x0 + (i % cols) * (cell + gap) + "px"; im.style.top = y0 + Math.floor(i / cols) * (cell + gap) + "px"; });
  };
  layout();
  addEventListener("load", layout);
  document.fonts && document.fonts.ready.then(layout);
  new ResizeObserver(layout).observe(wall);

  // 3. Program panels open when they come into view.
  const seen = new IntersectionObserver((list) => list.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); seen.unobserve(en.target); }
  }), { threshold: 0.2 });
  // The loading race plays only while it is in view (never for reduce motion).
  const race = document.querySelector(".race video");
  if (race && !reduce) new IntersectionObserver((l) => l.forEach((e) => (e.isIntersecting ? race.play().catch(() => {}) : race.pause())), { threshold: 0.4 }).observe(race);
  const sp = document.getElementById("speed"); if (sp) (reduce ? sp.classList.add("in") : seen.observe(sp));
  document.querySelectorAll("[data-reveal]").forEach((el) => (reduce ? el.classList.add("in") : seen.observe(el)));

  // 4. Count the coach numbers once.
  document.querySelectorAll(".coaches [data-count]").forEach((el) => WGA.countUp(el, 1300));

  // Sam's video in a pop-up.
  const vid = $("#vid");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-video]");
    if (b) { $("#vidFrame").innerHTML = `<iframe src="https://player.vimeo.com/video/${b.dataset.video}?autoplay=1&dnt=1" title="Sam McKenney, video" allow="autoplay; fullscreen" allowfullscreen></iframe>`; vid.showModal(); }
    if (e.target.closest("[data-close-vid]") || e.target === vid) vid.close();
  });
  vid.addEventListener("close", () => ($("#vidFrame").innerHTML = ""));

  // 5. Seasons: opens on the season it is now (Nov–Mar = winter at Gleacher).
  const setSeason = (s) => {
    document.querySelectorAll("[data-season]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.season === s));
    document.querySelectorAll("[data-home]").forEach((h) => h.classList.toggle("on", h.dataset.home === s));
  };
  const m = new Date().getMonth();
  setSeason(m >= 10 || m <= 2 ? "winter" : "summer");
  document.querySelectorAll("[data-season]").forEach((b) => b.addEventListener("click", () => setSeason(b.dataset.season)));

  // 6. The big quote: words light up as you scroll past it.
  const bq = $("#bigQuote");
  bq.innerHTML = bq.textContent.split(/(\s+)/).map((w) => (/\s/.test(w) ? w : `<span class="w">${w}</span>`)).join("");
  const words = [...bq.querySelectorAll(".w")];
  const qs = $("#quotes");
  document.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => {
    const step = qs.querySelector(".q").offsetWidth + 16;
    qs.scrollBy({ left: step * +b.dataset.q, behavior: reduce ? "auto" : "smooth" });
  }));

  // 7. Titles band.
  const T = ["Big East Player of the Year", "Chick Evans Champion", "Illinois State Amateur", "Western Women's Open", "All-America", "Illinois State Junior Amateur"];
  const rowHTML = (list) => (list.concat(list)).map((t) => `<span>${t}</span><i></i>`).join("");
  $("#band1").innerHTML = rowHTML(T);
  $("#band2").innerHTML = rowHTML(T.slice(3).concat(T.slice(0, 3)));
  const bandSpans = [...document.querySelectorAll(".band-row span")];

  // One scroll loop for everything tied to the scroll.
  const hero = $("#hero"), media = $("#media"), heroIn = $("#heroIn");
  const path = $("#path"), stage = $("#stage"), num = $("#num");
  const staffRow = $("#staffRow"), coaches = $("#coaches");
  const titles = $(".titles"), b1 = $("#band1"), b2 = $("#band2");
  const closingImg = $("#closingImg"), closing = $(".closing");
  const drifts = [...document.querySelectorAll("[data-drift]")];
  let ticking = false;

  const frame = () => {
    ticking = false;
    const vh = innerHeight;
    // 1. Leaving the first screen.
    const h = clamp(scrollY / hero.offsetHeight);
    media.style.transform = `scale(${1 + h * 0.12})`;
    heroIn.style.transform = `translateY(${-h * 90}px)`;
    heroIn.style.opacity = 1 - h * 0.9;

    // 2. Held scene.
    const r = path.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - stage.offsetHeight));
    num.textContent = Math.round(57 * ease(clamp(p / 0.32)));
    const span = Math.max(innerWidth, vh);
    imgs.forEach((im, i) => {
      const t = ease(clamp((p - 0.18 - i * 0.011) / 0.22)), s = seed[i], d = (1 - t) * span * s.r;
      im.style.transform = `translate(${Math.cos(s.a) * d}px, ${Math.sin(s.a) * d}px) rotate(${(1 - t) * s.rot}deg) scale(${0.5 + t * 0.5})`;
      im.style.opacity = t;
    });
    stage.style.setProperty("--s3", ease(clamp((p - 0.62) / 0.18)));
    stage.style.setProperty("--s4", ease(clamp((p - 0.80) / 0.12)));

    // 3. Photos inside the program panels drift slower than the page.
    drifts.forEach((im) => {
      const b = im.parentElement.getBoundingClientRect();
      if (b.bottom < 0 || b.top > vh) return;
      im.style.transform = `translateY(${(clamp((vh - b.top) / (vh + b.height)) - 0.5) * -60}px)`;
    });

    // 4. Staff row slides sideways as the coaches section passes (computer only).
    if (wide()) {
      const c = coaches.getBoundingClientRect();
      const t = clamp((vh - c.top) / (vh + c.height));
      const extra = Math.max(0, staffRow.scrollWidth - innerWidth);
      staffRow.style.transform = `translateX(${-t * (extra + 120) + 60}px)`;
    }

    // 6. Quote words.
    const q = bq.getBoundingClientRect();
    const lit = clamp((vh * 0.85 - q.top) / (q.height + vh * 0.35));
    const n = Math.round(lit * words.length);
    words.forEach((w, i) => w.classList.toggle("lit", i < n));

    // 7. Band rows move opposite ways; the word nearest the middle fills in.
    const tb = titles.getBoundingClientRect();
    if (tb.bottom > 0 && tb.top < vh) {
      const t = (vh - tb.top) / (vh + tb.height);
      b1.style.transform = `translateX(${-t * 40}%)`;
      b2.style.transform = `translateX(${-50 + t * 40}%)`;
      const mid = innerWidth / 2;
      bandSpans.forEach((s) => { const sb = s.getBoundingClientRect(); s.classList.toggle("mid", sb.left < mid && sb.right > mid); });
    }

    // 9. Closing photo drifts.
    const cb = closing.getBoundingClientRect();
    if (cb.top < vh) closingImg.style.transform = `translateY(${(clamp((vh - cb.top) / (vh + cb.height)) - 0.5) * -50}px)`;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  if (reduce) {
    num.textContent = "57";
    words.forEach((w) => w.classList.add("lit"));
  } else {
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { layout(); frame(); });
    frame();
  }
})();
