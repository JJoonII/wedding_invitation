/* 인트로: 고백에서 안고 돌기까지 네 장면이 화면을 가득 채우고, 숲 위에 손글씨가 써진 뒤 첫 화면으로 넘어간다.
   누르거나 밀면 바로 넘어간다. */
window.INTRO = (() => {
  const box = document.getElementById("intro"), root = document.documentElement, bar = document.querySelector("meta[name=theme-color]");
  const back = (performance.getEntriesByType("navigation")[0] || {}).type === "back_forward";
  if (!window.INVITE.intro || new URLSearchParams(location.search).get("intro") === "0" || back) { box.remove(); return { done: Promise.resolve() }; }

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;   // 휴대폰의 "동작 줄이기": 인트로는 그대로 나오고 천천히 커지는 움직임만 뺀다
  let open; const done = new Promise(r => open = r), paper = bar.content;
  const sc = box.firstElementChild, cv = document.createElement("canvas"), c = cv.getContext("2d"), mask = document.createElement("canvas"), m = mask.getContext("2d"), ink = document.createElement("canvas"), k = ink.getContext("2d");
  const clamp = v => Math.min(1, Math.max(0, v)), seg = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const img = (src, css = "") => { const i = new Image(); i.alt = ""; i.decoding = "async"; i.style.cssText = css; i.ok = i.decode ? (i.src = src, i.decode().then(() => 1, () => 1)) : new Promise(r => { i.onload = i.onerror = r; i.src = src; }); i.ok.then(() => i.up = true); return i; };
  root.classList.add("playing"); bar.content = "#0d1712"; history.scrollRestoration = "manual"; scrollTo(0, 0);

  /* 사진: 첫 장면 위에 사람이 있는 부분만 바꿔 끼워서 숲은 멈춰 있다 */
  const pics = [img("img/intro/b0.webp"), ...[1, 2, 3].map(i => img(`img/intro/b${i}.webp`, "left:10%;top:31.939%;width:83%;height:63.015%"))];
  pics[0].fetchPriority = "high"; sc.append(...pics); sc.insertAdjacentHTML("beforeend", "<i></i>"); box.append(cv);

  /* 손글씨: 글자 윤곽 안에서 펜이 지나간 만큼만 보인다. x 는 줄마다의 시작 위치, w 는 가장 긴 줄의 폭 (화면 폭 기준) */
  const L = window.PEN.map(l => ({ ...l, path: new Path2D(l.d) })), LAY = { w: .89, y: .195, x: [.05, .2], gap: 900, fat: 9 }, wide = Math.max(...L.map(l => l.box[2] - l.box[0]));
  const ways = L.flatMap((l, n) => l.s.map(s => { let len = 0; const p = []; for (let i = 0; i < s.length; i += 3) { if (i) len += Math.hypot(s[i] - s[i - 3], s[i + 1] - s[i - 2]); p.push([s[i], s[i + 1], s[i + 2], len]); } return { n, p, len: Math.max(len, 60) }; }));
  const total = ways.reduce((a, w) => a + w.len, 0); let drawn = 0, W, H, R;
  const place = (g, n) => { const s = W * LAY.w / wide; g.setTransform(R * s, 0, 0, R * s, R * (W * LAY.x[n] - L[n].box[0] * s), R * (H * LAY.y + n * LAY.gap * s)); };
  const show = () => { c.globalCompositeOperation = "copy"; c.drawImage(mask, 0, 0); c.globalCompositeOperation = "source-in"; c.drawImage(ink, 0, 0); };
  const size = () => {
    W = box.clientWidth; H = box.clientHeight; R = Math.min(devicePixelRatio || 1, 2.5);
    [cv, mask, ink].forEach(e => { e.width = Math.round(W * R); e.height = Math.round(H * R); }); drawn = 0;
    L.forEach((l, n) => { place(k, n); k.fillStyle = k.strokeStyle = "#fff"; k.lineJoin = "round"; k.lineWidth = LAY.fat * 2; k.fill(l.path); k.stroke(l.path); });
    show();
  };
  const write = q => {
    const to = q * total; if (to <= drawn) return; let at = 0; m.lineCap = m.lineJoin = "round"; m.strokeStyle = "#000";
    for (const w of ways) {
      const a = at, z = at + w.len; at = z; if (z <= drawn || a > to) continue; place(m, w.n); const f = w.p[w.p.length - 1][3] / w.len || 1;
      for (let i = 1; i < w.p.length; i++) {
        const u = w.p[i - 1], v = w.p[i], s = a + u[3] / f, e = a + v[3] / f; if (e < drawn || s > to) continue; const t = e > s ? Math.min(1, (to - s) / (e - s)) : 1;
        m.lineWidth = (u[2] + v[2]) * 1.38 + LAY.fat * 2 + 6; m.beginPath(); m.moveTo(u[0], u[1]); m.lineTo(u[0] + (v[0] - u[0]) * t + .01, u[1] + (v[1] - u[1]) * t); m.stroke();
      }
    }
    drawn = to; show();
  };

  /* 시간표 (초). 사진은 미리 아주 옅게(.004) 그려 두어야 바뀌는 순간 끊기지 않는다 */
  const cut = [1.25, 2.4, 3.45], END = 4.9, need = t => t > cut[2] - .1 ? 3 : t > cut[1] - .1 ? 2 : t > cut[0] - .1 ? 1 : 0;
  const draw = t => {
    write(clamp((t - .25) / 3.3)); cv.style.opacity = 1 - seg(t, 4.5, END);
    sc.style.transform = `scale(${(still ? 1.04 : 1 + .08 * clamp(t / 5.7)).toFixed(5)})`; pics[0].style.opacity = Math.max(.004, seg(t, .05, .8));
    cut.forEach((x, i) => pics[i + 1].style.opacity = i < 2 && t > cut[i + 1] + .65 ? 0 : Math.max(.004, seg(t, x, x + .6)));
  };

  let t = 0, last, born, calm = 0, over = false, held = 0;
  const finish = () => { if (over) return; over = true; scrollTo(0, 0); bar.content = paper; box.classList.add("bye"); root.classList.remove("playing"); open(); setTimeout(() => box.remove(), 900); };
  const frame = now => {
    if (!box.isConnected) return;
    if (calm >= 0) { // 막 열려서 바쁜 동안은 어두운 화면에서 기다렸다가, 화면이 매끄러워지면 시작한다 (길어도 0.8초)
      born ??= now; calm = now - (last ?? now) < 42 ? calm + 1 : 0; last = now; if ((calm > 5 && now - born > 200) || now - born > 800) calm = -1; draw(0); return requestAnimationFrame(frame);
    }
    const d = Math.max(0, Math.min(.05, (now - (last ?? now)) / 1000)); last = now; const n = pics[need(t + d)];
    if (n.up || held > 4) { t += d; held = 0; } else held += d; // 사진이 늦으면 그 장면 앞에서 잠깐 기다린다
    draw(t); if (t >= END) finish(); requestAnimationFrame(frame);
  };
  try { // 첫 사진을 받으면 시작. 6초 안에 못 받으면 인트로 없이 바로 연다
    Promise.race([pics[0].ok, new Promise(r => setTimeout(r, 6000))]).then(() => { if (over) return; if (!pics[0].naturalWidth) return finish(); size(); draw(0); addEventListener("resize", size); requestAnimationFrame(frame); }).catch(finish);
    // 누르거나 밀면 넘어간다. 막 열렸을 때 손가락이 스친 것(0.6초 안, 24px 이하)은 세지 않는다
    const from = performance.now(), skip = () => performance.now() - from > 600 && finish(); let y0 = 0, x0 = 0;
    box.addEventListener("click", skip); addEventListener("keydown", skip); box.addEventListener("wheel", v => { v.preventDefault(); skip(); }, { passive: false });
    box.addEventListener("touchstart", v => { x0 = v.touches[0].clientX; y0 = v.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchmove", v => { v.preventDefault(); if (Math.hypot(v.touches[0].clientX - x0, v.touches[0].clientY - y0) > 24) skip(); }, { passive: false });
    const guard = () => document.hidden ? document.addEventListener("visibilitychange", () => setTimeout(guard, 14000), { once: true }) : finish(); setTimeout(guard, 14000);   // 만일을 위한 안전장치. 뒤에서 열린 탭은 보일 때부터 센다
  } catch { finish(); }
  return { done };
})();
