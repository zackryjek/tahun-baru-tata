const ambil = s => document.querySelector(s);
const kanvas = ambil("#api");
const kuas = kanvas.getContext("2d");
let percik = [], jalan = false;

// Musik latar piano romantis & nostalgia, suara klik, dan suara petasan
let audioCtx = null, masterGain = null, musikNyala = false, timerMusik = null, langkahMusik = 0;

function siapkanAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && !masterGain) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(2.35, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tujuanAudio() {
  const ctx = siapkanAudio();
  if (!ctx) return null;
  return masterGain || ctx.destination;
}

function bunyiKlik() {
  const ctx = siapkanAudio();
  const out = tujuanAudio();
  if (!ctx || !out) return;
  const sekarang = ctx.currentTime;
  const nada = ctx.createOscillator();
  const volume = ctx.createGain();
  nada.type = "triangle";
  nada.frequency.setValueAtTime(620, sekarang);
  nada.frequency.exponentialRampToValueAtTime(240, sekarang + 0.055);
  volume.gain.setValueAtTime(0.18, sekarang);
  volume.gain.exponentialRampToValueAtTime(0.0005, sekarang + 0.065);
  nada.connect(volume);
  volume.connect(out);
  nada.start(sekarang);
  nada.stop(sekarang + 0.07);
}

function bunyiPetasan() {
  const ctx = siapkanAudio();
  const out = tujuanAudio();
  if (!ctx || !out) return;
  const sekarang = ctx.currentTime;
  const durasi = 0.6;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * durasi), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.2);
  }
  const suara = ctx.createBufferSource();
  suara.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1750, sekarang);
  filter.Q.setValueAtTime(0.6, sekarang);
  const volume = ctx.createGain();
  volume.gain.setValueAtTime(0.45, sekarang);
  volume.gain.exponentialRampToValueAtTime(0.001, sekarang + durasi);
  suara.connect(filter);
  filter.connect(volume);
  volume.connect(out);
  suara.start(sekarang);
  suara.stop(sekarang + durasi);

  [0.06, 0.16, 0.28].forEach((jeda, idx) => {
    const nada = ctx.createOscillator();
    const vol = ctx.createGain();
    nada.type = "triangle";
    nada.frequency.setValueAtTime(320 + idx * 110, sekarang + jeda);
    nada.frequency.exponentialRampToValueAtTime(75, sekarang + jeda + 0.14);
    vol.gain.setValueAtTime(0.22, sekarang + jeda);
    vol.gain.exponentialRampToValueAtTime(0.0005, sekarang + jeda + 0.15);
    nada.connect(vol);
    vol.connect(out);
    nada.start(sekarang + jeda);
    nada.stop(sekarang + jeda + 0.16);
  });
}

// Pola piano romantis-nostalgia (Cmaj7 -> Am7 -> Fmaj7 -> G6)
const barPiano = [
  {
    bass: 130.81,
    akord: [261.63, 329.63, 392.00, 493.88],
    not: [
      { t: 0.00, f: 659.25, d: 0.85 },
      { t: 0.58, f: 587.33, d: 0.65 },
      { t: 1.12, f: 523.25, d: 1.15 }
    ]
  },
  {
    bass: 110.00,
    akord: [220.00, 261.63, 329.63, 392.00],
    not: [
      { t: 0.00, f: 587.33, d: 0.80 },
      { t: 0.60, f: 523.25, d: 0.65 },
      { t: 1.15, f: 440.00, d: 1.20 }
    ]
  },
  {
    bass: 174.61,
    akord: [261.63, 349.23, 440.00, 523.25],
    not: [
      { t: 0.00, f: 659.25, d: 0.75 },
      { t: 0.55, f: 698.46, d: 0.65 },
      { t: 1.10, f: 587.33, d: 0.65 },
      { t: 1.65, f: 523.25, d: 0.85 }
    ]
  },
  {
    bass: 196.00,
    akord: [246.94, 329.63, 392.00, 493.88],
    not: [
      { t: 0.00, f: 587.33, d: 0.85 },
      { t: 0.62, f: 493.88, d: 0.75 },
      { t: 1.20, f: 523.25, d: 1.15 }
    ]
  }
];

