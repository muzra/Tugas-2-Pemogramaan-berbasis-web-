// js/stok-app.js   (Vue 2)
var app = new Vue({
  el: '#app',
  data: {
    // master lists
    upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
    kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],

    // data stok (contoh) --- pastikan struktur sesuai: kode, judul, kategori, upbjj, lokasiRak, harga, qty, safety, catatanHTML
    stok: [
      {
        kode: "EKMA4116",
        judul: "Pengantar Manajemen",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A3",
        harga: 65000,
        qty: 28,
        safety: 20,
        catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
      },
      {
        kode: "EKMA4115",
        judul: "Pengantar Akuntansi",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A4",
        harga: 60000,
        qty: 7,
        safety: 15,
        catatanHTML: "<strong>Cover baru</strong>"
      },
      {
        kode: "BIOL4201",
        judul: "Biologi Umum (Praktikum)",
        kategori: "Praktikum",
        upbjj: "Surabaya",
        lokasiRak: "R3-B2",
        harga: 80000,
        qty: 12,
        safety: 10,
        catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
      },
      {
        kode: "FISIP4001",
        judul: "Dasar-Dasar Sosiologi",
        kategori: "MK Pilihan",
        upbjj: "Makassar",
        lokasiRak: "R2-C1",
        harga: 55000,
        qty: 2,
        safety: 8,
        catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
      }
    ],

    // filter / sort / controls
    filterUpbjj: '',
    filterKategori: '',
    filterMenipis: false,
    filterKosong: false,
    sortBy: 'judul', // 'judul' | 'qty' | 'harga'
    sortDir: 'asc', // 'asc' | 'desc'

    // pagination (optional)
    page: 1,
    PAGE_SIZE: 20,

    // form add/edit
    form: {
      kode: '',
      judul: '',
      kategori: '',
      upbjj: '',
      lokasiRak: '',
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: ''
    },
    editingIndex: -1 // -1 = adding, >=0 = editing index in stok array
  },
  computed: {
    // dependent kategori list (if upbjj selected you may filter categories present there)
    kategoriForSelectedUpbjj: function () {
      if (!this.filterUpbjj) return this.kategoriList.slice();
      var set = {};
      this.stok.forEach(function (r) {
        if (r.upbjj === this.filterUpbjj) set[r.kategori] = true;
      }.bind(this));
      var arr = Object.keys(set);
      return arr.length ? arr : this.kategoriList.slice();
    },

    // filtered + sorted results (single computed to avoid recompute in multiple places)
    hasilFilterSorted: function () {
      var arr = this.stok.slice();

      // filters
      if (this.filterUpbjj) {
        arr = arr.filter(function (r) { return r.upbjj === this.filterUpbjj; }.bind(this));
      }
      if (this.filterKategori) {
        arr = arr.filter(function (r) { return r.kategori === this.filterKategori; }.bind(this));
      }
      if (this.filterMenipis) {
        arr = arr.filter(function (r) { return Number(r.qty) < Number(r.safety); });
      }
      if (this.filterKosong) {
        arr = arr.filter(function (r) { return Number(r.qty) === 0; });
      }

      // sorting
      var key = this.sortBy;
      var dir = this.sortDir === 'asc' ? 1 : -1;
      arr.sort(function (a, b) {
        var va = a[key], vb = b[key];
        // if undefined, treat as empty string/0
        if (va === undefined) va = '';
        if (vb === undefined) vb = '';
        if (typeof va === 'string') va = va.toLowerCase();
        if (typeof vb === 'string') vb = vb.toLowerCase();
        if (va > vb) return dir;
        if (va < vb) return -dir;
        return 0;
      });
      return arr;
    },

    // for template binding: paginated slice (or all if not using pagination)
    hasilFilter: function () {
      // simple: no pagination by default (if you want pagination, change this)
      return this.hasilFilterSorted;
      // to enable pagination uncomment below:
      // var start = (this.page - 1) * this.PAGE_SIZE;
      // return this.hasilFilterSorted.slice(start, start + this.PAGE_SIZE);
    }
  },
  methods: {
    // formatting
    formatCurrency: function (n) {
      return Number(n).toLocaleString('id-ID');
    },

    // status CSS class helper (used if you want)
    statusClass: function (item) {
      if (Number(item.qty) === 0) return 'status-kosong';
      if (Number(item.qty) < Number(item.safety)) return 'status-menipis';
      return 'status-aman';
    },

    // open an item for edit: populate form and set editingIndex
    editStok: function (item) {
      var idx = this.stok.findIndex(function (r) { return r.kode === item.kode; });
      if (idx === -1) return alert('Item tidak ditemukan untuk edit.');
      this.editingIndex = idx;
      // deep copy values into form
      this.form = JSON.parse(JSON.stringify(this.stok[idx]));
      // ensure numbers
      this.form.qty = Number(this.form.qty);
      this.form.safety = Number(this.form.safety);
      this.form.harga = Number(this.form.harga || 0);
      // scroll to form (optional)
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // cancel editing
    cancelEdit: function () {
      this.editingIndex = -1;
      this.resetForm();
    },

    // add new or save edit
    tambahData: function () {
      // validation simple
      if (!this.form.kode || !this.form.judul || !this.form.kategori || !this.form.upbjj) {
        return alert('Lengkapi kode, judul, kategori, dan UT-daerah.');
      }
      if (this.form.qty < 0 || this.form.safety < 0 || this.form.harga < 0) {
        return alert('qty / safety / harga tidak boleh negatif.');
      }

      if (this.editingIndex >= 0) {
        // save edit
        Vue.set(this.stok, this.editingIndex, JSON.parse(JSON.stringify(this.form)));
        this.editingIndex = -1;
        this.resetForm();
        alert('Perubahan tersimpan.');
        return;
      }

      // adding: ensure kode unik (simple check)
      var exists = this.stok.some(function (r) { return r.kode === this.form.kode; }.bind(this));
      if (exists) {
        return alert('Kode sudah ada. Gunakan kode unik.');
      }

      // push new item
      var newItem = JSON.parse(JSON.stringify(this.form));
      this.stok.unshift(newItem);
      this.resetForm();
      alert('Item berhasil ditambahkan.');
    },

    // reset input form
    resetForm: function () {
      this.form = {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      };
    },

    // reset filters
    resetFilter: function () {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterMenipis = false;
      this.filterKosong = false;
      this.sortBy = 'judul';
      this.sortDir = 'asc';
      this.page = 1;
    }
  },
  watch: {
    // watchers as required by tugas (minimal 2)
    filterUpbjj: function (nv, ov) {
      // when upbjj filter changes, reset page and kategori
      this.filterKategori = '';
      this.page = 1;
      console.log('filterUpbjj changed:', nv);
    },
    filterMenipis: function (nv) {
      this.page = 1;
      console.log('filterMenipis toggled:', nv);
    }
  }
});
