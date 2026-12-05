// Shared bits for the three first-screen looks: header, phone menu, register choice, count-up.
(() => {
  const SITE = "https://wildcatgolfacademy.com";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.WGA = { reduce, SITE };

  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  window.WGA.arrow = arrow;

  const links = [
    ["About", "/our-mission/"], ["Juniors", "/our-curriculum/"], ["Adults", "/adult-morning-practices/"],
    ["Services", "/private-lessons/"], ["Staff", "/sam-mckenney/"], ["Facilities", "/gleacher-golf-center/"], ["Contact", "/contact/"],
  ];

  document.querySelector("[data-bar]").innerHTML = `
    <div class="bar-in">
      <a class="brand" href="${SITE}/"><img src="${SITE}/wp-content/uploads/2026/03/wga-logo.png" alt="Wildcat Golf Academy" width="174" height="26"></a>
      <nav class="nav" aria-label="Main">${links.map(([t, h]) => `<a href="${SITE}${h}">${t}</a>`).join("")}</nav>
      <button class="btn" data-register>Register</button>
      <button class="menu-btn" aria-label="Open menu" data-open-menu><span></span><span></span><span></span></button>
    </div>`;

  const menu = document.createElement("div");
  menu.className = "sheet-menu";
  menu.innerHTML = `
    <div class="top"><img src="${SITE}/wp-content/uploads/2026/03/wga-logo.png" alt="" style="height:22px;width:auto">
      <button class="close" aria-label="Close menu" data-close-menu>×</button></div>
    ${links.map(([t, h]) => `<a class="item" href="${SITE}${h}">${t}</a>`).join("")}
    <button class="btn big" data-register>Register for a program</button>`;
  document.body.append(menu);
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-menu]")) menu.classList.add("open");
    if (e.target.closest("[data-close-menu]")) menu.classList.remove("open");
  });

  const dlg = document.createElement("dialog");
  dlg.className = "choose";
  dlg.innerHTML = `
    <div class="choose-in">
      <button class="close x" aria-label="Close" data-close-dlg>×</button>
      <h2>Register for a program</h2>
      <p class="sub">Choose your program.</p>
      <div class="path">
        <h3>Juniors <span class="tag">Winter I sold out</span></h3>
        <p>College Bound and Super Elite programs, 6-week sessions, 5 golfers to every coach.</p>
        <a class="btn" href="mailto:lisa@wildcatgolfacademy.com?subject=Junior%20programs%3A%20please%20add%20me%20to%20the%20list">Join the list: email Lisa ${arrow}</a>
      </div>
      <div class="path">
        <h3>Adults</h3>
        <p>Friday mornings, 6–7:30 am, Gleacher Golf Center, Evanston. $85 a practice, 8 golfers at most.</p>
        <a class="btn" href="https://wildcatgolfacademy.sportngin.com/register/form/623837918" target="_blank" rel="noopener">Register for a Friday ${arrow}</a>
      </div>
      <p class="foot">Questions? Lisa Jones, <a href="tel:+17737713178">(773) 771-3178</a></p>
    </div>`;
  document.body.append(dlg);
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-register]")) { menu.classList.remove("open"); dlg.showModal(); }
    if (e.target.closest("[data-close-dlg]") || e.target === dlg) dlg.close();
  });

  // Count a number up once, when it comes into view.
  window.WGA.countUp = (el, ms = 1400) => {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = end; return; }
    el.textContent = "0";
    new IntersectionObserver(([en], ob) => {
      if (!en.isIntersecting) return;
      ob.disconnect();
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / ms);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 }).observe(el);
  };

  window.WGA.logos = Array.from({ length: 33 }, (_, i) =>
    `${SITE}/wp-content/uploads/2026/04/widlcat-logos-${String(i + 1).padStart(2, "0")}.png`);
})();
