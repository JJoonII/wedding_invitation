/* 배경 음악: 열리자마자 틀어 보고, 휴대폰이 막으면 화면을 처음 누르는 순간 시작한다. 오른쪽 위 단추로 끄고 켠다. */
(() => {
  const b = document.getElementById("bgm"), src = window.INVITE.music; if (!src) return b.remove();
  const a = new Audio(), EV = ["pointerup", "touchend", "click", "keydown"], opt = { capture: true, passive: true };
  a.loop = true; a.preload = "none"; a.src = src; a.onerror = () => { disarm(); b.remove(); };
  let want = true, ramp; try { want = sessionStorage.bgm !== "off"; } catch {}
  const show = () => { const on = !a.paused; b.classList.toggle("on", on); b.setAttribute("aria-label", on ? "배경 음악 끄기" : "배경 음악 켜기"); };
  const touch = e => { if (!b.contains(e.target)) play(); };   // 단추를 누른 것은 단추가 알아서 한다
  const arm = () => EV.forEach(e => addEventListener(e, touch, opt)), disarm = () => EV.forEach(e => removeEventListener(e, touch, opt));
  const play = () => {
    if (!want || document.hidden || !a.paused) return;
    const v = a.currentTime ? 1 : 0;
    a.play().then(() => { disarm(); b.classList.remove("ask"); if (!v) { clearInterval(ramp); a.volume = .05; ramp = setInterval(() => { a.volume = Math.min(1, a.volume + .05); if (a.volume >= 1) clearInterval(ramp); }, 80); } },
      e => { if (e.name === "NotAllowedError") { b.classList.add("ask"); arm(); setTimeout(() => a.preload = "auto", 2500); } });
  };
  a.addEventListener("play", show); a.addEventListener("pause", show); show();
  b.onclick = () => { want = a.paused; try { sessionStorage.bgm = want ? "on" : "off"; } catch {} if (want) play(); else { disarm(); b.classList.remove("ask"); a.pause(); } };
  document.addEventListener("visibilitychange", () => document.hidden ? a.pause() : play());   // 다른 앱으로 가면 멈추고 돌아오면 이어진다
  addEventListener("pagehide", () => a.pause()); addEventListener("pageshow", e => e.persisted && play());
  play();
})();
