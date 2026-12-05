// A little cat that follows the cursor (or a tap). Decorative: clicks pass straight through it.
function step(from, to, max) {
  const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy);
  return d <= max ? { x: to.x, y: to.y } : { x: from.x + (dx / d) * max, y: from.y + (dy / d) * max };
}

if (typeof module !== "undefined") module.exports = { step };

if (typeof document !== "undefined") {
  const W = 64, H = 64;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const cat = document.createElement("div");
  cat.className = "cat";
  cat.setAttribute("aria-hidden", "true");
  cat.innerHTML = `<svg viewBox="0 0 64 64">
    <path class="tail" d="M45 54c13 2 16-10 10-17"/>
    <ellipse class="fur" cx="32" cy="48" rx="17" ry="13"/>
    <ellipse class="paw left" cx="24" cy="59" rx="6" ry="4"/>
    <ellipse class="paw right" cx="40" cy="59" rx="6" ry="4"/>
    <path class="fur" d="M13 28 12 7q1-3 4-1l12 9zM51 28l1-21q-1-3-4-1l-12 9z"/>
    <path class="pink" d="M16 18v-8l7 6zM48 18v-8l-7 6z"/>
    <ellipse class="fur" cx="32" cy="29" rx="21" ry="17"/>
    <g class="open"><ellipse cx="24" cy="28" rx="3.6" ry="4.4"/><ellipse cx="40" cy="28" rx="3.6" ry="4.4"/><circle cx="25.2" cy="26.4" r="1.3"/><circle cx="41.2" cy="26.4" r="1.3"/></g>
    <path class="shut" d="M20 28q4 4 8 0M36 28q4 4 8 0"/>
    <path class="pink" d="M29.5 34h5L32 37z"/>
    <path class="line" d="M28 39q2 2.5 4 0q2 2.5 4 0M17 34l-11-2M17 37l-10 2M47 34l11-2M47 37l10 2"/>
    <path class="collar" d="M20 43q12 7 24 0"/>
  </svg><span class="zzz">z z z</span><span class="heart">♥</span>`;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "cat-toggle";
  document.querySelector("footer").append(toggle);
  document.body.append(cat);

  let hidden = false;
  try { hidden = localStorage.getItem("cat") === "hidden"; } catch {}
  const show = () => {
    cat.hidden = hidden;
    toggle.textContent = hidden ? "Bring back the cat" : "Hide the cat";
  };
  toggle.addEventListener("click", () => {
    hidden = !hidden;
    try { localStorage.setItem("cat", hidden ? "hidden" : "shown"); } catch {}
    show();
  });
  show();

  const clamp = (p) => ({
    x: Math.max(4, Math.min(p.x, document.documentElement.clientWidth - W - 4)),
    y: Math.max(4, Math.min(p.y, innerHeight - H - 4)),
  });
  let pos = clamp({ x: Infinity, y: Infinity }), goal = pos, frame = 0, last = 0, napTimer, purrTimer;
  const place = () => (cat.style.transform = `translate(${pos.x}px, ${pos.y}px)`);
  const nap = () => {
    clearTimeout(napTimer);
    cat.classList.remove("asleep");
    napTimer = setTimeout(() => cat.classList.add("asleep"), 6000);
  };
  const walk = (now) => {
    pos = step(pos, goal, Math.min(now - last, 50) * 0.16);
    last = now;
    place();
    const moving = pos.x !== goal.x || pos.y !== goal.y;
    cat.classList.toggle("walking", moving);
    frame = moving ? requestAnimationFrame(walk) : 0;
    if (!moving) nap();
  };
  const goTo = (x, y) => {
    if (hidden || calm.matches) return;
    // sit just beside the pointer so it never covers what you are reading
    goal = clamp({ x: x + 18, y: y + 14 });
    nap();
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(walk);
    }
  };

  addEventListener("pointermove", (e) => e.pointerType === "mouse" && goTo(e.clientX, e.clientY));
  addEventListener("click", (e) => {
    if (hidden || !e.detail) return; // detail 0 means a keyboard click
    const r = cat.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      nap();
      clearTimeout(purrTimer);
      cat.classList.add("purring");
      purrTimer = setTimeout(() => cat.classList.remove("purring"), 1400);
    } else if (!e.target.closest("a, button")) goTo(e.clientX, e.clientY);
  });
  addEventListener("resize", () => {
    pos = clamp(pos);
    goal = clamp(goal);
    place();
  });
  place();
  nap();
}
