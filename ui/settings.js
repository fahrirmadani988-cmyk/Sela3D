import { monitor } from "./monitor.js";
const host = "https://sela3d.vercel.app",
  endpoint = host + "/api/auth";
const themes = {
  slate: ["Batu", "#a8bace", "#46505b", "#252a32"],
  warm: ["Pasir", "#d1b699", "#5d554f", "#322e2b"],
  ink: ["Arang", "#b1b6ad", "#3b3d40", "#1f2024"],
};
const defaults = {
  tone: "slate",
  accent: themes.slate[1],
  floor: themes.slate[3],
  grid: true,
  shadows: true,
  speed: 1,
  quality: 1.5,
};
const $ = (id) => document.getElementById(id);
const hex = (array) =>
  Array.from(array, (n) => n.toString(16).padStart(2, "0")).join("");
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
let user = read("sela-profile");
if (!user?.uid || !(user.expires > Date.now())) user = null;
export function projectKey() {
  return "sela-project" + (user ? "-" + user.uid : "");
}
function prefkey() {
  return "sela-prefs-" + (user?.uid || "guest");
}
export function preferences() {
  return { ...defaults, ...read(prefkey()) };
}
export function setup({ applyPrefs, openRecipe, refresh, toast }) {
  let data = preferences(),
    attempt = 0;
  const dialog = $("dialog"),
    root = document.documentElement;
  function apply() {
    const c = new Accent(data.accent);
    root.dataset.tone = data.tone;
    root.style.setProperty("--accent", c.visible);
    root.style.setProperty("--selected", c.selected);
    root.style.setProperty("--sky", themes[data.tone][2]);
    root.style.setProperty("--floor", data.floor);
    $("account").querySelector("span").textContent = user?.name || "Tamu";
    $("account").title = user?.name || "Akun tamu";
    applyPrefs(data);
  }
  function save() {
    try {
      localStorage.setItem(prefkey(), JSON.stringify(data));
    } catch {
      toast("Preferensi hanya berlaku untuk sesi ini");
    }
    apply();
  }
  function switchUser(profile) {
    attempt++;
    user = profile;
    try {
      if (user) localStorage.setItem("sela-profile", JSON.stringify(user));
      else localStorage.removeItem("sela-profile");
    } catch {}
    data = preferences();
    apply();
    render("user");
  }
  function render(tab) {
    dialog.classList.add("options");
    $("content").innerHTML =
      '<div class="cap"><h2>Pengaturan</h2><button class="close" title="Tutup"><i data-lucide="x"></i></button><nav>' +
      [
        ["view", "Tampilan", "sliders-horizontal"],
        ["user", "Akun", "circle-user-round"],
        ["mcp", "MCP", "cable"],
      ]
        .map(
          ([id, t, i]) =>
            '<button data-tab="' +
            id +
            '" class="' +
            (tab === id ? "on" : "") +
            '"><i data-lucide="' +
            i +
            '"></i>' +
            t +
            "</button>",
        )
        .join("") +
      '</nav></div><article id="area"></article>';
    let area = $("area");
    $("content").querySelector(".close").onclick = () => dialog.close();
    for (let b of dialog.querySelectorAll("[data-tab]"))
      b.onclick = () => render(b.dataset.tab);
    if (tab === "view") {
      area.innerHTML =
        '<h3>Tema ruang kerja</h3><div class="themes"></div><label class="row">Warna aksen<input type="color" id="accent"></label><label class="row">Latar viewport<input type="color" id="floor"></label><label class="row">Grid<input type="checkbox" id="showgrid"></label><label class="row">Bayangan<input type="checkbox" id="shadows"></label><label class="row">Kecepatan orbit <span id="speedText"></span><input type="range" min="0.3" max="2" step="0.1" id="speed"></label><div class="row">Resolusi<div class="quality"></div></div><button class="secondary" id="reset">Pulihkan pengaturan awal</button>';
      for (const [tone, [name, tint, sky, floor]] of Object.entries(themes)) {
        let b = document.createElement("button");
        b.innerHTML = '<span class="sample"><b></b></span>' + name;
        b.firstChild.style.background =
          "linear-gradient(135deg," + sky + "," + floor + ")";
        b.querySelector("b").style.backgroundColor = tint;
        b.classList.toggle("on", tone === data.tone);
        b.onclick = () => {
          Object.assign(data, { tone, accent: tint, floor });
          save();
          render(tab);
        };
        area.querySelector(".themes").append(b);
      }
      for (const [id, key] of [
        ["showgrid", "grid"],
        ["shadows", "shadows"],
        ["accent", "accent"],
        ["floor", "floor"],
        ["speed", "speed"],
      ]) {
        let el = $(id),
          check = el.type === "checkbox";
        el[check ? "checked" : "value"] = data[key];
        el.oninput = () => {
          data[key] = check
            ? el.checked
            : key === "speed"
              ? Number(el.value)
              : el.value;
          $("speedText").textContent = data.speed + "×";
          save();
        };
      }
      $("speedText").textContent = data.speed + "×";
      for (const [i, n] of ["Hemat", "Normal", "Tinggi"].entries()) {
        let q = 1 + i * 0.5,
          b = document.createElement("button");
        b.textContent = n;
        b.classList.toggle("on", data.quality === q);
        b.onclick = () => {
          data.quality = q;
          save();
          render(tab);
        };
        area.querySelector(".quality").append(b);
      }
      $("reset").onclick = () => {
        data = { ...defaults };
        save();
        render(tab);
      };
    } else if (tab === "user") {
      area.innerHTML =
        '<div class="profile"><i></i><div><b></b><small></small></div></div><p>Semua alat editor tersedia tanpa login. Preferensi dan cadangan terakhir tiap profil tersimpan di perangkat ini. Tidak ada sinkronisasi cloud.</p><button class="primary" id="login"></button><div id="message" role="status"></div><button id="back" class="secondary"></button>';
      area.querySelector(".profile b").textContent = user?.name || "Tamu";
      area.querySelector(".profile i").textContent = (user?.name || "T")[0];
      area.querySelector("small").textContent = user
        ? "Akun Google"
        : "Mode lokal";
      $("back").textContent = user
        ? "Kembali ke editor"
        : "Lanjut sebagai tamu";
      $("back").onclick = () => dialog.close();
      $("login").textContent = user
        ? "Keluar dari akun"
        : "Masuk dengan Google";
      if (user) $("login").onclick = () => switchUser(null);
      else prepareLogin();
    } else {
      area.innerHTML =
        '<h3>Server MCP · Vercel</h3><p>Gunakan alamat ini di klien MCP dengan transport Streamable HTTP. Tidak perlu akun.</p><input readonly id="server" value="' +
        host +
        '/mcp"><button class="secondary" id="copyURL">Salin alamat server</button><p>Gunakan create_scene untuk membuat model, create_animation untuk animasi, inspect_scene untuk membaca tautan, atau get_palette untuk memilih warna. Server tidak membaca proyek di perangkat.</p><h3>Buka adegan dari MCP</h3><input id="recipe" placeholder="Tempel tautan create_scene"><button class="primary" id="openRecipe">Buka di editor</button><div id="message" role="status"></div>';
      monitor(area, projectKey(), openRecipe);
      $("copyURL").onclick = async () => {
        try {
          await navigator.clipboard.writeText($("server").value);
          $("copyURL").textContent = "Tersalin";
        } catch {
          $("server").select();
          document.execCommand("copy");
        }
      };
      $("openRecipe").onclick = () => {
        try {
          openRecipe($("recipe").value.trim());
          dialog.close();
        } catch {
          $("message").textContent = "Tautan adegan tidak valid.";
        }
      };
    }
    refresh();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  async function prepareLogin() {
    const btn = $("login"),
      msg = $("message");
    btn.disabled = true;
    try {
      const r = await fetch(endpoint, { signal: AbortSignal.timeout(10000) });
      if (!(await r.json()).client) {
        msg.textContent =
          "Google belum diaktifkan untuk aplikasi ini. Mode tamu tetap tersedia.";
        return;
      }
      const proof = hex(crypto.getRandomValues(new Uint8Array(32)));
      const challenge = hex(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(proof),
          ),
        ),
      );
      btn.disabled = false;
      btn.onclick = async () => {
        const now = ++attempt;
        const url = host + "/login.html#" + challenge;
        if (window.Sela?.login) window.Sela.login(challenge);
        else if (window.ipc?.postMessage) window.ipc.postMessage(challenge);
        else window.open(url, "_blank", "noopener,noreferrer");
        msg.textContent =
          "Selesaikan login di browser, lalu kembali ke editor.";
        btn.disabled = true;
        let end = Date.now() + 180000;
        while (now === attempt && Date.now() < end) {
          await new Promise((resolve) => setTimeout(resolve, 2300));
          if (now !== attempt) return;
          try {
            let r = await fetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ proof }),
              signal: AbortSignal.timeout(8000),
            });
            if (r.status === 200 && now === attempt) {
              let profile = await r.json();
              if (profile.uid && profile.expires > Date.now()) {
                switchUser(profile);
                return;
              }
            }
          } catch {}
        }
        if (now === attempt) {
          msg.textContent =
            "Login kedaluwarsa. Buka ulang Akun untuk mencoba lagi.";
          btn.disabled = true;
        }
      };
    } catch {
      msg.textContent = "Login memerlukan internet. Mode tamu tetap tersedia.";
    }
  }
  dialog.addEventListener("close", () => {
    dialog.classList.remove("options");
    attempt++;
  });
  $("mcp").onclick = () => render("mcp");
  $("prefs").onclick = () => render("view");
  $("account").onclick = () => render("user");
  $("grid").addEventListener("click", () => {
    data.grid = $("grid").classList.contains("on");
    save();
  });
  setInterval(() => {
    if (user && user.expires <= Date.now()) {
      user = null;
      data = preferences();
      apply();
      if (dialog.open && $("login")) render("user");
    }
  }, 30000);
  apply();
}
// Keep accent text legible when a dark color is selected.
function Accent(c) {
  const rgb = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const y = rgb[0] * 0.21 + rgb[1] * 0.72 + rgb[2] * 0.07;
  this.visible =
    "rgb(" +
    rgb
      .map((v) =>
        Math.round(v + (255 - v) * Math.max(0, (155 - y) / (256 - y))),
      )
      .join(",") +
    ")";
  this.selected =
    "rgb(" + rgb.map((v) => Math.round(28 + v * 0.18)).join(",") + ")";
}
