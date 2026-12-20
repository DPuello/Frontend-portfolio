"use client";

let current: AbortController | undefined;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = () =>
  document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;

function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

function focusHere(node: HTMLElement) {
  if (node.tabIndex < 0 && !node.hasAttribute("tabindex")) {
    node.tabIndex = -1;
    node.addEventListener("blur", () => node.removeAttribute("tabindex"), {
      once: true,
    });
  }
  node.focus({ preventScroll: true });
}

// A short wipe avoids racing through several screens of unrelated content.
async function travel(
  source: HTMLElement,
  target: HTMLElement,
  label: string,
  delay: number,
  arrive: () => void,
) {
  current?.abort();
  const trip = new AbortController();
  current = trip;
  const { signal } = trip;
  const visual = source.closest<HTMLElement>("[data-region]") ?? source;
  visual.dataset.departing = source.getAttribute("href")?.slice(1) || target.id;
  const stop = () => trip.abort();
  for (const type of [
    "wheel",
    "touchstart",
    "pointerdown",
    "popstate",
    "keydown",
    "pagehide",
  ])
    window.addEventListener(type, stop, {
      signal,
      passive: true,
      capture: true,
    });
  let cover: HTMLElement | undefined;
  function clear() {
    delete visual.dataset.departing;
    cover?.remove();
    if (current === trip) current = undefined;
  }
  signal.addEventListener("abort", clear, { once: true });
  if (delay && !reduced()) await pause(delay, signal);
  if (signal.aborted) return;
  const start = scrollY;
  const destination = () =>
    Math.min(
      document.documentElement.scrollHeight - innerHeight,
      Math.max(0, scrollY + target.getBoundingClientRect().top - header() - 18),
    );
  const distance = destination() - start;
  let started = false;
  const scroll = (top: number) => {
    // Save the departure position in the previous browser history entry.
    if (!started && source instanceof HTMLAnchorElement && location.hash !== source.hash)
      history.pushState(null, "", source.hash);
    started = true;
    window.scrollTo({ top, behavior: "instant" });
  };
  if (reduced() || Math.abs(distance) < 8) scroll(destination());
  else if (Math.abs(distance) > innerHeight * 1.65) {
    cover = document.createElement("div");
    cover.className = "route-wipe";
    cover.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 12; i++) {
      const block = document.createElement("i");
      block.style.setProperty(
        "--lag",
        String([3, 1, 2, 0, 2, 1, 0, 1, 3, 2, 1, 2][i] * 23) + "ms",
      );
      cover.append(block);
    }
    const title = document.createElement("strong");
    title.textContent = label;
    cover.append(title);
    document.body.append(cover);
    await pause(315, signal);
    if (signal.aborted) return;
    scroll(destination());
    await pause(155, signal);
    if (signal.aborted) return;
    cover.classList.add("leaving");
    await pause(325, signal);
  } else {
    const duration = Math.min(840, 320 + Math.abs(distance) * 0.44);
    const begin = performance.now();
    await new Promise<void>((resolve) => {
      function tick(now: number) {
        if (signal.aborted) {
          resolve();
          return;
        }
        const t = Math.min(1, Math.max(0, (now - begin) / duration));
        scroll(start + (destination() - start) * t * t * (3 - 2 * t));
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
  }
  if (signal.aborted) return;
  trip.abort();
  arrive();
}

export function openFrom(source: HTMLElement, drawer: HTMLElement) {
  const summary = drawer.querySelector("summary");
  if (!summary) return;
  if (source.closest("[data-departing]")) {
    current?.abort();
    return;
  }
  const bounds = summary.getBoundingClientRect();
  if (
    (drawer.hasAttribute("open") && !drawer.hasAttribute("data-closing")) ||
    (bounds.top >= header() && bounds.bottom <= innerHeight * 0.72)
  ) {
    summary.click();
    return;
  }
  void travel(
    source,
    drawer,
    summary.textContent?.trim() ?? "",
    source.matches(".landmark-action") ? 520 : 730,
    () => {
      focusHere(summary);
      summary.click();
    },
  );
}

export function installNavigation() {
  const root = document.querySelector<HTMLElement>(".portfolio");
  if (!root) return;
  const abort = new AbortController();
  root.addEventListener(
    "click",
    (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const link = (e.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        link.matches(".skip-link")
      )
        return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      const drawer = target.closest("details");
      if (drawer && !drawer.open) drawer.querySelector("summary")?.click();
      const point = drawer ?? target;
      const title =
        link.querySelector("strong")?.textContent ||
        link.textContent?.trim() ||
        target.id;
      void travel(
        link,
        point,
        title,
        link.closest(".world-destinations") ? 500 : drawer ? 420 : 0,
        () => {
          if (drawer)
            target.scrollIntoView({
              behavior: "instant",
              block: "nearest",
              inline: "center",
            });
          focusHere(target.querySelector<HTMLElement>("h2,h3,h4") ?? target);
          if (!reduced())
            (target.querySelector(".kicker,h3,h4") ?? target).animate(
              [
                { opacity: 0.55, translate: "0 8px" },
                { opacity: 1, translate: "none" },
              ],
              { duration: 380, easing: "ease-out" },
            );
        },
      );
    },
    { signal: abort.signal },
  );
  return () => {
    abort.abort();
    current?.abort();
  };
}
