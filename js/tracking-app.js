var app = new Vue({
  el: "#app",

  data: {
    // ===== Tracking Buku =====
    inputISBN: "",
    hasilBuku: undefined,

    // ===== Tracking DO =====
    inputDO: "",
    hasilDO: undefined,

    paket: [
      { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
      { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
    ],

    tracking: {
      "DO2025-001": {
        nomor: "DO2025-001",
        nim: "123456789",
        nama: "Rina Wulandari",
        ekspedisi: "JNE Regular",
        tanggal: "2025-08-25",
        paket: "PAKET-UT-001",
        total: 120000,
        perjalanan: [
          { waktu: "2025-08-25 10:12", keterangan: "Penerimaan di Loket" },
          { waktu: "2025-08-25 14:07", keterangan: "Tiba di Hub Jakarta" }
        ]
      }
    },

    form: {
      nomor: "",
      nim: "",
      nama: "",
      ekspedisi: "",
      paket: "",
      tanggal: "",
      total: 0
    }
  },

  computed: {
    nomorBaru() {
      let year = new Date().getFullYear();
      let index = Object.keys(this.tracking).length + 1;
      let seq = index.toString().padStart(3, "0");
      return `DO${year}-${seq}`;
    },

    detailPaket() {
      return this.paket.find(p => p.kode === this.form.paket) || null;
    }
  },

  watch: {
    nomorBaru(n) {
      this.form.nomor = n;
    },

    form: {
      handler(v) {
        let pkt = this.paket.find(p => p.kode === v.paket);
        this.form.total = pkt ? pkt.harga : 0;
      },
      deep: true
    }
  },

  mounted() {
    this.form.nomor = this.nomorBaru;
  },

  methods: {
    // ==================== BUKU ====================
    cariBuku() {
      const buku = dataBahanAjar.find(b => b.isbn === this.inputISBN);
      this.hasilBuku = buku || null;
    },

    // ==================== DO ====================
    cariDO() {
      this.hasilDO = this.tracking[this.inputDO] || null;
    },

    tambahDO() {
      if (!this.form.nim || !this.form.nama || !this.form.paket) {
        alert("Lengkapi semua data!");
        return;
      }

      this.tracking[this.form.nomor] = JSON.parse(JSON.stringify(this.form));

      alert("DO berhasil ditambahkan!");

      this.form = {
        nomor: this.nomorBaru,
        nim: "",
        nama: "",
        ekspedisi: "",
        paket: "",
        tanggal: "",
        total: 0
      };
    }
  }
});
