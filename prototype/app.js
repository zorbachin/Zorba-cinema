(() => {
  const catalog = window.CINEMATIC_LISTINGS || {};
  const app = document.getElementById("app");
  const ids = Object.keys(catalog);
  if (!app || !ids.length) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Match the CSS reflow breakpoint; native scroll takes priority over gestures.
  const compactLayout = () => window.innerHeight <= 600 || window.innerWidth <= 350;
  const query = new URL(window.location.href);
  // Only own catalog IDs are valid. Inherited Object keys such as constructor
  // and __proto__ are not properties and must never crash a shared demo URL.
  const requestedProperty = query.searchParams.get("property");
  let propertyId = ids.includes(requestedProperty) ? requestedProperty : ids[0];
  let index = 0;
  let lastWheel = 0;
  let touchStart = null;

  const property = () => catalog[propertyId];
  const sceneIndexFromHash = () => {
    // An external/share URL can carry malformed percent escapes. Never let one
    // broken fragment prevent the entire concept experience from rendering.
    let id;
    try {
      id = decodeURIComponent(location.hash.replace(/^#/, ""));
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
      return 0;
    }
    const found = property().scenes.findIndex((scene) => scene.id === id);
    return found >= 0 ? found : 0;
  };
  index = sceneIndexFromHash();

  function updateUrl() {
    const next = new URL(location.href);
    next.searchParams.set("property", propertyId);
    next.hash = property().scenes[index].id;
    history.replaceState(null, "", next);
  }

  function pendingMedia() {
    return '<div class="asset-pending" role="img" aria-label="Continuity media pack pending"><span>CONTINUITY MEDIA PACK<br>PENDING</span></div>';
  }

  function sceneMedia(scene) {
    if (scene.image) {
      return '<img class="scene-image" data-scene-image src="' + scene.image + '" alt="Concept property image for ' + scene.kicker + '" />';
    }
    return pendingMedia();
  }

  function installMediaFallback() {
    const image = app.querySelector("[data-scene-image]");
    if (!image) return;
    // Scene URLs use .webp as the preferred encoding, but MEDIA-MANIFEST.json
    // also accepts JPEG, PNG and AVIF. Try those before declaring a slot pending.
    const initialSrc = image.getAttribute("src");
    const base = initialSrc.replace(/\.(webp|jpe?g|png|avif)$/i, "");
    const variants = [".webp", ".jpg", ".jpeg", ".png", ".avif"];
    let variantIndex = variants.indexOf(initialSrc.slice(base.length).toLowerCase());
    if (variantIndex < 0) variantIndex = 0;
    image.addEventListener("error", () => {
      variantIndex += 1;
      if (variantIndex < variants.length) {
        image.src = base + variants[variantIndex];
        return;
      }
      const wrapper = image.parentElement;
      if (!wrapper) return;
      image.remove();
      wrapper.insertAdjacentHTML("afterbegin", pendingMedia());
    });
  }

  function captureNavigationFocus() {
    const active = document.activeElement;
    if (!active || !app.contains(active)) return null;
    if (active.classList?.contains("stage")) return { kind: "stage" };
    if (["prev", "next"].includes(active.dataset?.action)) return { kind: "action", value: active.dataset.action };
    for (const kind of ["scene", "property"]) {
      if (active.dataset?.[kind] !== undefined) return { kind, value: active.dataset[kind] };
    }
    return null;
  }

  function restoreNavigationFocus(anchor) {
    if (!anchor) return;
    let target = anchor.kind === "stage" ? app.querySelector(".stage") :
      [...app.querySelectorAll("[data-" + anchor.kind + "]")].find((node) => node.dataset[anchor.kind] === anchor.value);
    if (!target || target.disabled) target = app.querySelector(".stage");
    target?.focus({ preventScroll: true });
  }

  function announceScene(item, scene) {
    // Keep the live region outside #app: replacing the scene DOM must not
    // cause a screen reader to announce the entire page on every navigation.
    const status = document.getElementById("scene-announcement");
    if (!status) return;
    const message = item.label + ". Scene " + (index + 1) + " of " +
      item.scenes.length + ": " + scene.kicker + ". " + scene.title;
    if (status.textContent !== message) status.textContent = message;
  }

  function render() {
    const focusAnchor = captureNavigationFocus();
    const item = property();
    const scene = item.scenes[index];
    const progress = ((index + 1) / item.scenes.length) * 100;

    app.innerHTML = '<section class="shell ' + item.treatment + (reduced.matches ? ' reduced' : '') + '">' +
      '<header class="topbar">' +
        '<div class="brand">CINEMATIC LISTINGS <small>REVIEW BUILD</small></div>' +
        '<div class="topbar-tools">' +
          '<div class="property-switch">' +
            ids.map((id) => '<button data-property="' + id + '" aria-pressed="' + (id === propertyId) + '">' + catalog[id].label + '</button>').join('') +
          '</div>' +
          '<button class="overview-action" data-action="overview" aria-label="About these concept properties and contact Zorba"><span class="label-full">ABOUT / CONTACT</span><span class="label-short" aria-hidden="true">INFO</span></button>' +
        '</div>' +
      '</header>' +
      '<div class="stage" tabindex="0">' +
        '<div class="media">' + sceneMedia(scene) + '<div class="shade"></div></div>' +
        '<div class="scene-count" aria-hidden="true">' + String(index + 1).padStart(2, "0") + '</div>' +
        '<article class="copy">' +
          '<p class="kicker">' + scene.kicker + ' / ' + item.location + '</p>' +
          '<h1>' + scene.title + '</h1>' +
          '<p class="body">' + scene.body + '</p>' +
          '<p class="disclosure">' + item.disclosure + '</p>' +
          (scene.final ? '<button class="concept-cta" data-action="explain">HOW THE REAL VERSION WORKS</button>' : '') +
        '</article>' +
        '<nav class="scene-nav" aria-label="Scenes">' +
          item.scenes.map((s, i) => '<button data-scene="' + i + '" class="' + (i === index ? 'active' : '') + '"' + (i === index ? ' aria-current="step"' : '') + ' aria-label="Go to ' + s.kicker + '">' + String(i + 1).padStart(2, "0") + '</button>').join('') +
        '</nav>' +
        '<div class="controls">' +
          '<button data-action="prev" ' + (index === 0 ? 'disabled' : '') + '>← BACK</button>' +
          '<div class="progress"><span style="width:' + progress + '%"></span></div>' +
          '<button data-action="next" ' + (index === item.scenes.length - 1 ? 'disabled' : '') + '>NEXT →</button>' +
        '</div>' +
      '</div>' +
      '<dialog id="explain"><div><p class="kicker">CONCEPT ONLY</p><h2>The property is the interface.</h2><p>Agents provide approved photography, verified property details and branding. A client version turns that material into a guided property microsite with one supplied enquiry or viewing path.</p><p class="dialog-note">The properties shown here are concepts, not active listings. A client build uses the approved agent contact or viewing route.</p><a class="contact-action" href="mailto:zgrashin@gmail.com?subject=Cinematic%20Listings%20demo%20inquiry" aria-label="Email Zorba about the Cinematic Listings demo">ASK ABOUT A CLIENT DEMO ↗</a><p class="dialog-note">The demo inquiry goes to Zorba, not a real-estate agent. This opens your email app; the site does not send or store messages. If nothing opens, email <span class="contact-email">zgrashin@gmail.com</span> directly.</p><button data-action="close">CLOSE</button></div></dialog>' +
    '</section>';

    installMediaFallback();

    app.querySelectorAll("[data-property]").forEach((button) => button.addEventListener("click", () => {
      propertyId = button.dataset.property;
      index = 0;
      render();
    }));
    app.querySelectorAll("[data-scene]").forEach((button) => button.addEventListener("click", () => {
      index = Number(button.dataset.scene);
      render();
    }));
    app.querySelector('[data-action="prev"]')?.addEventListener("click", () => go(-1));
    app.querySelector('[data-action="next"]')?.addEventListener("click", () => go(1));
    // A cold visitor can reach the truthful concept explanation and enquiry
    // from any scene, without navigating ten frames or relying on loaded media.
    app.querySelector('[data-action="overview"]')?.addEventListener("click", () => app.querySelector("#explain")?.showModal());
    app.querySelector('[data-action="explain"]')?.addEventListener("click", () => app.querySelector("#explain")?.showModal());
    app.querySelector('[data-action="close"]')?.addEventListener("click", () => app.querySelector("#explain")?.close());
    updateUrl();
    restoreNavigationFocus(focusAnchor);
    announceScene(item, scene);
  }

  function go(delta) {
    const next = Math.max(0, Math.min(index + delta, property().scenes.length - 1));
    if (next === index) return;
    index = next;
    render();
  }

  addEventListener("keydown", (event) => {
    // Preserve native keyboard behavior for buttons, links, fields and the open dialog.
    if (compactLayout() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
    if (event.target?.closest?.("button, a, input, textarea, select, summary, [contenteditable], [role='button'], [role='link'], [role='textbox']")) return;
    if (app.querySelector("#explain")?.open) return;
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      go(1);
    } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) {
      event.preventDefault();
      go(-1);
    }
  });

  addEventListener("wheel", (event) => {
    // Trackpad pinch produces Ctrl+wheel; do not cancel native browser zoom.
    if (compactLayout() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (app.querySelector("#explain")?.open || event.target?.closest?.("dialog, .scene-nav")) return;
    const now = Date.now();
    if (Math.abs(event.deltaY) < 24 || now - lastWheel < 700) return;
    event.preventDefault();
    lastWheel = now;
    go(event.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  // Let visitors drag the scrollable scene index without triggering scene changes.
  // Buttons, links and dialog controls retain their native touch behavior.
  function isTouchControl(target) {
    return !!target?.closest?.(".scene-nav, .property-switch, .controls, .concept-cta, dialog, button, a, input, select, textarea, [contenteditable]");
  }

  addEventListener("touchstart", (event) => {
    if (compactLayout() || (event.touches?.length ?? 1) > 1 || (event.changedTouches?.length ?? 1) > 1 ||
        app.querySelector("#explain")?.open || isTouchControl(event.target)) {
      touchStart = null;
      return;
    }
    const touch = event.changedTouches?.[0];
    touchStart = touch ? { x: touch.clientX, y: touch.clientY, id: touch.identifier } : null;
  }, { passive: true });

  addEventListener("touchend", (event) => {
    if (compactLayout() || (event.touches?.length ?? 0) > 0 || (event.changedTouches?.length ?? 1) > 1 ||
        app.querySelector("#explain")?.open || isTouchControl(event.target)) {
      touchStart = null;
      return;
    }
    if (!touchStart) return;
    const touch = event.changedTouches?.[0];
    if (!touch || touch.identifier !== touchStart.id) { touchStart = null; return; }
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(delta) >= 44) go(delta < 0 ? 1 : -1);
  }, { passive: true });

  addEventListener("touchcancel", () => { touchStart = null; }, { passive: true });

  addEventListener("hashchange", () => {
    index = sceneIndexFromHash();
    render();
  });

  reduced.addEventListener?.("change", render);
  render();
})();