function mainkanTutsPiano(frekuensi, mulai, durasi, puncak = 0.06, pakaiHarmonik = true) {
  const ctx = siapkanAudio();
  const out = tujuanAudio();
  if (!ctx || !out) return;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(Math.min(frekuensi * 4.2, 2600), mulai);
  filter.frequency.exponentialRampToValueAtTime(Math.max(frekuensi * 1.3, 380), mulai + durasi);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, mulai);
  amp.gain.linearRampToValueAtTime(puncak, mulai + 0.025);
  amp.gain.exponentialRampToValueAtTime(0.0008, mulai + durasi);

  filter.connect(amp);
  amp.connect(out);

  const osc1 = ctx.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(frekuensi, mulai);
  osc1.connect(filter);
  osc1.start(mulai);
  osc1.stop(mulai + durasi + 0.05);

  if (pakaiHarmonik) {
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(frekuensi * 2, mulai);
    g2.gain.setValueAtTime(0.22, mulai);
    g2.gain.exponentialRampToValueAtTime(0.001, mulai + Math.min(durasi * 0.55, 0.7));
    osc2.connect(g2);
    g2.connect(filter);
    osc2.start(mulai);
    osc2.stop(mulai + durasi + 0.05);
  }
}

function mainkanSatuBarMusik() {
  const ctx = siapkanAudio();
  if (!ctx || !musikNyala) return;
  const sekarang = ctx.currentTime;
  const bar = barPiano[langkahMusik % barPiano.length];

  // Bass lembut
  mainkanTutsPiano(bar.bass, sekarang, 2.35, 0.055, false);

  // Arpeggio akord piano yang hangat
  bar.akord.forEach((f, i) => {
    mainkanTutsPiano(f, sekarang + i * 0.14, 2.15, 0.034, true);
  });

  // Melodi utama
  bar.not.forEach(n => {
    mainkanTutsPiano(n.f, sekarang + n.t, n.d, 0.072, true);
  });

  langkahMusik += 1;
}

const tombolMusik = ambil("#bgm-toggle");
function perbaruiTombolMusik() {
  if (!tombolMusik) return;
  tombolMusik.textContent = musikNyala ? "Musik: Nyala" : "Musik: Mati";
  tombolMusik.classList.toggle("aktif", musikNyala);
  tombolMusik.setAttribute("aria-pressed", String(musikNyala));
}
function nyalakanMusik() {
  if (musikNyala) return;
  musikNyala = true;
  perbaruiTombolMusik();
  mainkanSatuBarMusik();
  timerMusik = setInterval(mainkanSatuBarMusik, 2400);
}
function matikanMusik() {
  musikNyala = false;
  perbaruiTombolMusik();
  clearInterval(timerMusik);
  timerMusik = null;
}
if (tombolMusik) {
  tombolMusik.onclick = e => {
    e.stopPropagation();
    if (musikNyala) matikanMusik(); else nyalakanMusik();
  };
}
document.addEventListener("pointerdown", e => {
  if (e.target.closest("button, .bingkai-cerita")) bunyiKlik();
  if (!musikNyala && !e.target.closest("#bgm-toggle")) nyalakanMusik();
}, { passive: true });

function gerak() {
  kuas.clearRect(0, 0, kanvas.width, kanvas.height);
  percik = percik.filter(p => p.u-- > 0);
  for (const p of percik) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    kuas.fillStyle = p.w;
    kuas.fillRect(p.x, p.y, 5, 5);
  }
  if ((jalan = percik.length > 0)) requestAnimationFrame(gerak);
}

function kembang(px, py) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  kanvas.width = innerWidth;
  kanvas.height = innerHeight;
  const warna = ["#ffd25e", "#ff8fb3", "#8fe3d0", "#7a5cff"];
  for (let i = 0; i < 90; i++) {
    const sudut = Math.random() * 7;
    const kecepatan = Math.random() * 5 + 1;
    percik.push({
      x: px,
      y: py,
      vx: Math.cos(sudut) * kecepatan,
      vy: Math.sin(sudut) * kecepatan,
      u: 80,
      w: warna[i % 4]
    });
  }
  if (!jalan) {
    jalan = true;
    gerak();
  }
}

