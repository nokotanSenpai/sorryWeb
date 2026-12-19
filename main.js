(function () {
  var $ = function (s) { return document.querySelector(s); };
  var page = document.body.dataset.page;
  var EMAIL = "daotrongkhanh5@gmail.com";
  var SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw1uJKdkY3gXdBVThfjHRbJJjK3HpbeGTBbgoc9hChGWRU4DHPIddaeCLVlDalFdjpj/exec";

  function store(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  if (page !== "index" && read("unlocked") !== "1") { location.replace("index.html"); return; }

  function hearts(n) {
    var icons = ["💕", "🌸", "✨", "🐱", "🍜"];
    for (var i = 0; i < n; i++) {
      var h = document.createElement("div");
      h.className = "heart";
      h.textContent = icons[i % icons.length];
      h.style.left = Math.random() * 100 + "vw";
      h.style.animationDuration = (2.5 + Math.random() * 2.5) + "s";
      h.style.animationDelay = (Math.random() * 1.2) + "s";
      document.body.appendChild(h);
      setTimeout(function (x) { x.remove(); }, 7000, h);
    }
  }

  function initIndex() {
    var ins = [].slice.call(document.querySelectorAll("#pin input"));
    var wrong = ["Sai rồi, quên sinh nhật người ta hả 😤", "Thử lại đi nè 🥹", "Gợi ý: 23/04 đó 🎂"], wc = 0;
    function check() {
      var v = ins.map(function (x) { return x.value; }).join("");
      if (v === "2304") { store("unlocked", "1"); location.href = "sorry.html"; return; }
      var m = $("#pmsg"); m.hidden = false; m.textContent = wrong[wc++ % wrong.length];
      var pin = $("#pin"); pin.classList.remove("shake"); void pin.offsetWidth; pin.classList.add("shake");
      ins.forEach(function (x) { x.value = ""; }); ins[0].focus();
    }
    ins.forEach(function (el, i) {
      el.addEventListener("input", function () {
        el.value = el.value.replace(/\D/g, "").slice(0, 1);
        if (el.value && i < 3) ins[i + 1].focus();
        if (ins.every(function (x) { return x.value; })) check();
      });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !el.value && i > 0) ins[i - 1].focus();
        if (e.key === "Enter") check();
      });
    });
    $("#open").onclick = check;
    ins[0].focus();
  }

  function initSorry() {
    var no = $("#no"), yes = $("#yes"), nomsg = $("#nomsg"), ph = null, cnt = 0;
    var lines = ["Hụt rồi nè 😜", "Bấm không trúng đâu 🏃", "Nút nó sợ bị bấm đó 🙈", "Thôi mà, bấm Tha đi 🥺", "Nút này hư rồi, bấm bên kia đi 🐱", "Vẫn chưa trúng 😆"];
    function flee(e) {
      if (e && e.cancelable) e.preventDefault();
      if (!ph) {
        ph = document.createElement("span");
        ph.style.cssText = "display:inline-block;width:" + no.offsetWidth + "px;height:" + no.offsetHeight + "px";
        no.parentNode.insertBefore(ph, no);
        no.style.position = "fixed"; no.style.zIndex = 10;
      }
      var w = no.offsetWidth, h = no.offsetHeight, x, y, t = 0, yb = yes.getBoundingClientRect();
      do {
        x = 8 + Math.random() * (window.innerWidth - w - 16);
        y = 8 + Math.random() * (window.innerHeight - h - 16);
        t++;
      } while (t < 20 && x < yb.right + 10 && x + w > yb.left - 10 && y < yb.bottom + 10 && y + h > yb.top - 10);
      no.style.left = x + "px"; no.style.top = y + "px";
      nomsg.textContent = lines[cnt++ % lines.length];
    }
    no.addEventListener("mouseenter", flee);
    no.addEventListener("touchstart", flee, { passive: false });
    no.addEventListener("click", flee);
    no.addEventListener("focus", flee);
    yes.onclick = function () { no.style.display = "none"; hearts(30); setTimeout(function () { location.href = "free.html"; }, 700); };
  }

  function sel(box) { return [].slice.call(box.querySelectorAll(".sel")).map(function (c) { return c.textContent; }); }
  function chips(box, arr, multi) {
    arr.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = t;
      b.onclick = function () {
        if (!multi) box.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("sel"); });
        b.classList.toggle("sel");
      };
      box.appendChild(b);
    });
  }
  function mailParts() {
    var d = JSON.parse(read("days") || "[]"), t = read("time") || "", n = read("note") || "";
    return {
      days: d.length ? d.join(", ") : "(chưa chọn, hỏi lại nha)",
      time: t || "(chưa chọn)",
      note: n || "(không có)"
    };
  }

  function sendMailto() {
    var m = mailParts();
    var body = "Tui được tha rồi nè 😌\n\nTuần sau tui rảnh vào: " + m.days + "\nBuổi: " + m.time + "\nNhắn thêm: " + m.note + "\n\nGửi từ trang web xin lỗi 🐱";
    location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Tuần sau rảnh nè 💌") + "&body=" + encodeURIComponent(body);
  }

  function sendAuto(ok, fail) {
    if (SCRIPT_URL) { sendExternal(ok, fail); return; }
    
    fetch("api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(mailParts()) })
      .then(function (r) { r.ok ? ok() : sendExternal(ok, fail); })
      .catch(function () { sendExternal(ok, fail); });
  }
  function sendExternal(ok, fail) {
    var m = mailParts();
    if (SCRIPT_URL) {
      fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(m) })
        .then(ok).catch(function () { fail(); });
      return;
    }
    fetch("https://formsubmit.co/ajax/" + EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        _subject: "Tuần sau rảnh nè 💌", _captcha: "false", _template: "table",
        "Ngày rảnh": m.days, "Buổi": m.time, "Nhắn thêm": m.note
      })
    }).then(function (r) { return r.json(); })
      .then(function (res) { (res && (res.success === true || res.success === "true")) ? ok() : fail(res && res.message); })
      .catch(function () { fail(); });
  }
  function initFree() {
    chips($("#days"), ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"], true);
    chips($("#times"), ["Buổi sáng", "Buổi trưa", "Buổi chiều", "Buổi tối"], false);
    var btn = $("#send"), st = $("#status");
    btn.onclick = function () {
      store("days", JSON.stringify(sel($("#days"))));
      store("time", sel($("#times"))[0] || "");
      store("note", $("#note").value.trim());
      btn.disabled = true; btn.textContent = "Đang gửi..."; st.textContent = "";
      sendAuto(function () { location.href = "done.html"; }, function (msg) {
        btn.disabled = false; btn.textContent = "Gửi cho tui";
        st.textContent = "Gửi tự động chưa được" + (msg ? " (" + msg + ")" : "") + ". Mở email để gửi tay nha 👇";
        var b2 = document.createElement("button");
        b2.type = "button"; b2.textContent = "Mở email để gửi";
        b2.onclick = function () { sendMailto(); setTimeout(function () { location.href = "done.html"; }, 3000); };
        st.parentNode.insertBefore(b2, st.nextSibling);
      });
    };
  }

  function initDone() {
    var W = 40, H = 26, S = 39.5, D = 5.2, TILT = 0.38, sT = Math.sin(TILT), cT = Math.cos(TILT);
    var ramp = ".,-~:;=!*#$@", syms = "()&%^$@#!*";
    var tree = $("#tree"), card = $(".card"), pts = [];
    function add(x, y, z, nx, ny, nz, k, id) { pts.push([x, y, z, nx, ny, nz, k, id, k === 3 ? (id * 5) % 12 : Math.floor(Math.random() * 12)]); }

    var tiers = [[-0.15, 0.85, 1.0], [0.45, 1.45, 0.78], [1.05, 2.0, 0.56]];
    tiers.forEach(function (T) {
      var sl = T[2] / (T[1] - T[0]), n = Math.sqrt(1 + sl * sl);
      for (var h = 0; h <= 1; h += 0.03) {
        var y = T[0] + (T[1] - T[0]) * h, r = T[2] * (1 - h * 0.93);
        for (var a = 0; a < 6.2832; a += 0.035) {
          var c = Math.cos(a), s = Math.sin(a);
          add(r * c, y, r * s, c / n, sl / n, s / n, 0, 0);
        }
      }
    });

    for (var y = -0.7; y <= -0.15; y += 0.04)
      for (var a = 0; a < 6.2832; a += 0.1) add(0.2 * Math.cos(a), y, 0.2 * Math.sin(a), Math.cos(a), 0, Math.sin(a), 1, 0);

    for (var u = 0; u <= Math.PI; u += 0.25)
      for (var v = 0; v < 6.2832; v += 0.3) {
        var nx = Math.sin(u) * Math.cos(v), ny = Math.cos(u), nz = Math.sin(u) * Math.sin(v);
        add(0.15 * nx, 2.14 + 0.15 * ny, 0.15 * nz, nx, ny, nz, 2, 0);
      }

    for (var i = 0; i < 18; i++) {
      var T = tiers[i % 3], h = 0.18 + 0.6 * (((i * 37) % 10) / 10), ang = i * 2.4;
      var r = T[2] * (1 - h * 0.93) + 0.05, cx = r * Math.cos(ang), cy = T[0] + (T[1] - T[0]) * h, cz = r * Math.sin(ang);
      for (var u = 0; u <= Math.PI; u += 0.6)
        for (var v = 0; v < 6.2832; v += 0.6) {
          var nx = Math.sin(u) * Math.cos(v), ny = Math.cos(u), nz = Math.sin(u) * Math.sin(v);
          add(cx + 0.075 * nx, cy + 0.075 * ny, cz + 0.075 * nz, nx, ny, nz, 3, i);
        }
    }

    function fit() {
      var w = card.clientWidth - 44 - 20;
      tree.style.fontSize = Math.max(8, Math.min(13, w / (W * 0.602))) + "px";
    }
    fit(); addEventListener("resize", fit);

    function render(t, A) {
      var tick = Math.floor(t / 900), cA = Math.cos(A), sA = Math.sin(A), zb = new Float32Array(W * H), ch = new Array(W * H), cl = new Array(W * H);
      for (var q = 0; q < pts.length; q++) {
        var p = pts[q];
        var x1 = p[0] * cA + p[2] * sA, z1 = -p[0] * sA + p[2] * cA, y1 = p[1] - 0.9;
        var y2 = y1 * cT - z1 * sT, z2 = y1 * sT + z1 * cT, dd = 1 / (z2 + D);
        var px = Math.round(W / 2 + 2 * S * x1 * dd), py = Math.round(H / 2 - S * y2 * dd);
        if (px < 0 || px >= W || py < 0 || py >= H) continue;
        var o = px + W * py;
        if (dd <= zb[o]) continue;
        var nx1 = p[3] * cA + p[5] * sA, nz1 = -p[3] * sA + p[5] * cA;
        var ny2 = p[4] * cT - nz1 * sT, nz2 = p[4] * sT + nz1 * cT;
        var lum = -0.55 * nx1 + 0.4 * ny2 - 0.7 * nz2, idx = Math.max(0, Math.min(11, Math.floor((lum + 0.35) * 8.5)));
        zb[o] = dd;
        if (p[6] === 0) {
          ch[o] = ramp.charAt(idx); cl[o] = "c" + ((p[8] + tick) % 12);
          if ((o * 13 + Math.floor(t / 300) * 7) % 31 === 0) { ch[o] = "*"; cl[o] = "c" + ((o + Math.floor(t / 300)) % 12); }
        } else if (p[6] === 1) { ch[o] = "#|H=".charAt(idx % 4); cl[o] = "tr"; }
        else if (p[6] === 2) { ch[o] = "*#@".charAt(idx % 3); cl[o] = "st"; }
        else { ch[o] = syms.charAt((p[7] + idx) % syms.length); cl[o] = "c" + ((p[8] + tick) % 12); }
      }
      var out = "";
      for (var y = 0; y < H; y++) {
        var run = "", cur = "";
        for (var x = 0; x < W; x++) {
          var k = x + W * y, c = ch[k] === undefined ? " " : ch[k], k2 = cl[k] || "";
          if (c === "&") c = "&amp;";
          if (k2 !== cur) { if (run) out += cur ? '<span class="' + cur + '">' + run + "</span>" : run; run = ""; cur = k2; }
          run += c;
        }
        out += (cur ? '<span class="' + cur + '">' + run + "</span>" : run) + "\n";
      }
      tree.innerHTML = out;
    }

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches, started = false, last = 0;
    function loop(ts) {
      if (ts - last > 33) { last = ts; render(ts, ts * 0.0009); }
      requestAnimationFrame(loop);
    }
    function start() { if (started) return; started = true; requestAnimationFrame(loop); fireworks(); }
    if (!reduce) { start(); return; }
    // Máy đang tắt hiệu ứng chuyển động: đứng yên, cho bấm nút để bật
    render(0, 0.6);
    var b = document.createElement("button");
    b.type = "button"; b.textContent = "🎆 Bật pháo hoa + xoay cây";
    b.onclick = function () { b.remove(); start(); };
    tree.parentNode.insertBefore(b, tree.nextSibling);
  }

  function fireworks() {
    if ($("#fx")) return;
    var cv = document.createElement("canvas"); cv.id = "fx"; document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var glyphs = "!@#$%^&*()+=?<>/|~ABCDEFXYZ0123456789";
    var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    function g() { return glyphs.charAt(Math.floor(Math.random() * glyphs.length)); }
    var rockets = [], sparks = [], last = 0, trail = ["^", "|", ":", "."];
    function launch() {
      rockets.push({ x: W * (0.1 + Math.random() * 0.8), y: H, vy: -(H / 55) * (0.9 + Math.random() * 0.3), top: H * (0.12 + Math.random() * 0.4), hue: Math.floor(Math.random() * 360) });
    }
    function boom(r) {
      var n = 50 + Math.floor(Math.random() * 30);
      for (var i = 0; i < n; i++) {
        var a = Math.PI * 2 * i / n, sp = 1.5 + Math.random() * 3.2;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, hue: Math.random() * 360, ch: g(), sz: 12 + Math.random() * 8 });
      }
    }
    function frame(ts) {
      if (ts - last > 520) { launch(); last = ts; }
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "700 16px " + MONO;
      rockets = rockets.filter(function (r) {
        r.y += r.vy;
        for (var k = 0; k < trail.length; k++) {
          ctx.fillStyle = "hsla(" + r.hue + ",100%,60%," + (1 - k * 0.22) + ")";
          ctx.fillText(k === 0 ? "^" : g(), r.x, r.y + k * 15);
        }
        if (r.y <= r.top) { boom(r); return false; }
        return true;
      });
      sparks = sparks.filter(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.life -= 0.012;
        if (p.life <= 0) return false;
        if (Math.random() < 0.08) p.ch = g();
        ctx.font = "700 " + Math.round(p.sz) + "px " + MONO;
        ctx.fillStyle = "hsla(" + p.hue + ",100%,60%," + p.life + ")";
        ctx.fillText(p.ch, p.x, p.y);
        return true;
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  (function theme() {
    var root = document.documentElement, mq = window.matchMedia("(prefers-color-scheme: dark)");
    var saved = read("theme"); if (saved) root.setAttribute("data-theme", saved);
    var b = document.createElement("button"); b.type = "button"; b.className = "theme-btn";
    function isDark() { var t = root.getAttribute("data-theme"); return t ? t === "dark" : mq.matches; }
    function label() { b.textContent = isDark() ? "☀️ Sáng" : "🌙 Tối"; }
    b.onclick = function () { var n = isDark() ? "light" : "dark"; root.setAttribute("data-theme", n); store("theme", n); label(); };
    label(); document.body.appendChild(b);
  })();

  ({ index: initIndex, sorry: initSorry, free: initFree, done: initDone })[page]();
})();
