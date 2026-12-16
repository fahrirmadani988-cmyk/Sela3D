const endpoint = "https://sela3d.vercel.app/mcp";
function logKey(scope) {
  let k;
  try {
    k = localStorage.getItem(scope);
  } catch {}
  if (!/^[a-f0-9]{48}$/.test(k)) {
    k = Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    try {
      localStorage.setItem(scope, k);
    } catch {}
  }
  return k;
}
const demo = {
  name: "Orbit • Sela",
  objects: [
    {
      shape: "cylinder",
      name: "Panggung",
      position: [0, 0.15, 0],
      scale: [2.15, 0.15, 2.15],
      color: "#465260",
    },
    {
      shape: "cube",
      name: "Inti",
      scale: [0.71, 0.71, 0.71],
      position: [0, 1.65, 0],
      color: "#d8a37b",
    },
    {
      shape: "torus",
      name: "Cincin",
      scale: [1.98, 0.46, 1.98],
      position: [0, 1.65, 0],
      color: "#a6c3cb",
    },
  ],
  motion: [
    {
      object: 1,
      keys: [
        { frame: 0, rotation: [18, 0, 18] },
        { frame: 60, position: [0, 2.65, 0], rotation: [18, 180, 18] },
        { frame: 120, rotation: [18, 360, 18] },
      ],
    },
    {
      object: 2,
      keys: [
        { frame: 0, rotation: [0, 0, 26] },
        { frame: 60, position: [0, 2.65, 0], rotation: [0, 180, 26] },
        { frame: 120, rotation: [0, 360, 26] },
      ],
    },
  ],
};
export function monitor(area, scope, openRecipe) {
  const key = logKey("sela-log-" + scope);
  const headers = {
    "X-Sela-Log": key,
    Accept: "application/json, text/event-stream",
  };
  area.insertAdjacentHTML(
    "afterbegin",
    `<div class="logtitle"><h3>Log server MCP</h3><span id="health">Menghubungkan…</span></div>
 <div class="logactions"><button id="probe">Uji koneksi</button><button id="demo">Demo animasi</button><button id="reloadLog">Segarkan</button></div>
 <div id="events" aria-live="polite"></div>
 <details><summary>Hubungkan log klien lain</summary><p>Pasang header X-Sela-Log dengan kode perangkat di bawah ini. Jaga kerahasiaannya. Pemegang kode dapat melihat hingga 30 aktivitas terakhir selama 30 menit. Isi proyek dan argumen tidak dicatat di panel ini.</p>
 <input id="pairCode" readonly type="password"><button class="secondary" id="pair">Salin kode perangkat</button></details>`,
  );
  const $ = (id) => area.querySelector("#" + id);
  $("pairCode").value = key;
  $("pair").onclick = async () => {
    try {
      await navigator.clipboard.writeText(key);
      $("pair").textContent = "Kode tersalin";
    } catch {
      $("pairCode").type = "text";
      $("pairCode").select();
    }
  };
  let busy = false;
  function status(s, ok) {
    $("health").textContent = s;
    $("health").classList.toggle("online", ok);
  }
  async function logs() {
    try {
      const r = await fetch(endpoint + "?logs", {
        headers,
        signal: AbortSignal.timeout(7000),
      });
      if (!r.ok) throw Error();
      const { log } = await r.json();
      const target = $("events");
      target.replaceChildren();
      if (!log.length)
        target.textContent =
          "Belum ada catatan. Tekan Uji koneksi untuk memanggil server.";
      for (const l of log) {
        const row = document.createElement("div");
        for (const s of [
          new Date(l.at).toLocaleTimeString("id-ID"),
          l.action,
          l.ok ? "OK" : "Gagal",
          l.ms + " ms",
        ]) {
          const el = document.createElement("span");
          el.textContent = s;
          row.append(el);
        }
        row.className = l.ok ? "passed" : "failed";
        target.append(row);
      }
      status("Terhubung", true);
    } catch {
      status("Log tidak tersedia", false);
      if (!$("events").childElementCount)
        $("events").textContent = "Periksa internet, lalu segarkan log.";
    }
  }
  async function rpc(method, params, id) {
    const r = await fetch(endpoint, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw Error();
    if (id === undefined) return;
    const data = await r.json();
    if (data.error || data.result?.isError) throw Error();
    return data.result;
  }
  async function run(play) {
    if (busy) return;
    busy = true;
    $("probe").disabled = $("demo").disabled = true;
    status("Menguji…", false);
    try {
      await rpc(
        "initialize",
        {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "Sela 3D", version: "3.0.0" },
        },
        1,
      );
      await rpc("notifications/initialized", {});
      if (play) {
        const result = await rpc(
          "tools/call",
          { name: "create_animation", arguments: demo },
          2,
        );
        if (area.isConnected && area.closest("dialog")?.open) {
          openRecipe(result.structuredContent.url);
          area.closest("dialog").close();
          document.getElementById("play").click();
        }
      } else {
        const { tools } = await rpc("tools/list", {}, 2);
        await new Promise((r) => setTimeout(r, 550));
        await logs();
        if ($("health").classList.contains("online"))
          status("Aktif · " + tools.length + " alat", true);
      }
    } catch {
      status("Koneksi gagal", false);
    } finally {
      busy = false;
      $("probe").disabled = $("demo").disabled = false;
    }
  }
  $("probe").onclick = () => run(false);
  $("demo").onclick = () => run(true);
  $("reloadLog").onclick = logs;
  logs();
  const timer = setInterval(() => {
    if (!area.isConnected || !area.closest("dialog")?.open)
      clearInterval(timer);
    else if (!busy && !document.hidden) logs();
  }, 12000);
}