let timerToast;
function tampilToast(pesan) {
  const el = ambil("#toast-kecil");
  if (!el) return;
  el.textContent = pesan;
  el.hidden = false;
  clearTimeout(timerToast);
  timerToast = setTimeout(() => { el.hidden = true; }, 2400);
}

const hitung = ambil("#hitung");
if (hitung) {
  const tik = () => {
    const detik = Math.floor((new Date(2027, 0, 1) - new Date()) / 1000);
    hitung.textContent = detik > 0
      ? `2027 sisa ${Math.floor(detik / 3600)} jam ${Math.floor(detik / 60) % 60} menit ${detik % 60} detik`
      : "Selamat datang, 2027!";
  };
  tik();
  setInterval(tik, 1000);
}

function pasangInteraksiBingkai(fig, ceritaTeks) {
  const panel = fig.querySelector(".panel-cerita");
  const hint = fig.querySelector(".petunjuk-klik");
  const capBtn = fig.querySelector(".cap-btn");
  if (!panel) return;

  const bukaTutup = () => {
    const buka = panel.hidden;
    panel.hidden = !buka;
    fig.setAttribute("aria-expanded", String(buka));
    fig.classList.toggle("terbuka", buka);
    if (buka) {
      panel.textContent = ceritaTeks || "Ceritanya masih disimpan di kepala budok.";
      if (hint) hint.textContent = "Klik lagi buat nutup";
    } else if (hint) {
      hint.textContent = "Klik bingkai buat buka cerita";
    }
  };

  fig.addEventListener("click", e => {
    if (e.target.closest("video, .cap-btn, .hapus-momen-btn")) return;
    bukaTutup();
  });

  fig.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      bukaTutup();
    }
  });

  if (capBtn) {
    capBtn.addEventListener("click", e => {
      e.stopPropagation();
      const dicap = fig.classList.toggle("dicap");
      capBtn.classList.toggle("aktif", dicap);
      capBtn.textContent = dicap ? "Dicap: Sensei Approved ✓" : "Cap: Sensei Approved";
      if (dicap) {
        const r = fig.getBoundingClientRect();
        kembang(r.left + r.width / 2, r.top + r.height / 2);
        bunyiPetasan();
        tampilToast("Momen disahkan sama sensei.");
      }
    });
  }
}

document.querySelectorAll(".bingkai-cerita").forEach(fig => {
  pasangInteraksiBingkai(fig, (fig.dataset.cerita || "").trim());
});

// Catatan traktiran + suara "cup cup cup"
const angkaTraktir = ambil("#angka-traktir");
const tambahTraktir = ambil("#tambah-traktir");
const cupCupBtn = ambil("#cup-cup-btn");
if (angkaTraktir && tambahTraktir) {
  let jumlah = Number(angkaTraktir.textContent) || 7;
  tambahTraktir.onclick = () => {
    jumlah += 1;
    angkaTraktir.textContent = String(jumlah);
    tampilToast("Nambah lagi catatannya. Maaf ya, ukhti.");
  };
}

let audioCupCup;
if (cupCupBtn) {
  cupCupBtn.onclick = async () => {
    const src = cupCupBtn.dataset.audio;
    if (!src) return;
    if (!audioCupCup) {
      audioCupCup = new Audio(src);
      audioCupCup.volume = 1.0;
      audioCupCup.addEventListener("ended", () => cupCupBtn.classList.remove("aktif"));
    }
    try {
      audioCupCup.currentTime = 0;
      cupCupBtn.classList.add("aktif");
      await audioCupCup.play();
      tampilToast("Cup cup cup...");
    } catch {
      cupCupBtn.classList.remove("aktif");
      tampilToast("Suara nggak bisa diputar otomatis, cek file audionya.");
    }
  };
}

