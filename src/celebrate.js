// Bright theme only: a small confetti pop where you tapped when you mark a chapter or message read,
// and a bigger one (with a short banner) when that finishes today's reading in a plan.
// Nothing here nags or reminds: it only answers something you just did.
const COLORS = ['#58cc02', '#ffc800', '#1cb0f6', '#ff4b4b', '#ce82ff', '#ff9600'];
const WORDS = ['Nice!', 'Well done!', 'Amen!', 'Great!', 'Keep going!'];
const PRAISE = ['Hallelujah!', 'Praise the Lord!', 'Thank You, Lord!', 'Glory to God!', 'Amen! Hallelujah!', 'Praise the Lord!'];
// Each tap alternates a praise word with one of the usual words, shuffled so the same one doesn't come twice in a row.
const bags = new Map();
function pick(list) {
  let b = bags.get(list);
  if (!b || !b.length) {
    const last = b?.last;
    b = [...new Set(list)].sort(() => Math.random() - 0.5);
    if (b[0] === last && b.length > 1) b.push(b.shift());
    bags.set(list, b);
  }
  const w = b.shift();
  b.last = w;
  return w;
}
let praiseTurn = true;
const nextWord = () => pick((praiseTurn = !praiseTurn) ? WORDS : PRAISE);
let lastTap = { x: innerWidth / 2, y: innerHeight / 2, t: 0 };
addEventListener('pointerdown', (e) => { lastTap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, { capture: true, passive: true });

const on = () => document.documentElement.dataset.theme === 'bright';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function burst(x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = 'joy-bit';
    const c = COLORS[i % COLORS.length];
    const s = 6 + Math.random() * 6;
    p.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s * (Math.random() < 0.5 ? 1 : 1.8)}px;background:${c};border-radius:${Math.random() < 0.4 ? '50%' : '2px'}`;
    document.body.append(p);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * spread;
    const v = 70 + Math.random() * 110;
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v;
    const r = (Math.random() - 0.5) * 720;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${r / 2}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(calc(-50% + ${dx * 1.2}px), calc(-50% + ${dy + 140}px)) scale(.9) rotate(${r}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
function word(x, y, text, big) {
  const w = document.createElement('div');
  w.className = 'joy-word' + (big ? ' big' : '');
  w.textContent = text;
  w.style.top = y + 'px';
  document.body.append(w);
  const half = w.offsetWidth / 2 + 10; // keep longer words like "Praise the Lord!" fully on screen
  w.style.left = Math.min(Math.max(x, half), innerWidth - half) + 'px';
  w.animate([
    { transform: 'translate(-50%,-30%) scale(.5)', opacity: 0 },
    { transform: 'translate(-50%,-120%) scale(1.08)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%,-130%) scale(1)', opacity: 1, offset: 0.75 },
    { transform: 'translate(-50%,-170%) scale(.96)', opacity: 0 },
  ], { duration: big ? 1900 : 1200, easing: 'ease-out' }).onfinish = () => w.remove();
}

let lastCheer = 0;
addEventListener('reading-marked', () => {
  if (!on() || Date.now() - lastTap.t > 1500) return; // only right after your own tap
  setTimeout(() => {
    if (Date.now() - lastCheer < 400) return; // the plan-day cheer already went off
    lastCheer = Date.now();
    navigator.vibrate?.(12);
    if (calm()) return;
    burst(lastTap.x, lastTap.y, 18, Math.PI * 1.1);
    word(lastTap.x, lastTap.y - 18, nextWord());
  }, 0);
});
addEventListener('plan-day-done', () => {
  if (!on()) return;
  lastCheer = Date.now();
  navigator.vibrate?.([12, 60, 18]);
  if (calm()) return;
  const y = innerHeight * 0.62;
  burst(innerWidth * 0.25, y, 22, Math.PI * 0.9);
  burst(innerWidth * 0.75, y, 22, Math.PI * 0.9);
  setTimeout(() => burst(innerWidth / 2, y - 40, 26, Math.PI * 1.3), 160);
  word(innerWidth / 2, innerHeight * 0.45, 'Today’s reading done!', true);
  setTimeout(() => word(innerWidth / 2, innerHeight * 0.45 + 64, pick(PRAISE)), 450);
});
