// ============================================================
// formula-data.js
// Database lengkap rumus & data pedagogis 7 bangun ruang
// ============================================================

export const FORMULA_DATA = {

  kubus: {
    nama: "Kubus",
    icon: '<i class="ph-fill ph-cube"></i>',
    color: "#6C8EF2",
    deskripsi: "Bangun ruang istimewa dengan 6 sisi berbentuk persegi yang semuanya berukuran sama.",
    dimensi: { s: 4 },
    dimensiLabels: { s: "sisi" },
    rumus: {
      volume: {
        label: "Volume Kubus",
        formula: "V = s³",
        formulaExpanded: "V = s × s × s",
        satuan: "cm³",
        penjelasan: "Karena semua sisi sama panjang (s), volume = s dipangkat tiga.",
        calculate: (d) => Math.pow(d.s, 3)
      },
      luasPermukaan: {
        label: "Luas Permukaan Kubus",
        formula: "L = 6s²",
        formulaExpanded: "L = 6 × s × s",
        satuan: "cm²",
        penjelasan: "Kubus punya 6 sisi, masing-masing seluas s × s = s².",
        calculate: (d) => 6 * Math.pow(d.s, 2)
      }
    },
    animationSteps: [
      {
        step: 1, delay: 0, duration: 1500,
        highlight: "satu_sisi",
        text: "Satu sisi kubus = s × s = s²",
        subText: "Semua sisi kubus berbentuk persegi yang sama besar"
      },
      {
        step: 2, delay: 1500, duration: 1500,
        highlight: "semua_sisi",
        text: "6 sisi × s² = Luas Permukaan",
        subText: "Kubus memiliki tepat 6 sisi"
      },
      {
        step: 3, delay: 3000, duration: 2000,
        highlight: "tinggi",
        text: "Volume = s × s × s",
        subText: "Sama seperti balok, tapi p = l = t = s"
      },
      {
        step: 4, delay: 5000, duration: 1000,
        highlight: "all",
        text: "V = s³",
        subText: "Rumus akhir Volume Kubus",
        showFullFormula: true
      }
    ]
  },

  balok: {
    nama: "Balok",
    icon: '<i class="ph-fill ph-package"></i>',
    color: "#F2856C",
    deskripsi: "Bangun ruang yang memiliki 6 sisi berbentuk persegi panjang, dengan 3 pasang sisi yang berhadapan sama besar.",
    dimensi: { p: 5, l: 3, t: 4 },
    dimensiLabels: { p: "panjang", l: "lebar", t: "tinggi" },
    rumus: {
      volume: {
        label: "Volume Balok",
        formula: "V = p × l × t",
        formulaExpanded: "V = panjang × lebar × tinggi",
        satuan: "cm³",
        penjelasan: "Volume adalah banyaknya ruang yang ditempati oleh suatu benda.",
        calculate: (d) => d.p * d.l * d.t
      },
      luasPermukaan: {
        label: "Luas Permukaan Balok",
        formula: "L = 2(pl + pt + lt)",
        formulaExpanded: "L = 2 × (p×l + p×t + l×t)",
        satuan: "cm²",
        penjelasan: "Luas permukaan adalah jumlah luas semua sisi yang membungkus balok.",
        calculate: (d) => 2 * (d.p * d.l + d.p * d.t + d.l * d.t)
      }
    },
    animationSteps: [
      {
        step: 1, delay: 0, duration: 1500,
        highlight: "alas",
        text: "Luas Alas = p × l",
        subText: "Alas balok berbentuk persegi panjang"
      },
      {
        step: 2, delay: 1500, duration: 2000,
        highlight: "tinggi",
        text: "Volume = Luas Alas × Tinggi",
        subText: "Bayangkan menumpuk lapisan alas sebanyak tinggi balok"
      },
      {
        step: 3, delay: 3500, duration: 1000,
        highlight: "all",
        text: "V = p × l × t",
        subText: "Rumus akhir Volume Balok",
        showFullFormula: true
      }
    ]
  },

  prisma: {
    nama: "Prisma Segitiga",
    icon: '<i class="ph-fill ph-triangle"></i>',
    color: "#8ED26C",
    deskripsi: "Bangun ruang yang memiliki alas dan tutup berbentuk segitiga yang identik, serta 3 sisi tegak berbentuk persegi panjang.",
    dimensi: { a: 4, t_segitiga: 3.46, t_prisma: 6 },
    dimensiLabels: { a: "alas segitiga", t_segitiga: "tinggi segitiga", t_prisma: "tinggi prisma" },
    rumus: {
      volume: {
        label: "Volume Prisma Segitiga",
        formula: "V = ½ × a × t₁ × t₂",
        formulaExpanded: "V = Luas Alas × Tinggi Prisma",
        satuan: "cm³",
        penjelasan: "Volume prisma = luas alas segitiga dikalikan tinggi prisma.",
        calculate: (d) => 0.5 * d.a * d.t_segitiga * d.t_prisma
      },
      luasPermukaan: {
        label: "Luas Permukaan Prisma",
        formula: "L = 2 × L.alas + K.alas × t",
        formulaExpanded: "L = (2 × ½ × a × t₁) + (keliling alas × t₂)",
        satuan: "cm²",
        penjelasan: "Jumlah 2 segitiga alas/tutup ditambah 3 sisi tegak.",
        calculate: (d) => 2 * (0.5 * d.a * d.t_segitiga) + (d.a * 3) * d.t_prisma
      }
    },
    animationSteps: [
      {
        step: 1, delay: 0, duration: 1500,
        highlight: "alas",
        text: "Luas Alas = ½ × a × t",
        subText: "Alas berbentuk segitiga"
      },
      {
        step: 2, delay: 1500, duration: 2000,
        highlight: "tinggi",
        text: "Volume = Luas Alas × Tinggi Prisma",
        subText: "Bayangkan segitiga ditarik ke atas"
      },
      {
        step: 3, delay: 3500, duration: 1000,
        highlight: "all",
        text: "V = ½ × a × t₁ × t₂",
        subText: "Rumus akhir Volume Prisma Segitiga",
        showFullFormula: true
      }
    ]
  },

  limas: {
    nama: "Limas Segiempat",
    icon: '<i class="ph-fill ph-pyramid"></i>',
    color: "#F2D16C",
    deskripsi: "Bangun ruang yang memiliki alas berbentuk persegi dan 4 sisi tegak berbentuk segitiga yang bertemu di satu titik puncak.",
    dimensi: { s: 4, t: 5 },
    dimensiLabels: { s: "sisi alas", t: "tinggi" },
    rumus: {
      volume: {
        label: "Volume Limas Segiempat",
        formula: "V = ⅓ × L.alas × t",
        formulaExpanded: "V = ⅓ × s² × t",
        satuan: "cm³",
        penjelasan: "Volume limas = sepertiga dari luas alas dikalikan tinggi.",
        calculate: (d) => (1 / 3) * Math.pow(d.s, 2) * d.t
      },
      luasPermukaan: {
        label: "Luas Permukaan Limas",
        formula: "L = L.alas + 4 × L.sisi",
        formulaExpanded: "L = s² + 4 × (½ × s × s.miring)",
        satuan: "cm²",
        penjelasan: "Jumlah luas alas persegi ditambah 4 segitiga sisi tegak.",
        calculate: (d) => {
          const sMiring = Math.sqrt(Math.pow(d.t, 2) + Math.pow(d.s / 2, 2));
          return Math.pow(d.s, 2) + 4 * (0.5 * d.s * sMiring);
        }
      }
    },
    animationSteps: [
      {
        step: 1, delay: 0, duration: 1500,
        highlight: "alas",
        text: "Luas Alas = s × s = s²",
        subText: "Alas limas berbentuk persegi"
      },
      {
        step: 2, delay: 1500, duration: 2000,
        highlight: "puncak",
        text: "Volume = ⅓ × Luas Alas × Tinggi",
        subText: "Limas = sepertiga dari balok yang mengelilinginya"
      },
      {
        step: 3, delay: 3500, duration: 1000,
        highlight: "all",
        text: "V = ⅓ × s² × t",
        subText: "Rumus akhir Volume Limas Segiempat",
        showFullFormula: true
      }
    ]
  },

  kerucut: {
    nama: "Kerucut",
    icon: '<i class="ph-fill ph-traffic-cone"></i>',
    color: "#D26CE0",
    deskripsi: "Bangun ruang yang memiliki alas berbentuk lingkaran dan satu titik puncak, dengan selimut berbentuk sektor lingkaran.",
    dimensi: { r: 3, t: 5 },
    dimensiLabels: { r: "jari-jari", t: "tinggi" },
    rumus: {
      volume: {
        label: "Volume Kerucut",
        formula: "V = ⅓ × π × r² × t",
        formulaExpanded: "V = ⅓ × π × r × r × t",
        satuan: "cm³",
        penjelasan: "Volume kerucut = sepertiga dari volume tabung dengan alas dan tinggi yang sama.",
        calculate: (d) => (1 / 3) * Math.PI * Math.pow(d.r, 2) * d.t
      },
      luasPermukaan: {
        label: "Luas Permukaan Kerucut",
        formula: "L = π × r × (r + s)",
        formulaExpanded: "L = π × r² + π × r × s",
        satuan: "cm²",
        penjelasan: "Jumlah luas lingkaran alas dan selimut kerucut.",
        calculate: (d) => {
          const s = Math.sqrt(Math.pow(d.r, 2) + Math.pow(d.t, 2));
          return Math.PI * d.r * (d.r + s);
        }
      }
    },
    animationSteps: [
      {
        step: 1, delay: 0, duration: 1500,
        highlight: "alas",
        text: "Luas Alas = π × r²",
        subText: "Alas kerucut berbentuk lingkaran"
      },
      {
        step: 2, delay: 1500, duration: 2000,
        highlight: "selimut",
        text: "Selimut = sektor lingkaran",
        subText: "Selimut membuka menjadi kipas"
      },
      {
        step: 3, delay: 3500, duration: 1500,
        highlight: "tinggi",
        text: "Volume = ⅓ × π × r² × t",
        subText: "Kerucut = sepertiga volume tabung",
        showFullFormula: true
      }
    ]
  },

  tabung: {
    nama: "Tabung",
    icon: '<i class="ph-fill ph-cylinder"></i>',
    color: "#6CD2D2",
    deskripsi: "Bangun ruang yang memiliki 2 alas berbentuk lingkaran yang identik dan selimut berbentuk persegi panjang saat dibuka.",
    dimensi: { r: 3, t: 5 },
    dimensiLabels: { r: "jari-jari", t: "tinggi" },
    rumus: {
      volume: {
        label: "Volume Tabung",
        formula: "V = π × r² × t",
        formulaExpanded: "V = π × r × r × t",
        satuan: "cm³",
        penjelasan: "Volume tabung = luas lingkaran alas dikali tinggi tabung.",
        calculate: (d) => Math.PI * Math.pow(d.r, 2) * d.t
      },
      luasPermukaan: {
        label: "Luas Permukaan Tabung",
        formula: "L = 2πr(r + t)",
        formulaExpanded: "L = 2 × π × r² + 2 × π × r × t",
        satuan: "cm²",
        penjelasan: "Jumlah 2 lingkaran (atas-bawah) dan 1 persegi panjang selimut.",
        calculate: (d) => 2 * Math.PI * d.r * (d.r + d.t)
      }
    },
    animationSteps: [
      {
        step: 1, delay: 0, duration: 1500,
        highlight: "alas",
        text: "Luas Alas = π × r²",
        subText: "Alas tabung berbentuk lingkaran"
      },
      {
        step: 2, delay: 1500, duration: 2000,
        highlight: "selimut",
        text: "Selimut = persegi panjang",
        subText: "Panjang selimut = keliling lingkaran = 2πr"
      },
      {
        step: 3, delay: 3500, duration: 1500,
        highlight: "all",
        text: "V = π × r² × t",
        subText: "Rumus akhir Volume Tabung",
        showFullFormula: true
      }
    ]
  },

  bola: {
    nama: "Bola",
    icon: '<i class="ph-fill ph-basketball"></i>',
    color: "#F29C6C",
    deskripsi: "Bangun ruang sempurna yang setiap titik permukaannya berjarak sama dari titik pusat. Tidak bisa dijaring-jaringkan secara flat.",
    dimensi: { r: 3 },
    dimensiLabels: { r: "jari-jari" },
    rumus: {
      volume: {
        label: "Volume Bola",
        formula: "V = ⁴⁄₃ × π × r³",
        formulaExpanded: "V = ⁴⁄₃ × π × r × r × r",
        satuan: "cm³",
        penjelasan: "Volume bola = empat pertiga dikali π dikali r pangkat tiga.",
        calculate: (d) => (4 / 3) * Math.PI * Math.pow(d.r, 3)
      },
      luasPermukaan: {
        label: "Luas Permukaan Bola",
        formula: "L = 4 × π × r²",
        formulaExpanded: "L = 4 × π × r × r",
        satuan: "cm²",
        penjelasan: "Luas permukaan bola = 4 kali luas lingkaran besar (seperti kulit jeruk).",
        calculate: (d) => 4 * Math.PI * Math.pow(d.r, 2)
      }
    },
    animationSteps: [
      {
        step: 1, delay: 0, duration: 1500,
        highlight: "irisan",
        text: "Lingkaran besar = π × r²",
        subText: "Irisan terbesar dari bola"
      },
      {
        step: 2, delay: 1500, duration: 2000,
        highlight: "kulit",
        text: "Luas Permukaan = 4 × π × r²",
        subText: "Seperti kulit jeruk, sama dengan 4 lingkaran besar"
      },
      {
        step: 3, delay: 3500, duration: 1500,
        highlight: "all",
        text: "V = ⁴⁄₃ × π × r³",
        subText: "Rumus akhir Volume Bola",
        showFullFormula: true
      }
    ]
  }
};

// Urutan tampilan di menu
export const SHAPE_ORDER = ['kubus', 'balok', 'prisma', 'limas', 'kerucut', 'tabung', 'bola'];