// Ornamen setara untuk tiap harapan (baru muncul setelah tombol ditarik)
const VIBE_HARAPAN = {
  panggung: {
    ring: "#ffc6e0",
    tape: "repeating-linear-gradient(45deg,#ff5c93 0 10px,#ffd25e 10px 20px)",
    bg: "radial-gradient(circle at 50% 25%, #ffe69999, transparent 44%), radial-gradient(circle at 20% 58%, #ff9fbd66, transparent 50%), radial-gradient(circle at 80% 58%, #b9a7f266, transparent 50%)",
    dot: "#ff5c93",
    stiker: ["🎤", "🎶", "🎸", "🌟", "🎧", "🎵", "🪩", "🎼", "✨", "🎙️", "🎹", "💫"],
    aksen: "eq"
  },
  kampus: {
    ring: "#c8b8ff",
    tape: "repeating-linear-gradient(45deg,#8d72ff 0 10px,#d7ccff 10px 20px)",
    bg: "radial-gradient(circle at 50% 35%, #e4dcffbb, transparent 60%), radial-gradient(circle at 18% 72%, #ffd9e466, transparent 45%)",
    dot: "#8d72ff",
    stiker: ["🎓", "🏛️", "🪈", "📜", "💡", "🌼", "📚", "🏅", "✏️", "✨", "🌏", "🎀"],
    aksen: "pita"
  },
  kamar: {
    ring: "#ffd8c2",
    tape: "repeating-linear-gradient(45deg,#ff9f76 0 10px,#ffe6d9 10px 20px)",
    bg: "radial-gradient(circle at 50% 40%, #ffe9dccc, transparent 62%), radial-gradient(circle at 82% 28%, #ffd9e466, transparent 45%)",
    dot: "#ff9f76",
    stiker: ["🧸", "🍵", "🫶", "🌸", "🕯️", "☁️", "🛏️", "🧦", "🍓", "💕", "🌙", "☕"],
    aksen: "lampu"
  },
  snbt: {
    ring: "#9fdccb",
    tape: "repeating-linear-gradient(45deg,#38b29a 0 10px,#c8f2e8 10px 20px)",
    bg: "radial-gradient(circle at 50% 40%, #d5f6eebb, transparent 62%), radial-gradient(circle at 16% 30%, #ffe8a366, transparent 45%)",
    dot: "#38b29a",
    stiker: ["🕷️", "⚡", "💪", "🌈", "🎟️", "🏙️", "🔥", "🎯", "💫", "✨", "🕸️", "🚀"],
    aksen: "kilat"
  },
  pemimpin: {
    ring: "#ffe89e",
    tape: "repeating-linear-gradient(45deg,#f59e0b 0 10px,#fef08a 10px 20px)",
    bg: "radial-gradient(circle at 50% 40%, #fff2b2cc, transparent 62%), radial-gradient(circle at 84% 72%, #ff9fbd55, transparent 45%)",
    dot: "#f59e0b",
    stiker: ["📣", "🏆", "🔥", "📌", "💼", "⭐", "🚀", "📋", "🎉", "💛", "👑", "✨"],
    aksen: "pangkat"
  },
  pulih: {
    ring: "#bfe7ff",
    tape: "repeating-linear-gradient(45deg,#56b4e9 0 10px,#d9f2ff 10px 20px)",
    bg: "radial-gradient(circle at 50% 40%, #e2f5ffcc, transparent 62%), radial-gradient(circle at 20% 28%, #cdeee666, transparent 45%)",
    dot: "#56b4e9",
    stiker: ["☀️", "🌷", "🍀", "🕊️", "💛", "✨", "🌤️", "🫧", "🍃", "🌈", "🌻", "🦋"],
    aksen: "embun"
  }
};

