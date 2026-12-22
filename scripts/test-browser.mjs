#!/usr/bin/env node
// Real Chromium smoke test of the canonical two-property concept engine.
// Requires: npm install --no-save --no-package-lock playwright && npx playwright install chromium
// Tests controls and truth boundaries, NOT production-image approval, sending email or public staging.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const root = process.env.CINEMA_QA_URL || "http://127.0.0.1:8765";
const cases = [
  { id: "17-ocean", start: "arrival", last: "private-viewing", other: "columbus-01" },
  { id: "columbus-01", start: "exterior", last: "private-showing", other: "17-ocean" },
];
const browser = await chromium.launch({ headless: true });
let checked = 0;

async function runOne({ id, start, last, other }, mobileWidth = null) {
  const mobile = mobileWidth !== null;
  const context = await browser.newContext({
    viewport: mobile ? { width: mobileWidth, height: 844 } : { width: 1280, height: 800 },
    isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const entry = root + "/prototype/?property=" + id + "#" + start;
  try {
    const response = await page.goto(entry, { waitUntil: "domcontentloaded" });
    assert.equal(response?.status(), 200, id + ": document HTTP status");
    await page.locator(".stage").waitFor();
    // A stable, dedicated status announces only the selected scene, not
    // the entire re-created #app tree on every keyboard/swipe action.
    const announcement = page.locator("#scene-announcement");
    assert.equal(await announcement.count(), 1, "one stable live region");
    assert.equal(await page.locator("#app").getAttribute("aria-live"), null,
      "whole interactive app must not be an aria-live region");
    assert.equal(await announcement.getAttribute("role"), "status");
    assert.equal(await announcement.getAttribute("aria-live"), "polite");
    assert.deepEqual(await announcement.evaluate((el) => { const s = getComputedStyle(el); return [s.width, s.height, s.overflow]; }),
      ["1px", "1px", "hidden"], "status is visually hidden but remains accessible");
    assert.match(await announcement.textContent(), /Scene 1 of 10:/,
      "initial scene has a concise semantic announcement");
    assert.equal(await page.locator("nav.scene-nav button").count(), 10, id + ": 10 scenes");
    assert.equal(await page.locator('nav.scene-nav button[aria-current="step"]').count(), 1,
      id + ": exactly one scene is announced as current");
    assert.equal(await page.locator('nav.scene-nav button[aria-current="step"]').getAttribute("data-scene"), "0");
    assert.match(await page.locator(".disclosure").innerText(), /CONCEPT PROPERTY.*Not an active real-estate listing/i);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex,nofollow");
    assert.equal(new URL(page.url()).hash, "#" + start);

    // A visitor arriving at ANY scene can understand the demo and reach an
    // honest service-only enquiry without first completing all ten scenes.
    const overview = page.locator('[data-action="overview"]');
    assert.equal(await overview.count(), 1, "one persistent concept information route");
    assert.match(await overview.getAttribute("aria-label"), /concept properties and contact Zorba/i);
    const overviewBox = await overview.boundingBox();
    assert.ok(overviewBox && overviewBox.width >= 44 && overviewBox.height >= 44,
      "information / contact control has a 44px minimum touch target");
    assert.ok(overviewBox.x >= 0 && overviewBox.x + overviewBox.width <= (mobile ? mobileWidth : 1280),
      "information / contact control fits the visible viewport");
    await overview.click();
    assert.equal(await page.locator("#explain").evaluate((el) => el.open), true,
      "information and enquiry dialog opens from first scene");
    assert.equal(await page.locator("#explain a.contact-action").getAttribute("href"),
      "mailto:zgrashin@gmail.com?subject=Cinematic%20Listings%20demo%20inquiry");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#explain").evaluate((el) => el.open), false,
      "native Escape dismisses information dialog");
    assert.equal(new URL(page.url()).hash, "#" + start,
      "opening information never changes the selected scene");

    // Actual button-driven navigation in Chromium, preserving focus after DOM replacement.
    const next = page.locator('[data-action="next"]');
    await next.focus();
    await page.keyboard.press("Enter");
    assert.notEqual(new URL(page.url()).hash, "#" + start, "next button changed scene");
    assert.match(await announcement.textContent(), /Scene 2 of 10:/,
      "keyboard navigation updates one concise scene status");
    assert.equal(await page.locator('nav.scene-nav button[aria-current="step"]').getAttribute("data-scene"), "1",
      id + ": current scene announcement follows keyboard navigation");
    assert.equal(await page.locator('[data-action="next"]').evaluate((el) => document.activeElement === el),
      true, "next button retains focus after scene render");

    // Shared links can be mistyped or corrupted. A malformed percent escape
    // previously crashed scene parsing and left a cold visitor with no page.
    for (const fragment of ["#%E0%A4%A", "#unknown-scene"]) {
      await page.goto(root + "/prototype/?property=" + id + fragment, { waitUntil: "domcontentloaded" });
      await page.locator(".stage").waitFor();
      assert.equal(new URL(page.url()).hash, "#" + start,
        id + ": invalid deep link recovers to the first scene");
    }

    // Direct hashed links are independently loadable without authentication.
    await page.goto(root + "/prototype/?property=" + id + "#" + last, { waitUntil: "domcontentloaded" });
    await page.locator('[data-action="explain"]').waitFor();
    assert.equal(new URL(page.url()).hash, "#" + last);
    assert.match(await page.locator(".disclosure").innerText(), /Not an active real-estate listing/i);
    await page.locator('[data-action="explain"]').click();
    assert.equal(await page.locator("#explain").evaluate((el) => el.open), true, "dialog opens");
    const contact = page.locator("#explain a.contact-action");
    assert.equal(await contact.count(), 1, "one service-only enquiry CTA");
    assert.equal(await contact.getAttribute("href"),
      "mailto:zgrashin@gmail.com?subject=Cinematic%20Listings%20demo%20inquiry");
    assert.match(await page.locator("#explain").innerText(), /demo inquiry goes to Zorba, not a real-estate agent/i);
    const modalHash = new URL(page.url()).hash;
    await page.keyboard.press("ArrowLeft");
    assert.equal(new URL(page.url()).hash, modalHash, "modal blocks background scene arrow");
    await page.locator('#explain [data-action="close"]').click();
    assert.equal(await page.locator("#explain").evaluate((el) => el.open), false, "dialog closes");

    // Property switch uses the same engine, and cannot accidentally retain the old hash.
    await page.locator('[data-property="' + other + '"]').click();
    assert.equal(new URL(page.url()).searchParams.get("property"), other, "switch updates query");
    assert.notEqual(new URL(page.url()).hash, "#" + last, "switch returns to first scene");
    assert.equal(await page.locator('[data-property="' + other + '"]').getAttribute("aria-pressed"), "true");
    assert.match(await announcement.textContent(), /Scene 1 of 10:/,
      "property switching resets live status to the first scene");
    assert.match(await announcement.textContent(), other === "columbus-01" ? /COLUMBUS 01/ : /17 OCEAN/,
      "live status identifies the newly selected property");
    assert.equal(await page.locator('nav.scene-nav button[aria-current="step"]').getAttribute("data-scene"), "0",
      id + ": switching properties announces the first scene as current");

    if (mobile) {
      const nav = page.locator(".scene-nav");
      assert.equal(await nav.evaluate((el) => getComputedStyle(el).overflowX), "auto",
        "mobile scene index is scrollable");
      const box = await page.locator(".scene-nav button").first().boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44, "mobile scene control >=44px");
      const controls = await page.locator('[data-action="next"]').boundingBox();
      assert.ok(controls && controls.height >= 44, "mobile next target >=44px");
    }
    assert.deepEqual(errors, [], "no uncaught browser JavaScript errors");
    checked++;
    console.log("PASS Chromium " + id + " / " + (mobile ? mobileWidth + "px touch" : "1280px desktop") +
      ": deep link, 10 scenes, navigation/focus, disclosure, dialog, service CTA, switch" +
      (mobile ? ", tap sizing" : ""));
  } finally {
    await context.close();
  }
}


