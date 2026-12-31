(() => {
  const D = window.INVITE, $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 내용 채우기 */
  $("say").textContent = D.say;
  const v = D.venue, q = encodeURIComponent(v.search);
  $("vn").textContent = `${v.name} ${v.hall}`; $("va").textContent = v.addr; $("vt").textContent = v.tel; $("vt").href = "tel:" + v.tel.replace(/\D/g, "");
  $("apps").innerHTML = `<a class="btn" href="https://map.kakao.com/link/search/${q}" target="_blank" rel="noopener">카카오맵</a><a class="btn" href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">네이버지도</a><a class="btn" href="tmap://search?name=${q}" id="tmap">티맵</a>`;
  $("cal").innerHTML = [..."일월화수목금토"].map(d => `<b>${d}</b>`).join("") + "<i></i>" + Array.from({ length: 28 }, (_, i) => i === 13 ? "<em>14</em>" : `<span>${i + 1}</span>`).join("");
  const T = Date.parse(D.date), day = t => Math.floor((t + 324e5) / 864e5), togo = day(T) - day(Date.now());
  $("dday").innerHTML = togo > 0 ? `현준, 지원의 결혼식이 <b>${togo}일</b> 남았습니다` : togo === 0 ? "오늘, 현준과 지원이 결혼합니다" : "";
  const clock = () => { const s = Math.floor((T - Date.now()) / 1000); if (s <= 0) return $("left").remove(); $("left").innerHTML = [[s / 86400, "일"], [s / 3600 % 24, "시간"], [s / 60 % 60, "분"], [s % 60, "초"]].map(([n, u]) => `<span><b>${Math.floor(n)}</b>${u}</span>`).join(""); setTimeout(clock, 1000 - Date.now() % 1000); };
  clock();
  $("folds").innerHTML = [["groom", "신랑측"], ["bride", "신부측"]].map(([k, t]) => `<div class="fold"><button aria-expanded="false">${t}</button><div><ul>${D.accounts[k].map(a => `<li><span>${a.who}${a.role ? ` <small>(${a.role})</small>` : ""}<span>${a.bank} ${a.num}</span></span><button class="copy" data-n="${a.bank} ${a.num}">복사</button></li>`).join("")}</ul></div></div>`).join("");

  /* 알림, 복사, 공유 */
  let tt; const toast = m => { const t = $("toast"); t.innerHTML = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2300); };
  const copy = async (s, m) => { try { await navigator.clipboard.writeText(s); } catch { const a = document.createElement("textarea"); a.value = s; a.style.cssText = "position:fixed;top:0;opacity:0"; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } toast(m); };
  $("folds").onclick = e => { const c = e.target.closest(".copy"), b = e.target.closest(".fold>button"); if (c) copy(c.dataset.n, "계좌번호를 복사했습니다."); else if (b) b.setAttribute("aria-expanded", b.parentElement.classList.toggle("open")); };
  $("tmap").onclick = () => setTimeout(() => { if (!document.hidden) toast("티맵 앱이 열리지 않으면<br>카카오맵이나 네이버지도를 이용해 주세요."); }, 1600);
  $("share").onclick = async () => { const l = location.href.split("#")[0]; if (navigator.share) { try { await navigator.share({ title: document.title, text: document.querySelector("meta[name=description]").content, url: l }); return; } catch (e) { if (e.name === "AbortError") return; } } copy(l, "청첩장 링크를 복사했습니다."); };

  /* 갤러리: 9장만 보이다가 "더 보기"로 모두 */
  const A = D.photos, FEW = 9, grid = $("grid"), more = $("more");
  grid.innerHTML = A.map((n, i) => `<button aria-label="${i + 1}번째 사진 크게 보기"${i < FEW ? "" : " hidden"}><img ${i < FEW ? 'loading="lazy"' : ""} decoding="async" ${i < FEW ? "" : "data-"}src="img/${n}t.webp" alt=""></button>`).join("");
  const cells = [...grid.children]; cells.forEach((b, i) => b.onclick = () => open(i)); if (A.length <= FEW) more.remove();
  more.onclick = () => {
    const on = more.getAttribute("aria-expanded") !== "true"; more.setAttribute("aria-expanded", on); more.lastChild.textContent = on ? "접기" : "더 보기";
    cells.slice(FEW).forEach((b, i) => { const p = b.firstChild; if (p.dataset.src) { p.src = p.dataset.src; delete p.dataset.src; } b.hidden = !on; if (on && !calm) b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 60 * (i / 3 | 0), fill: "backwards", easing: "ease-out" }); });
    if (!on) grid.scrollIntoView({ block: "end", behavior: "instant" });
  };

  /* 크게 보기: 옆으로 밀어서 넘긴다. 휴대폰의 뒤로 가기로도 닫힌다 */
  const V = $("viewer"), reel = $("reel"); let at = 0, from;
  reel.innerHTML = A.map((n, i) => `<figure><img alt="사진 ${i + 1}" draggable="false"></figure>`).join(""); const slides = all("img", reel);
  const mark = i => { at = i; $("num").textContent = `${i + 1} / ${A.length}`; [i, i + 1, i - 1].forEach(j => { if (slides[j] && !slides[j].src) slides[j].src = `img/${A[j]}.webp`; }); };
  const go = (i, how = "smooth") => { i = (i + A.length) % A.length; mark(i); reel.scrollTo({ left: i * reel.clientWidth, behavior: calm || Math.abs(i * reel.clientWidth - reel.scrollLeft) > reel.clientWidth * 1.5 ? "instant" : how }); };
  const open = i => { from = document.activeElement; V.classList.add("on"); document.documentElement.style.overflow = "hidden"; go(i, "instant"); V.querySelector(".x").focus({ preventScroll: true }); history.pushState({ photo: 1 }, ""); };
  const hide = () => { if (!V.classList.contains("on")) return; V.classList.remove("on"); document.documentElement.style.overflow = ""; from && from.focus({ preventScroll: true }); };
  const close = () => { hide(); if (history.state && history.state.photo) history.back(); };
  addEventListener("popstate", hide);
  reel.addEventListener("scroll", () => { const i = Math.round(reel.scrollLeft / reel.clientWidth); if (i !== at && V.classList.contains("on") && Math.abs(reel.scrollLeft / reel.clientWidth - i) < .3) mark(i); }, { passive: true });
  addEventListener("resize", () => V.classList.contains("on") && go(at, "instant"));
  V.querySelector(".x").onclick = close; V.querySelector(".p").onclick = () => go(at - 1); V.querySelector(".n").onclick = () => go(at + 1);
  addEventListener("keydown", e => { if (!V.classList.contains("on")) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); } if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); } if (e.key === "Tab") { const b = all("button", V), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } });

  /* 달려가 안기는 장면: 스크롤하면 사진이 화면을 채우고, 달려가 안기고, 흐려지며 사라지면 갤러리가 올라온다 */
  const walk = $("walk"), stage = $("stage"), film = $("film"), run = $("run"), gap = $("gap"), cues = all(".cue", stage), N = 5, RW = 900, RH = 1726;   // 장면 수, 장면 크기
  const span = (v, a, b) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
  {
    let F = [], mist, shown = -1, cur = null, busy = false;
    const load = () => { run.innerHTML = Array.from({ length: N }, (_, i) => `<img decoding="async" src="img/run/${i}.webp" alt="">`).join("") + '<img class="mist" src="img/run/mist.webp" alt="">'; F = [...run.children]; mist = F.pop(); F.forEach(e => e.onload = ask); ask(); };
    const tick = () => {
      busy = false; const at = walk.getBoundingClientRect().top; if (at > innerHeight) return;
      const W = stage.offsetWidth, H = stage.offsetHeight, len = gap.offsetHeight - H, goal = -at;
      cur = cur === null || Math.abs(goal - cur) > H * 1.5 ? goal : cur + (goal - cur) * .24; if (Math.abs(goal - cur) > .5) ask(); else cur = goal;
      const p = cur / len, g = span(p, 0, .28), out = span(cur - len, -H * .1, H * .42);
      const cue = 1 - span(p, .42, .54); cues.forEach(e => e.style.opacity = cue);   // 안내 글은 달리기 시작하면 사라진다
      film.style.visibility = out >= 1 ? "hidden" : ""; if (out >= 1) return;
      film.style.opacity = 1 - out; if (mist) mist.style.opacity = Math.max(.004, span(cur - len, -H * .2, H * .12));   // 먼저 부옇게 흐려지고, 이어서 사라진다
      const s = Math.max(W / RW, H / RH), iw = RW * s, ih = RH * s, z = calm ? 1 : 1.09 - .09 * g;   // "동작 줄이기"에서는 커지고 작아지는 움직임만 뺀다
      film.style.clipPath = g >= 1 ? "none" : `inset(${15 * (1 - g)}% ${19 * (1 - g)}% ${18 * (1 - g)}%)`;
      run.style.width = iw + "px"; run.style.height = ih + "px"; run.style.transform = `translate(${((W - iw) * .66 - iw * .5 * (z - 1)).toFixed(2)}px,${((H - ih) * .6 - ih * .62 * (z - 1)).toFixed(2)}px) scale(${z.toFixed(5)})`;
      let f = Math.min(N - 1, Math.max(0, Math.floor((p - .3) / .105))); while (f > 0 && F.length && !F[f].naturalWidth) f--;   // 아직 안 받은 장면은 바로 앞 장면으로
      if (F.length && f !== shown) { shown = f; F.forEach((e, i) => e.classList.toggle("on", i <= f)); }   // 앞 장면을 깔아 둔 채 다음 장면이 떠오른다
    };
    const ask = () => { if (!busy) { busy = true; requestAnimationFrame(tick); } };
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "250% 0px" }).observe(walk);
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  }

  /* 보이면 나타남 */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  const start = () => requestAnimationFrame(() => { all(".r,.see").forEach(e => io.observe(e)); });
  Promise.race([Promise.all([document.fonts.load("80px Corinthia").catch(() => 0), $("first").decode().catch(() => 0)]), new Promise(r => setTimeout(r, 2500))]).then(() => INTRO.done).then(start);
})();