function deteksiVibeHarapan(teks, idx = 0) {
  const t = (teks || "").toLowerCase();
  if (t.includes("panggung") || t.includes("nyanyi") || t.includes("vokal") || t.includes("manggung")) return "panggung";
  if (t.includes("ambassador") || t.includes("beasiswa") || t.includes("parlemen") || t.includes("kabumi") || t.includes("kampus")) return "kampus";
  if (t.includes("kamar") || t.includes("drama") || t.includes("akrab") || t.includes("tidur")) return "kamar";
  if (t.includes("snbt") || t.includes("peter") || t.includes("support") || t.includes("kuliah")) return "snbt";
  if (t.includes("pbj") || t.includes("kahim") || t.includes("ketua") || t.includes("organisasi")) return "pemimpin";
  if (t.includes("masalah") || t.includes("happy") || t.includes("sehat") || t.includes("bahagia")) return "pulih";
  const urutanFallback = ["panggung", "kampus", "kamar", "snbt", "pemimpin", "pulih"];
  return urutanFallback[idx % urutanFallback.length];
}

function buatAksenHarapan(jenis) {
  const wrap = document.createElement("div");
  wrap.className = `aksen-harapan aksen-${jenis}`;
  wrap.setAttribute("aria-hidden", "true");

  if (jenis === "eq") {
    for (let i = 0; i < 11; i++) {
      const bar = document.createElement("span");
      bar.style.setProperty("--i", i);
      wrap.appendChild(bar);
    }
  } else if (jenis === "pita") {
    ["🎓", "✦", "📜", "✦", "🏛️", "✦", "🏅"].forEach((item, i) => {
      const s = document.createElement("span");
      s.textContent = item;
      s.style.setProperty("--i", i);
      wrap.appendChild(s);
    });
  } else if (jenis === "lampu") {
    ["🕯️", "✨", "🍵", "✨", "🌸", "✨", "🌙"].forEach((item, i) => {
      const s = document.createElement("span");
      s.textContent = item;
      s.style.setProperty("--i", i);
      wrap.appendChild(s);
    });
  } else if (jenis === "kilat") {
    for (let i = 0; i < 9; i++) {
      const bar = document.createElement("span");
      bar.style.setProperty("--i", i);
      wrap.appendChild(bar);
    }
  } else if (jenis === "pangkat") {
    ["▸", "▸", "🏆", "▸", "▸"].forEach((item, i) => {
      const s = document.createElement("span");
      s.textContent = item;
      s.style.setProperty("--i", i);
      wrap.appendChild(s);
    });
  } else {
    ["🫧", "☀️", "🫧", "🌷", "🫧", "🍀", "🫧"].forEach((item, i) => {
      const s = document.createElement("span");
      s.textContent = item;
      s.style.setProperty("--i", i);
      wrap.appendChild(s);
    });
  }
  return wrap;
}

function terapkanVibeHarapan(teks, idx = 0) {
  const seksi = ambil(".seksi-toples");
  const kartu = ambil(".kartu-toples");
  const wadahStiker = ambil("#stiker-vibe-toples");
  if (!seksi || !kartu) return;

  const kunci = deteksiVibeHarapan(teks, idx);
  const v = VIBE_HARAPAN[kunci];

  seksi.classList.add("vibe-aktif");
  seksi.dataset.vibe = kunci;
  kartu.style.setProperty("--vibe-ring", v.ring);
  kartu.style.setProperty("--vibe-tape", v.tape);
  seksi.style.setProperty("--vibe-bg", v.bg);
  seksi.style.setProperty("--vibe-dot", v.dot);

  kartu.querySelector(".aksen-harapan")?.remove();
  kartu.appendChild(buatAksenHarapan(v.aksen));

  if (wadahStiker) {
    wadahStiker.innerHTML = "";
    const posisi = [
      "top:-30px;left:12%;rotate:-18deg",
      "top:-30px;right:12%;rotate:18deg",
      "top:10%;left:-42px;rotate:-14deg",
      "top:10%;right:-42px;rotate:14deg",
      "top:38%;left:-56px;rotate:10deg",
      "top:38%;right:-56px;rotate:-10deg",
      "top:68%;left:-46px;rotate:-16deg",
      "top:68%;right:-46px;rotate:16deg",
      "bottom:-32px;left:15%;rotate:12deg",
      "bottom:-32px;right:15%;rotate:-12deg",
      "top:-14px;left:42%;rotate:-6deg",
      "bottom:-14px;left:48%;rotate:8deg"
    ];
    v.stiker.forEach((ikon, i) => {
      const el = document.createElement("span");
      el.className = "stiker-vibe-item";
      el.textContent = ikon;
      el.style.cssText = `${posisi[i % posisi.length]};animation-delay:-${i * 0.22}s`;
      wadahStiker.appendChild(el);
    });
  }
}

