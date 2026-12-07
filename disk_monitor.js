const style = document.createElement("style");
style.textContent = `
  :root { color-scheme: light dark; font-family: Arial, sans-serif; }
  body { margin: 0; background: #101820; color: #eef3f7; }
  .monitor { max-width: 720px; margin: 0 auto; padding: 28px 18px; }
  .head { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:22px; }
  h1 { font-size: 23px; margin:0; font-weight:600; }
  .heart { color:#68737d; font-size:28px; line-height:1; }
  .heart.pulse { color:#ff5364; animation:pulse .5s ease-out; }
  @keyframes pulse { 0% { transform:scale(.8); opacity:.5 } 45% { transform:scale(1.35); opacity:1 } 100% { transform:scale(1); opacity:1 } }
  .panel { background:#1b2833; border:1px solid #344451; border-radius:14px; overflow:hidden; }
  .row { display:flex; justify-content:space-between; align-items:center; padding:15px 18px; border-bottom:1px solid #344451; }
  .row:last-child { border-bottom:0; }
  .disk { color:#e7edf2; font-weight:500; }
  .temp { font-variant-numeric:tabular-nums; font-size:18px; font-weight:600; }
  .empty { color:#9eabb5; padding:22px 18px; text-align:center; }
  .foot { color:#82919c; font-size:12px; margin-top:14px; text-align:right; }
`;
document.head.appendChild(style);

document.body.insertAdjacentHTML("afterbegin", `
  <main class="monitor">
    <header class="head">
      <h1>Synology Disk Monitor</h1>
      <span class="heart" id="rx-heart" aria-label="JSON receive status">♥</span>
    </header>
    <section class="panel" id="disk-list"><div class="empty">Ожидание данных от Synology…</div></section>
    <div class="foot" id="rx-status">Ожидание первого корректного JSON</div>
  </main>`);

const list = document.getElementById("disk-list");
const heart = document.getElementById("rx-heart");
const status = document.getElementById("rx-status");

function showDisks(disks) {
  list.replaceChildren();
  if (!Array.isArray(disks) || disks.length === 0) {
    list.innerHTML = '<div class="empty">Нет данных о дисках</div>';
    return;
  }
  for (const disk of disks) {
    if (!disk || typeof disk.id !== "string" || typeof disk.temp !== "number" || !Number.isFinite(disk.temp)) continue;
    const row = document.createElement("div");
    row.className = "row";
    const name = document.createElement("span");
    name.className = "disk";
    name.textContent = disk.id;
    const temp = document.createElement("span");
    temp.className = "temp";
    temp.textContent = disk.temp + " °C";
    row.append(name, temp);
    list.append(row);
  }
  if (!list.childElementCount) list.innerHTML = '<div class="empty">Нет данных о дисках</div>';
}

const events = new EventSource("/events");
events.addEventListener("state", (event) => {
  try {
    const payload = JSON.parse(event.data);
    if (typeof payload.state !== "string") return;
    const disks = JSON.parse(payload.state);
    if (!Array.isArray(disks)) return;
    showDisks(disks);
    heart.classList.remove("pulse");
    void heart.offsetWidth;
    heart.classList.add("pulse");
    status.textContent = "Корректный приём · " + disks.length + " дисков";
  } catch (_) {
    // Ignore unrelated entity states and malformed events.
  }
});
events.onerror = () => { status.textContent = "Нет соединения с устройством"; };
