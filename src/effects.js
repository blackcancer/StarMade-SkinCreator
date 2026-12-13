import { context, surface, clone } from "./paint.js";
import { grow, difference } from "./regions.js";
import { bounds } from "./selection.js";

export const defaultEffects = {
  outline: "none",
  shadow: false,
  reflection: false,
  glow: false,
  tint: false,
  radius: 2,
  amount: 75,
  color: "#57d5ff",
};
export function validEffects(fx) {
  return (
    fx === undefined ||
    !!(
      fx &&
      ["inner", "outer", "none"].includes(fx.outline) &&
      Number.isInteger(fx.radius) &&
      fx.radius >= 1 &&
      fx.radius <= 12 &&
      Number.isInteger(fx.amount) &&
      fx.amount >= 0 &&
      fx.amount <= 100 &&
      /^#[a-f0-9]{6}$/i.test(fx.color) &&
      [fx.shadow, fx.reflection, fx.glow, fx.tint].every(
        (v) => typeof v === "boolean",
      )
    )
  );
}
function ink(source, color) {
  const result = clone(source),
    c = context(result);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = color;
  c.fillRect(0, 0, result.width, result.height);
  return result;
}
export function styled(source, fx) {
  const n = source.width,
    out = surface(n),
    dest = context(out);
  const { radius, color, amount } = fx;
  dest.globalAlpha = amount / 100;
  if (fx.reflection) {
    const box = bounds(source);
    if (box) {
      const base = box.top + box.height,
        mirror = surface(n),
        c = context(mirror);
      c.translate(0, base * 2);
      c.scale(1, -1);
      c.drawImage(source, 0, 0);
      c.resetTransform();
      const fade = c.createLinearGradient(0, base, 0, base + 2 * radius + 1);
      fade.addColorStop(0, "#000a");
      fade.addColorStop(1, "#0000");
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = fade;
      c.fillRect(0, 0, n, n);
      dest.drawImage(mirror, 0, 0);
    }
  }
  if (fx.shadow) dest.drawImage(ink(source, "black"), radius, radius);
  if (fx.glow) {
    dest.save();
    dest.shadowBlur = radius * 2;
    dest.shadowColor = color;
    dest.shadowOffsetX = n;
    dest.drawImage(source, -n, 0);
    dest.restore();
  }
  if (fx.outline === "outer")
    dest.drawImage(
      ink(difference(grow(source, radius, true), source), color),
      0,
      0,
    );
  dest.globalAlpha = 1;
  dest.drawImage(source, 0, 0);
  dest.globalAlpha = amount / 100;
  if (fx.tint) dest.drawImage(ink(source, color), 0, 0);
  if (fx.outline === "inner")
    dest.drawImage(
      ink(difference(source, grow(source, radius, false)), color),
      0,
      0,
    );
  return out;
}
