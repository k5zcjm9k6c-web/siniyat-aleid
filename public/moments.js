/* Copy Button, Paper Plane, Like Burst and Odometer adapted from UI Moments (https://github.com/guanmo-ai/ui-moments)

MIT License

Copyright (c) 2026 guanmo-ai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const calm = matchMedia("(prefers-reduced-motion:reduce)");
export const motion = () => !calm.matches;
export const COPY = `<span class="icon" aria-hidden="true"><svg class="clip" viewBox="0 0 20 20"><rect x="6.5" y="6.500" width="10" height="10" rx="2.5"/><path d="M13.5 6.5V5A1.5 1.5 0 0 0 12 3.500H5A1.5 1.5 0 0 0 3.5 5v7A1.5 1.5 0 0 0 5 13.500h1.5"/></svg><svg class="check" viewBox="0 0 20 20"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg></span>`;
export const PLANE = `<span class="plane" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M2.500 2.500 11 11M2.500 2.500l5 15 3.500-6.500 6.500-3.500-15-5Z"/></svg></span>`;

export async function copy(button, text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = document.createElement("textarea");
    t.value = text; (button.closest("dialog") || document.body).append(t); t.select();
    const ok = document.execCommand("copy"); t.remove();
    if (!ok) return false;
  }
  button.dataset.done = "";
  setTimeout(() => delete button.dataset.done, 1600);
  return true;
}
export async function fly(button) {
  const p = button.querySelector(".plane");
  if (!p || !motion()) return;
  await p.animate([{ transform: "none", opacity: 1 }, { transform: "translate(4px,3px) rotate(-8deg)", opacity: 1, offset: 0.2 }, { transform: "translate(-70px,-46px) rotate(14deg) scale(.5)", opacity: 0 }], { duration: 520, easing: "cubic-bezier(.5,0,.75,0)" }).finished.catch(() => {});
}
const COLORS = ["#E8558A", "#F2BE4E", "#F9A8C4", "#CDB9F2", "#FFFFFF"];
// Eid confetti over everything, dialogs included.
export function party(n = 70) {
  if (!motion() || document.hidden) return;
  const box = document.createElement("div");
  box.className = "party";
  document.body.append(box);
  try { box.popover = "manual"; box.showPopover(); } catch {}
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i"), drift = (Math.random() - 0.5) * 160, spin = 360 + Math.random() * 720;
    s.className = "bit b" + (i % 3); s.style.left = Math.random() * 100 + "%"; s.style.background = COLORS[i % 5];
    box.append(s);
    s.animate([{ transform: "translateY(-8vh) rotate(0)" }, { transform: `translate(${drift}px,108vh) rotate(${spin}deg)` }], { duration: 1900 + Math.random() * 1900, delay: Math.random() * 700, easing: "cubic-bezier(.3,.2,.6,1)", fill: "both" });
  }
  setTimeout(() => box.remove(), 4700);
}
export function burst(host, x, y, n = 10, far = 70) {
  if (!motion()) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.className = "spark"; s.style.left = x; s.style.top = y; s.style.background = COLORS[i % 5];
    host.append(s);
    const a = (i / n) * Math.PI * 2 + 0.2, d = far * (i % 2 ? 0.75 : 1);
    s.animate([{ transform: "translate(-50%,-50%)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 750, easing: "cubic-bezier(.15,.75,.3,1)", fill: "forwards" }).onfinish = () => s.remove();
  }
}
// Rolls only the digits that changed.
export function digits(el, value) {
  const s = String(value).padStart(2, "0");
  if (el.dataset.v === s) return;
  const first = !el.dataset.v;
  el.dataset.v = s;
  while (el.children.length > s.length) el.lastChild.remove();
  while (el.children.length < s.length) el.append(document.createElement("span"));
  [...s].forEach((d, i) => {
    const cell = el.children[i], old = cell.lastElementChild;
    if (old?.textContent === d) return;
    const n = document.createElement("i");
    n.textContent = d;
    cell.replaceChildren(...(old ? [old] : []), n);
    if (first || !old || !motion() || document.hidden) return cell.replaceChildren(n);
    const o = { duration: 380, easing: "cubic-bezier(.2,.9,.3,1.12)" };
    n.animate([{ transform: "translateY(-100%)" }, { transform: "none" }], o);
    old.animate([{ transform: "none" }, { transform: "translateY(100%)" }], o).onfinish = () => old.remove();
  });
}
