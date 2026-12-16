// Großansicht für die Übersicht: Klick auf ein Bild öffnet es groß auf ruhigem Grund,
// ohne die Seite zu verlassen oder zu scrollen. Pfeile/Wischen blättern, Esc schließt.
// Ohne JavaScript führt jeder Link einfach zur großen Bilddatei.
(() => {
  const dialog = document.querySelector("dialog.gross");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const links = [...document.querySelectorAll(".raster a[data-gross]")];
  const bild = dialog.querySelector("img");
  const text = dialog.querySelector("figcaption");
  let aktuell = 0;

  function zeige(i) {
    aktuell = (i + links.length) % links.length;
    const a = links[aktuell];
    bild.classList.remove("geladen");
    bild.onload = () => bild.classList.add("geladen");
    bild.srcset = a.dataset.srcset;
    bild.src = a.dataset.gross;
    bild.alt = a.querySelector("img")?.alt || "";
    text.textContent = a.dataset.unterschrift;
    if (bild.complete) bild.classList.add("geladen");
    // Eigene Adresse je Bild (z. B. …/uebersicht.html#x-8c48c8a1) – so lässt sich ein Bild verlinken
    if (a.dataset.kennung) history.replaceState(null, "", "#" + a.dataset.kennung);
  }

  // Vollbild nur auf Handys (Adressleiste weg = deutlich größeres Bild). Wo der Browser das nicht
  // kann oder ablehnt (z. B. iPhone), öffnet sich die Großansicht einfach wie gewohnt.
  const seite = document.documentElement;
  const istHandy = () => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) <= 500;
  async function vollbildAn() {
    if (!istHandy() || !seite.requestFullscreen || document.fullscreenElement) return;
    try { await seite.requestFullscreen({ navigationUI: "hide" }); } catch { /* dann ohne Vollbild */ }
  }
  const vollbildAus = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };

  function oeffnen() {
    if (dialog.open) return;
    seite.classList.add("gross-offen"); // Seite dahinter bleibt stehen
    dialog.showModal();
  }

  links.forEach((a, i) => a.addEventListener("click", async (ev) => {
    ev.preventDefault();
    zeige(i);
    // Erst Vollbild, dann Dialog: sonst läge die Seite über der Großansicht
    if (istHandy()) await vollbildAn();
    oeffnen();
  }));

  // Über einen Bild-Link (oder Neuladen mit #nr-…) öffnet sich die Großansicht ohne Antippen, dann
  // verweigert der Browser das Vollbild. Deshalb holt es die nächste Berührung nach.
  let stapelt = false;
  async function vollbildNachholen() {
    if (!istHandy() || document.fullscreenElement) return;
    await vollbildAn();
    if (!document.fullscreenElement || !dialog.open) return;
    stapelt = true;      // kurz schließen und neu öffnen, damit der Dialog über der Vollbild-Seite liegt
    dialog.close();
    dialog.showModal();
  }

  // Zurück-Taste beendet das Vollbild – dann auch die Großansicht schließen
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && dialog.open) dialog.close();
  });

  dialog.addEventListener("close", () => {
    if (stapelt) { stapelt = false; return; } // nur neu gestapelt, nicht wirklich geschlossen
    vollbildAus();
    seite.classList.remove("gross-offen");
    history.replaceState(null, "", location.pathname + location.search); // Bild-Kennung wieder aus der Adresse
    links[aktuell].focus({ preventScroll: true }); // Fokus zurück, ohne zu springen
  });
  dialog.querySelector(".gross-zu").addEventListener("click", () => dialog.close());
  dialog.querySelector(".gross-zurueck").addEventListener("click", () => { zeige(aktuell - 1); vollbildNachholen(); });
  dialog.querySelector(".gross-weiter").addEventListener("click", () => { zeige(aktuell + 1); vollbildNachholen(); });
  bild.addEventListener("click", vollbildNachholen);
  // Klick auf die freie Fläche neben dem Bild schließt
  dialog.addEventListener("click", (ev) => { if (ev.target === dialog || ev.target.tagName === "FIGURE") dialog.close(); });
  dialog.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft") zeige(aktuell - 1);
    if (ev.key === "ArrowRight") zeige(aktuell + 1);
  });
  // Kommt man über einen Bild-Link (#nr-12, #x-…), öffnet sich dieses Bild direkt
  const start = links.findIndex(a => a.dataset.kennung && "#" + a.dataset.kennung === location.hash);
  if (start >= 0) { zeige(start); oeffnen(); }
  // Wischen auf dem Handy
  let startX = null;
  dialog.addEventListener("touchstart", (ev) => { startX = ev.touches[0].clientX; }, { passive: true });
  dialog.addEventListener("touchend", (ev) => {
    if (startX === null) return;
    const dx = ev.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) { zeige(aktuell + (dx < 0 ? 1 : -1)); vollbildNachholen(); }
    startX = null;
  });
})();