const toples = ambil("#toples");
if (toples) {
  const isi = JSON.parse(toples.dataset.harapan || "[]");
  let urutan = 0;
  toples.onclick = () => {
    if (!isi.length) return;
    const idx = urutan++ % isi.length;
    const teks = isi[idx];
    ambil("#gulungan").textContent = teks;
    toples.textContent = "Tarik lagi";
    terapkanVibeHarapan(teks, idx);
    kembang(innerWidth * 0.5, innerHeight * 0.5);
  };
  let kabur = 0;
  const no = ambil("#nggak");
  const lari = () => {
    if (++kabur > 4) {
      no.textContent = "Ya udah, ngaku aja dikit";
      no.style.translate = "0 0";
      return;
    }
    no.style.translate = `${(Math.random() - 0.5) * 180}px ${Math.random() * 60 + 20}px`;
  };
  no.onclick = lari;
  ambil("#iya").onclick = () => {
    const akhir = ambil("#akhir");
    akhir.textContent = akhir.dataset.teks;
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        kembang(Math.random() * innerWidth, Math.random() * innerHeight * 0.6);
        bunyiPetasan();
      }, i * 350);
    }
  };
}

// Hiasan di pinggir layar
["🎀","⭐","🌸","🎈","🧸","🎵","🍓","✨","🐰","🎉","💌","🌷"].forEach((ikon, i) => {
  const span = document.createElement("span");
  span.textContent = ikon;
  span.style.cssText = `top:${(i >> 1) * 16 + 3 + (i % 2) * 7}%;${i % 2 ? "right" : "left"}:${1 + i % 3 * 2}%;font-size:${1.4 + i % 3 * 0.5}rem;animation-delay:-${i * 0.4}s`;
  ambil("#hiasan").appendChild(span);
});

// Tambah & hapus kenangan langsung dari halaman web
const KUNCI_MOMEN = "tata_2026_momen_tambahan_v1";
const wadahTambahan = ambil("#arsip-tambahan");
const bukaFormBtn = ambil("#buka-form-momen");
const formTambah = ambil("#form-tambah-momen");
const batalFormBtn = ambil("#batal-form-momen");
const hapusSemuaBtn = ambil("#hapus-semua-tambahan");

