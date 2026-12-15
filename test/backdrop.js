import assert from "node:assert/strict";

export async function backdrop(page) {
  await page.click("#solid");
  await page.click("#sceneTab");
  await page.selectOption("#motionScale", "0.5");
  await page.selectOption("#lighting", "isanth");
  const results = await page.evaluate(async () => {
    const $ = (id) => document.getElementById(id);
    const canvas = $("model"),
      gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const copy = gl.copyTexSubImage2D;
    let copies = 0;
    gl.copyTexSubImage2D = function (...args) {
      copies++;
      return copy.apply(this, args);
    };
    const frames = async (count) => {
      for (let i = 0; i < count; i++)
        await new Promise((resolve) => requestAnimationFrame(resolve));
    };
    const pixels = () => {
      const data = new Uint8Array(canvas.width * canvas.height * 4);
      gl.readPixels(
        0,
        0,
        canvas.width,
        canvas.height,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        data,
      );
      return data;
    };
    const difference = (a, b) =>
      a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
    const change = (id, value) => {
      $(id).value = value;
      $(id).dispatchEvent(new Event("change"));
    };
    const samples = [];
    // Sample in the frame that renders the pose, before browser compositing.
    try {
      // Two brush previews should reuse the static cabin, then a change
      // of lighting must discard it before the next brush preview.
      const rect = canvas.getBoundingClientRect();
      const hover = (dx) => {
        canvas.dispatchEvent(
          new PointerEvent("pointermove", {
            clientX: rect.left + rect.width / 2 + dx,
            clientY: rect.top + rect.height / 2,
          }),
        );
        return pixels();
      };
      const firstHover = hover(-12);
      const nextHover = hover(12);
      const hoverCopies = copies;
      $("power").dispatchEvent(new Event("input"));
      const hoverError = difference(nextHover, pixels());
      hover(0);
      const recaptured = copies;
      canvas.dispatchEvent(new PointerEvent("pointerleave"));
      change("animation", "StandWalkN");
      await frames(4);
      for (const room of ["isanth", "outpost"]) {
        copies = 0;
        change("lighting", room);
        await frames(3);
        const first = pixels();
        await frames(3);
        const last = pixels();
        const count = copies;
        $("power").dispatchEvent(new Event("input"));
        samples.push({
          count,
          motion: difference(first, last),
          error: difference(last, pixels()),
        });
      }
      copies = 0;
      await frames(3);
      change("motionScale", "0.75");
      await frames(3);
      const resized = pixels();
      $("power").dispatchEvent(new Event("input"));
      const resizeError = difference(resized, pixels());
      const refreshed = copies;
      copies = 0;
      $("spin").click();
      await frames(3);
      $("spin").click();
      $("shadows").click();
      await frames(3);
      $("shadows").click();
      return {
        hoverCopies,
        hoverError,
        recaptured,
        brushMoved: difference(firstHover, nextHover),
        samples,
        refreshed,
        resizeError,
        bypass: copies,
        error: gl.getError(),
      };
    } finally {
      gl.copyTexSubImage2D = copy;
      $("playing").click();
      change("lighting", "studio");
      change("motionScale", "1");
    }
  });
  console.log("Animated scenery", results);
  assert.equal(results.error, 0);
  assert.equal(results.hoverCopies, 1);
  assert.equal(results.recaptured, 2);
  assert.ok(results.brushMoved > 0);
  assert.ok(results.hoverError < 0.5);
  assert.equal(results.refreshed, 2);
  assert.ok(results.resizeError < 0.5);
  assert.equal(results.bypass, 0);
  for (const sample of results.samples) {
    assert.equal(sample.count, 1);
    assert.ok(sample.motion > 0);
    assert.ok(sample.error < 0.5);
  }
}
