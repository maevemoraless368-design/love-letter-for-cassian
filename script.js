// ====== UBAH DI SINI ======
const CONFIG = {
  nama: "Sayang",       // nama penerima
  pengirim: "Aku"       // nama kamu
};
// ==========================

document.querySelectorAll("[data-nama]").forEach(el => el.textContent = CONFIG.nama);
document.querySelectorAll("[data-pengirim]").forEach(el => el.textContent = CONFIG.pengirim);

const amplop = document.getElementById("amplop");
const lagu = document.getElementById("lagu");
const tombol = document.getElementById("tombolMusik");
const piringan = document.getElementById("piringan");

// ===== PINDAH LAYAR (tanpa memuat ulang, jadi musik tidak putus) =====
function keLayar(id) {
  document.querySelectorAll(".layar").forEach(l => l.classList.toggle("aktif", l.id === id));
  if (id === "layar-awal") {   // kembali ke awal: tutup amplop lagi
    amplop.classList.remove("open");
    amplop.querySelectorAll(".bunga,.bunga-nyangkut").forEach(e => e.remove());
  }
  scrollTo({ top: 0, behavior: "instant" });
}
document.querySelectorAll("[data-ke]").forEach(el =>
  el.addEventListener("click", () => keLayar(el.dataset.ke))
);

// ===== MUSIK =====
function sinkron() {
  const main = !lagu.paused;
  piringan.classList.toggle("play", main);   // piringan berputar saat lagu menyala
  tombol.textContent = main ? "♪" : "▶";
}
function toggleMusik() {
  if (lagu.paused) lagu.play().catch(() => {});
  else lagu.pause();
}
["play", "pause", "ended"].forEach(e => lagu.addEventListener(e, sinkron));
tombol.addEventListener("click", toggleMusik);
piringan.addEventListener("click", toggleMusik);
piringan.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleMusik(); }
});
sinkron();

// ===== AMPLOP + BUNGA =====
const jenisBunga = ["🌸", "🌷", "🌹", "🌺", "💮", "🌼"];

// posisi bunga yang menempel di amplop (x, y dalam persen dari ukuran amplop)
const bungaNyangkut = [
  { e: "🌹", x: "-6%",  y: "-10%", r: -20, s: 2.6 },
  { e: "🌸", x: "88%",  y: "-12%", r: 25,  s: 2.4 },
  { e: "🌷", x: "-7%",  y: "72%",  r: -35, s: 2.4 },
  { e: "🌺", x: "90%",  y: "70%",  r: 30,  s: 2.6 },
  { e: "🌼", x: "44%",  y: "86%",  r: 10,  s: 2 },
  { e: "🌸", x: "22%",  y: "90%",  r: -15, s: 1.7 }
];

function semburBunga() {
  for (let i = 0; i < 28; i++) {
    const b = document.createElement("span");
    b.className = "bunga";
    b.textContent = jenisBunga[Math.floor(Math.random() * jenisBunga.length)];
    b.style.setProperty("--dx", (Math.random() * 440 - 220) + "px");
    b.style.setProperty("--dy", -(Math.random() * 240 + 120) + "px");
    b.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
    b.style.fontSize = (1.3 + Math.random() * 1.5) + "rem";
    b.style.animationDelay = (Math.random() * 0.6) + "s";
    amplop.appendChild(b);
  }
}

function pasangBungaNyangkut() {
  bungaNyangkut.forEach((p, i) => {
    const b = document.createElement("span");
    b.className = "bunga-nyangkut";
    b.textContent = p.e;
    b.style.left = p.x;
    b.style.top = p.y;
    b.style.fontSize = p.s + "rem";
    b.style.setProperty("--rot", p.r + "deg");
    b.style.animationDelay = (1.4 + i * 0.15) + "s";
    amplop.appendChild(b);
  });
}

amplop.addEventListener("click", () => {
  if (amplop.classList.contains("open")) return;   // cegah klik dua kali
  amplop.classList.add("open");
  lagu.play().catch(() => {});                     // musik mulai saat segel diklik
  setTimeout(() => { semburBunga(); pasangBungaNyangkut(); }, 500);
  setTimeout(() => keLayar("layar-musik"), 4200);
});

// ===== KEMBANG API (background semua layar) =====
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const canvas = document.createElement("canvas");
  canvas.id = "kembangapi";
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d");
  let W, H, roket = [], percik = [], hitung = 0;

  function ukuran() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  }
  ukuran();
  addEventListener("resize", ukuran);

  function luncur() {
    roket.push({
      x: W * (0.1 + Math.random() * 0.8),
      y: H,
      tujuan: H * (0.12 + Math.random() * 0.35),
      hue: Math.random() * 360
    });
  }

  function meledak(r) {
    const n = 70;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      const v = 1 + Math.random() * 3.5;
      percik.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, hue: r.hue, life: 1 });
    }
  }

  function gambar() {
    requestAnimationFrame(gambar);
    if (document.hidden) return;

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(20,3,6,0.22)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";

    if (++hitung % 45 === 0) luncur();

    roket = roket.filter(r => {
      r.y -= 6;
      ctx.fillStyle = `hsl(${r.hue},100%,70%)`;
      ctx.fillRect(r.x, r.y, 2, 8);
      if (r.y <= r.tujuan) { meledak(r); return false; }
      return true;
    });

    percik = percik.filter(p => {
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.04; p.vx *= 0.985; p.vy *= 0.985;
      p.life -= 0.012;
      ctx.fillStyle = `hsla(${p.hue},100%,65%,${p.life})`;
      ctx.fillRect(p.x, p.y, 2.5, 2.5);
      return p.life > 0;
    });
  }

  luncur(); luncur();
  gambar();
}

// ===== GALERI: panah geser foto =====
const jalur = document.getElementById("jalurFoto");
const panahKiri = document.getElementById("panahKiri");
const panahKanan = document.getElementById("panahKanan");
if (jalur) {
  const geser = arah => {
    const gap = parseFloat(getComputedStyle(jalur).columnGap) || 16;
    const lebar = jalur.querySelector(".polaroid").offsetWidth + gap;
    jalur.scrollBy({ left: arah * lebar, behavior: "smooth" });
  };
  const perbarui = () => {
    panahKiri.disabled = jalur.scrollLeft <= 2;
    panahKanan.disabled = jalur.scrollLeft + jalur.clientWidth >= jalur.scrollWidth - 2;
  };
  panahKiri.addEventListener("click", () => geser(-1));
  panahKanan.addEventListener("click", () => geser(1));
  jalur.addEventListener("scroll", perbarui);
  new ResizeObserver(perbarui).observe(jalur);   // menyesuaikan saat layar galeri baru dibuka
}

// ===== KARTU: pencet -> tulisan muncul -> emoji keluar =====
document.querySelectorAll(".kartu").forEach(kartu => {
  kartu.addEventListener("click", () => {
    if (kartu.classList.contains("buka")) return;   // hanya sekali
    kartu.classList.add("buka");

    for (let i = 0; i < 5; i++) {                   // emoji yang melayang naik
      const e = document.createElement("em");
      e.className = "emo-terbang";
      e.textContent = kartu.dataset.emoji;
      e.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      e.style.animationDelay = (0.5 + Math.random() * 0.4) + "s";
      kartu.appendChild(e);
      setTimeout(() => e.remove(), 3000);
    }
  });
});