function bacaMomenTambahan() {
  try {
    const tersimpan = localStorage.getItem(KUNCI_MOMEN);
    const data = tersimpan ? JSON.parse(tersimpan) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function simpanMomenTambahan(daftar) {
  try {
    localStorage.setItem(KUNCI_MOMEN, JSON.stringify(daftar));
  } catch {
    tampilToast("Penyimpanan browser penuh, coba pakai foto yang lebih kecil.");
  }
}

function tampilkanMomenTambahan() {
  if (!wadahTambahan) return;
  const daftar = bacaMomenTambahan();
  wadahTambahan.innerHTML = "";
  if (hapusSemuaBtn) hapusSemuaBtn.hidden = daftar.length === 0;
  const jumlahAwal = document.querySelectorAll(".album .baris:not(.baris-tambah)").length;

  daftar.forEach((m, idx) => {
    const baris = document.createElement("div");
    baris.className = "baris";

    const fig = document.createElement("figure");
    fig.className = `f${((jumlahAwal + idx) % 6) + 1} bingkai-cerita`;
    fig.setAttribute("role", "button");
    fig.setAttribute("tabindex", "0");
    fig.setAttribute("aria-expanded", "false");

    const stiker = document.createElement("span");
    stiker.className = "stiker";
    stiker.setAttribute("aria-hidden", "true");
    stiker.textContent = m.stiker || "✨";
    fig.appendChild(stiker);

    if (m.fotoData) {
      const img = document.createElement("img");
      img.src = m.fotoData;
      img.alt = m.ket || m.judul;
      fig.appendChild(img);
    }

    const cap = document.createElement("figcaption");
    const judul = document.createElement("b");
    judul.textContent = `${jumlahAwal + idx + 1}. ${m.judul}`;
    cap.appendChild(judul);
    cap.append(m.ket || "");

    const hint = document.createElement("span");
    hint.className = "petunjuk-klik";
    hint.textContent = "Klik bingkai buat buka cerita";
    cap.appendChild(hint);
    fig.appendChild(cap);

    const panel = document.createElement("div");
    panel.className = "panel-cerita";
    panel.hidden = true;
    fig.appendChild(panel);

    const capBtn = document.createElement("button");
    capBtn.type = "button";
    capBtn.className = "cap-btn";
    capBtn.textContent = "Cap: Sensei Approved";
    fig.appendChild(capBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "hapus-momen-btn";
    delBtn.textContent = "Hapus kenangan";
    delBtn.addEventListener("click", e => {
      e.stopPropagation();
      if (!confirm(`Hapus kenangan "${m.judul}"?`)) return;
      const sisa = bacaMomenTambahan().filter((_, i) => i !== idx);
      simpanMomenTambahan(sisa);
      tampilkanMomenTambahan();
      tampilToast("Kenangan tambahan dihapus.");
    });
    fig.appendChild(delBtn);

    const aside = document.createElement("aside");
    const catatan = document.createElement("p");
    catatan.textContent = m.catatan || "catatan tambahan";
    aside.appendChild(catatan);

    baris.appendChild(fig);
    baris.appendChild(aside);
    wadahTambahan.appendChild(baris);

    pasangInteraksiBingkai(fig, m.cerita || "");
  });
}

if (hapusSemuaBtn) {
  hapusSemuaBtn.onclick = () => {
    if (!confirm("Hapus semua kenangan tambahan di browser ini?")) return;
    localStorage.removeItem(KUNCI_MOMEN);
    tampilkanMomenTambahan();
    tampilToast("Semua kenangan tambahan sudah dihapus.");
  };
}

if (bukaFormBtn && formTambah) {
  formTambah.hidden = true;
  bukaFormBtn.setAttribute("aria-expanded", "false");
  bukaFormBtn.onclick = () => {
    const buka = formTambah.hidden;
    formTambah.hidden = !buka;
    bukaFormBtn.setAttribute("aria-expanded", String(buka));
    if (buka) {
      formTambah.scrollIntoView({ behavior: "smooth", block: "nearest" });
      ambil("#momen-judul")?.focus();
    }
  };
}
if (batalFormBtn && formTambah && bukaFormBtn) {
  batalFormBtn.onclick = () => {
    formTambah.hidden = true;
    bukaFormBtn.setAttribute("aria-expanded", "false");
  };
}

function bacaFoto(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

if (formTambah) {
  formTambah.addEventListener("submit", async e => {
    e.preventDefault();
    const judul = ambil("#momen-judul").value.trim();
    const ket = ambil("#momen-ket").value.trim();
    const stiker = (ambil("#momen-stiker").value || "✨").trim();
    const cerita = ambil("#momen-cerita").value.trim();
    const catatan = (ambil("#momen-catatan").value || "catatan tambahan").trim();
    const inputFoto = ambil("#momen-foto");
    const file = inputFoto && inputFoto.files ? inputFoto.files[0] : null;

    let fotoData = "";
    try {
      fotoData = await bacaFoto(file);
    } catch {
      tampilToast("Gagal baca file foto.");
      return;
    }

    const daftar = bacaMomenTambahan();
    daftar.push({ judul, ket, stiker, cerita, catatan, fotoData });
    simpanMomenTambahan(daftar);
    tampilkanMomenTambahan();

    formTambah.reset();
    ambil("#momen-stiker").value = "✨";
    formTambah.hidden = true;
    if (bukaFormBtn) bukaFormBtn.setAttribute("aria-expanded", "false");
    kembang(innerWidth * 0.5, innerHeight * 0.5);
    bunyiPetasan();
    tampilToast("Bingkai kenangan baru tersimpan.");
  });
}

tampilkanMomenTambahan();