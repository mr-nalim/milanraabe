// Handy drehen: Das Bild, das man gerade ansieht, bleibt in der Mitte.
// (Hoch- und Querformat sind verschieden lang, sonst landet man bei einem anderen Bild.)
(() => {
  const werke = [...document.querySelectorAll(".start-bild, .werk")];
  const quer = () => innerWidth > innerHeight;
  let warQuer = quer(), gemerkt = null, uhr = 0, nachziehen = 0;

  // Welches Bild liegt gerade über der Bildschirmmitte? (null = Text, Kontakt …)
  function merken() {
    const mitte = innerHeight / 2;
    gemerkt = werke.find((w) => {
      const r = w.getBoundingClientRect();
      return r.top <= mitte && r.bottom >= mitte;
    }) || null;
  }
  const zeigen = () => gemerkt && gemerkt.scrollIntoView({ block: "center", behavior: "instant" });

  addEventListener("scroll", () => { clearTimeout(uhr); uhr = setTimeout(merken, 150); }, { passive: true });
  addEventListener("touchstart", () => clearTimeout(nachziehen), { passive: true });
  addEventListener("resize", () => {
    if (quer() === warQuer) return;
    warQuer = quer();
    if (Math.min(innerWidth, innerHeight) > 500) return; // nur Handys
    clearTimeout(uhr);
    clearTimeout(nachziehen);
    zeigen();
    nachziehen = setTimeout(zeigen, 300); // Safari rechnet die Höhe nach dem Drehen noch einmal nach
  });
  merken();
})();