async function runCompact(item, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  try {
    await page.goto(root + "/prototype/?property=" + item.id + "#" + item.last, { waitUntil: "domcontentloaded" });
    const cta = page.locator('[data-action="explain"]');
    await cta.waitFor();
    const layout = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const topbar = box(".topbar"), copy = box(".copy"), nav = box(".scene-nav"), controls = box(".controls");
      return {
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        topbarBottom: topbar.bottom, copyTop: copy.top, copyBottom: copy.bottom,
        navTop: nav.top, navBottom: nav.bottom, controlsTop: controls.top,
        copyPosition: getComputedStyle(document.querySelector(".copy")).position,
        bodyOverflow: getComputedStyle(document.body).overflowY,
      };
    });
    assert.equal(layout.copyPosition, "relative", "compact scene content uses normal flow");
    assert.equal(layout.bodyOverflow, "auto", "native vertical scrolling enabled");
    assert.ok(layout.scrollWidth <= viewport.width + 1, "no document-level horizontal overflow");
    assert.ok(layout.copyTop >= layout.topbarBottom && layout.navTop >= layout.copyBottom && layout.controlsTop >= layout.navBottom,
      "header, copy/disclosure, scene index and controls do not overlap");
    const originalHash = new URL(page.url()).hash;
    await page.locator(".stage").focus();
    await page.keyboard.press("PageUp");
    assert.equal(new URL(page.url()).hash, originalHash, "native scroll key must not change scene");
    // A negative wheel delta from the last scene would navigate backward in the normal cinematic layout.
    const wheel = await page.locator(".copy").evaluate(el => {
      const event = new WheelEvent("wheel", { deltaY: -100, bubbles: true, cancelable: true });
      el.dispatchEvent(event);
      return event.defaultPrevented;
    });
    assert.equal(wheel, false, "compact wheel remains native");
    assert.equal(new URL(page.url()).hash, originalHash, "compact wheel leaves selected scene unchanged");
    await cta.scrollIntoViewIfNeeded();
    await cta.click();
    assert.equal(await page.locator("#explain").evaluate(el => el.open), true, "final CTA remains reachable");
    await page.keyboard.press("Escape");
    await page.locator('[data-action="prev"]').click();
    assert.notEqual(new URL(page.url()).hash, originalHash, "explicit scene controls remain functional");
    checked++;
    console.log("PASS Chromium compact " + item.id + " / " + viewport.width + "x" + viewport.height);
  } finally { await context.close(); }
}

try {
  for (const item of cases) {
    await runOne(item);
    for (const width of [390, 430]) await runOne(item, width);
    for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 640, height: 400 }]) await runCompact(item, viewport);
  }
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  try {
    await page.goto(root + "/prototype/?property=17-ocean#arrival", { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator(".shell.reduced").count(), 1, "reduced-motion class applied");
    checked++;
    console.log("PASS Chromium reduced-motion preference");
  } finally {
    await context.close();
  }
  console.log("CHROMIUM ENGINE QA: PASS (" + checked + " actual browser scenarios).");
  console.log("RELEASE HOLD: media continuity, mail delivery, actual public staging and human approval are NOT tested.");
} finally {
  await browser.close();
}
