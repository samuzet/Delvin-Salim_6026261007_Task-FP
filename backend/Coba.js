const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;

const CACHE_TTL_MS = 3000;
const SYNC_TIMEOUT_MS = 5000;

const VALID_ROLES = [
  'Warehouse Staff',
  'Warehouse Supervisor',
  'Administrator',
  'Super Admin',
];

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'wms_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-user-role'],
  })
);
app.use(express.json());

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendResponse(
      res,
      400,
      'FAILED',
      'Parameter filtering mengandung karakter tidak valid.',
      null
    );
  }
  next(err);
});

function sendResponse(res, code, status, message, data = null) {
  return res.status(code).json({
    status,
    code,
    message,
    data,
  });
}

// UTILITY SERVICE LAYER
const LoginUtilityService = {
  validateRole(req) {
    const rawRole = req.headers['x-user-role'];
    const trimmedRole = typeof rawRole === 'string' ? rawRole.trim() : '';

    if (!trimmedRole || !VALID_ROLES.includes(trimmedRole)) {
      return {
        authorized: false,
        role: trimmedRole || 'Unknown',
      };
    }

    return {
      authorized: true,
      role: trimmedRole,
    };
  },
};

const RiwayatLogUtilityService = {
  async recordLog({
    userRole,
    layanan,
    endpoint,
    httpMethod,
    statusEksekusi,
    httpCode,
    detailAktivitas,
  }) {
    try {
      await pool.query(
        `INSERT INTO riwayat_log
          (user_role, layanan, endpoint, http_method, status_eksekusi, http_code, detail_aktivitas)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          userRole || 'Unknown',
          layanan,
          endpoint,
          httpMethod,
          statusEksekusi,
          httpCode,
          detailAktivitas,
        ]
      );
    } catch (logErr) {
      console.error('[RiwayatLogUtilityService] Gagal menulis log:', logErr.code || logErr.message);
    }
  },

  async getRecentLogs(limit = 25) {
    const safeLimit = Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 25;
    const [rows] = await pool.query(
      `SELECT log_id, user_role, layanan, endpoint, http_method, status_eksekusi, http_code, detail_aktivitas, created_at
       FROM riwayat_log
       ORDER BY created_at DESC, log_id DESC
       LIMIT ?`,
      [safeLimit]
    );
    return rows;
  },
};

// ENTITY SERVICE LAYER
const StockEntityService = {
  async getAllStocksWithBarang() {
    const [rows] = await pool.query(
      `SELECT
         s.stock_id,
         s.kode_barang,
         b.nama_barang,
         b.kategori,
         b.satuan,
         s.jumlah_stok,
         s.min_stok,
         CASE
           WHEN s.jumlah_stok <= 0 THEN 'Out of Stock'
           WHEN s.jumlah_stok <= s.min_stok THEN 'Low Stock'
           ELSE 'Available'
         END AS status_ketersediaan,
         s.lokasi_rak,
         s.updated_at
       FROM stocks s
       INNER JOIN barang b ON s.kode_barang = b.kode_barang
       ORDER BY b.kode_barang ASC`
    );
    return rows;
  },

  async getStockById(stockId) {
    const [rows] = await pool.query(
      `SELECT
         stock_id,
         kode_barang,
         jumlah_stok,
         min_stok,
         CASE
           WHEN jumlah_stok <= 0 THEN 'Out of Stock'
           WHEN jumlah_stok <= min_stok THEN 'Low Stock'
           ELSE 'Available'
         END AS status_ketersediaan,
         lokasi_rak,
         updated_at
       FROM stocks
       WHERE stock_id = ?
       LIMIT 1`,
      [stockId]
    );
    return rows[0] || null;
  },
};

const BarangEntityService = {
  async getBarangByKode(kodeBarang) {
    const [rows] = await pool.query(
      `SELECT kode_barang, nama_barang, kategori, satuan, created_at, updated_at
       FROM barang
       WHERE kode_barang = ?
       LIMIT 1`,
      [kodeBarang]
    );
    return rows[0] || null;
  },
};

const stockCache = {
  items: null,
  lastSyncedAtMs: 0,
  lastSyncedAtIso: null,

  isOutdated() {
    if (!this.items || !this.lastSyncedAtMs) return true;
    return Date.now() - this.lastSyncedAtMs > CACHE_TTL_MS;
  },

  update(items) {
    this.items = items;
    this.lastSyncedAtMs = Date.now();
    this.lastSyncedAtIso = new Date(this.lastSyncedAtMs).toISOString();
    return this.lastSyncedAtIso;
  },
};

// MICRO SERVICE LAYER
const FilteringStockMicroService = {
  KEYWORD_REGEX: /^[a-zA-Z0-9\s\-_.]*$/,
  CATEGORY_REGEX: /^[a-zA-Z0-9\s&\-_]*$/,
  ALLOWED_STATUSES: ['', 'all', 'available', 'low stock', 'out of stock'],

  validateFilterInput(rawBody) {
    const body =
      rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody) ? rawBody : {};

    const keyword = body.keyword === undefined || body.keyword === null ? '' : body.keyword;
    const category = body.category === undefined || body.category === null ? 'All' : body.category;
    const status = body.status === undefined || body.status === null ? 'All' : body.status;

    if (typeof keyword !== 'string' || typeof category !== 'string' || typeof status !== 'string') {
      return { valid: false };
    }

    const cleanKeyword = keyword.trim();
    const cleanCategory = category.trim();
    const cleanStatus = status.trim();

    if (!this.KEYWORD_REGEX.test(cleanKeyword)) {
      return { valid: false };
    }
    if (!this.CATEGORY_REGEX.test(cleanCategory)) {
      return { valid: false };
    }
    if (!this.ALLOWED_STATUSES.includes(cleanStatus.toLowerCase())) {
      return { valid: false };
    }

    return {
      valid: true,
      criteria: {
        keyword: cleanKeyword,
        category: cleanCategory || 'All',
        status: cleanStatus || 'All',
      },
    };
  },

  filterStocks(stocks, { keyword, category, status }) {
    const kw = keyword.toLowerCase();
    const cat = category.toLowerCase();
    const st = status.toLowerCase();

    return stocks.filter((item) => {
      const matchKeyword =
        !kw ||
        item.nama_barang.toLowerCase().includes(kw) ||
        item.kode_barang.toLowerCase().includes(kw) ||
        item.stock_id.toLowerCase().includes(kw);

      const matchCategory = !cat || cat === 'all' || item.kategori.toLowerCase() === cat;

      const matchStatus =
        !st || st === 'all' || item.status_ketersediaan.toLowerCase() === st;

      return matchKeyword && matchCategory && matchStatus;
    });
  },
};

const SinkronisasiStockMicroService = {
  async syncLatestStocks({ forceSync = false } = {}) {
    if (!forceSync && !stockCache.isOutdated()) {
      return {
        items: stockCache.items,
        synced_at: stockCache.lastSyncedAtIso,
        cache_status: 'CACHE_HIT',
      };
    }

    let timeoutHandle;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => {
        const timeoutErr = new Error('Waktu sinkronisasi data stok habis (timeout).');
        timeoutErr.httpCode = 504;
        reject(timeoutErr);
      }, SYNC_TIMEOUT_MS);
    });

    try {
      const latestItems = await Promise.race([
        StockEntityService.getAllStocksWithBarang(),
        timeoutPromise,
      ]);
      const syncedAt = stockCache.update(latestItems);
      return {
        items: latestItems,
        synced_at: syncedAt,
        cache_status: 'REFRESHED',
      };
    } finally {
      clearTimeout(timeoutHandle);
    }
  },
};

// TASK SERVICE LAYER
const LihatStockTaskService = {
  async handleUnauthorized(res, role, layanan, endpoint, httpMethod) {
    const message = 'Akses ditolak (401): Peran pengguna tidak terautentikasi.';
    await RiwayatLogUtilityService.recordLog({
      userRole: role,
      layanan,
      endpoint,
      httpMethod,
      statusEksekusi: 'FAILED',
      httpCode: 401,
      detailAktivitas: `Otorisasi gagal untuk peran "${role}".`,
    });
    return sendResponse(res, 401, 'FAILED', message, null);
  },

  async handleServerError(res, err, role, layanan, endpoint, httpMethod) {
    const isTimeout = err && err.httpCode === 504;
    const httpCode = isTimeout ? 504 : 500;
    const message = isTimeout
      ? 'Waktu sinkronisasi data stok habis (timeout).'
      : 'Terjadi kesalahan koneksi pada basis data.';

    console.error(`[${layanan}] Error (${httpCode}):`, err.code || err.message);

    await RiwayatLogUtilityService.recordLog({
      userRole: role,
      layanan,
      endpoint,
      httpMethod,
      statusEksekusi: 'FAILED',
      httpCode,
      detailAktivitas: message,
    });
    return sendResponse(res, httpCode, 'FAILED', message, null);
  },

  async viewStockList(req, res) {
    const layanan = 'Lihat Stock';
    const endpoint = '/api/stocks';
    const method = 'GET';

    const auth = LoginUtilityService.validateRole(req);
    if (!auth.authorized) {
      return LihatStockTaskService.handleUnauthorized(res, auth.role, layanan, endpoint, method);
    }

    try {
      const syncResult = await SinkronisasiStockMicroService.syncLatestStocks({ forceSync: false });
      await RiwayatLogUtilityService.recordLog({
        userRole: auth.role,
        layanan,
        endpoint,
        httpMethod: method,
        statusEksekusi: 'SUCCESS',
        httpCode: 200,
        detailAktivitas: `Menampilkan ${syncResult.items.length} data stok (${syncResult.cache_status}).`,
      });

      return sendResponse(res, 200, 'SUCCESS', 'Daftar stok berhasil diambil.', {
        total_items: syncResult.items.length,
        cache_status: syncResult.cache_status,
        synced_at: syncResult.synced_at,
        items: syncResult.items,
      });
    } catch (err) {
      return LihatStockTaskService.handleServerError(res, err, auth.role, layanan, endpoint, method);
    }
  },

  async filterStockList(req, res) {
    const layanan = 'Filtering Stock';
    const endpoint = '/api/stocks/filter';
    const method = 'POST';

    const auth = LoginUtilityService.validateRole(req);
    if (!auth.authorized) {
      return LihatStockTaskService.handleUnauthorized(res, auth.role, layanan, endpoint, method);
    }

    const validation = FilteringStockMicroService.validateFilterInput(req.body);
    if (!validation.valid) {
      const message = 'Parameter filtering mengandung karakter tidak valid.';
      await RiwayatLogUtilityService.recordLog({
        userRole: auth.role,
        layanan,
        endpoint,
        httpMethod: method,
        statusEksekusi: 'FAILED',
        httpCode: 400,
        detailAktivitas: `Input filter ditolak oleh validasi regex: ${JSON.stringify(req.body || {})}`,
      });
      return sendResponse(res, 400, 'FAILED', message, null);
    }

    const { criteria } = validation;

    try {
      const syncResult = await SinkronisasiStockMicroService.syncLatestStocks({ forceSync: false });
      const filtered = FilteringStockMicroService.filterStocks(syncResult.items, criteria);

      if (filtered.length === 0) {
        const message = 'Tidak ada produk yang cocok dengan kriteria pencarian atau filter.';
        await RiwayatLogUtilityService.recordLog({
          userRole: auth.role,
          layanan,
          endpoint,
          httpMethod: method,
          statusEksekusi: 'FAILED',
          httpCode: 404,
          detailAktivitas: `Filter tanpa hasil (keyword="${criteria.keyword}", category="${criteria.category}", status="${criteria.status}").`,
        });
        return sendResponse(res, 404, 'FAILED', message, null);
      }

      await RiwayatLogUtilityService.recordLog({
        userRole: auth.role,
        layanan,
        endpoint,
        httpMethod: method,
        statusEksekusi: 'SUCCESS',
        httpCode: 200,
        detailAktivitas: `Filter berhasil: ${filtered.length} dari ${syncResult.items.length} item (keyword="${criteria.keyword}", category="${criteria.category}", status="${criteria.status}").`,
      });

      return sendResponse(
        res,
        200,
        'SUCCESS',
        `Ditemukan ${filtered.length} produk sesuai kriteria filter.`,
        {
          total_items: filtered.length,
          total_all: syncResult.items.length,
          filters: criteria,
          cache_status: syncResult.cache_status,
          synced_at: syncResult.synced_at,
          items: filtered,
        }
      );
    } catch (err) {
      return LihatStockTaskService.handleServerError(res, err, auth.role, layanan, endpoint, method);
    }
  },

  async refreshStockList(req, res) {
    const layanan = 'Sinkronisasi Stock';
    const endpoint = '/api/stocks/refresh';
    const method = 'GET';

    const auth = LoginUtilityService.validateRole(req);
    if (!auth.authorized) {
      return LihatStockTaskService.handleUnauthorized(res, auth.role, layanan, endpoint, method);
    }

    const forceSync = String(req.query.force_sync ?? 'true').toLowerCase() !== 'false';

    try {
      const syncResult = await SinkronisasiStockMicroService.syncLatestStocks({ forceSync });
      await RiwayatLogUtilityService.recordLog({
        userRole: auth.role,
        layanan,
        endpoint,
        httpMethod: method,
        statusEksekusi: 'SUCCESS',
        httpCode: 200,
        detailAktivitas: `Sinkronisasi ulang selesai (force_sync=${forceSync}, status=${syncResult.cache_status}, total=${syncResult.items.length}).`,
      });

      return sendResponse(res, 200, 'SUCCESS', 'Data stok berhasil disinkronisasi ulang.', {
        total_items: syncResult.items.length,
        force_sync: forceSync,
        cache_status: syncResult.cache_status,
        synced_at: syncResult.synced_at,
        items: syncResult.items,
      });
    } catch (err) {
      return LihatStockTaskService.handleServerError(res, err, auth.role, layanan, endpoint, method);
    }
  },

  async getStockDetail(req, res) {
    const layanan = 'Stock & Barang';
    const rawId = typeof req.params.stock_id === 'string' ? req.params.stock_id.trim() : '';
    const stockId = rawId.toUpperCase();
    const endpoint = `/api/stocks/${rawId}`;
    const method = 'GET';

    const auth = LoginUtilityService.validateRole(req);
    if (!auth.authorized) {
      return LihatStockTaskService.handleUnauthorized(res, auth.role, layanan, endpoint, method);
    }

    if (!/^STK-\d{3,}$/.test(stockId)) {
      const message = 'Format stock_id tidak valid. Gunakan format seperti STK-001.';
      await RiwayatLogUtilityService.recordLog({
        userRole: auth.role,
        layanan,
        endpoint,
        httpMethod: method,
        statusEksekusi: 'FAILED',
        httpCode: 400,
        detailAktivitas: `Format stock_id tidak valid: "${rawId}".`,
      });
      return sendResponse(res, 400, 'FAILED', message, null);
    }

    try {
      const stock = await StockEntityService.getStockById(stockId);
      if (!stock) {
        const message = `Data stok dengan ID ${stockId} tidak ditemukan.`;
        await RiwayatLogUtilityService.recordLog({
          userRole: auth.role,
          layanan,
          endpoint,
          httpMethod: method,
          statusEksekusi: 'FAILED',
          httpCode: 404,
          detailAktivitas: message,
        });
        return sendResponse(res, 404, 'FAILED', message, null);
      }

      const barang = await BarangEntityService.getBarangByKode(stock.kode_barang);

      await RiwayatLogUtilityService.recordLog({
        userRole: auth.role,
        layanan,
        endpoint,
        httpMethod: method,
        statusEksekusi: 'SUCCESS',
        httpCode: 200,
        detailAktivitas: `Mengambil detail entitas ${stock.stock_id} (${barang ? barang.nama_barang : stock.kode_barang}).`,
      });

      return sendResponse(res, 200, 'SUCCESS', 'Detail data stok berhasil diambil.', {
        stock_id: stock.stock_id,
        kode_barang: stock.kode_barang,
        nama_barang: barang ? barang.nama_barang : null,
        kategori: barang ? barang.kategori : null,
        satuan: barang ? barang.satuan : null,
        jumlah_stok: stock.jumlah_stok,
        min_stok: stock.min_stok,
        status_ketersediaan: stock.status_ketersediaan,
        lokasi_rak: stock.lokasi_rak,
        updated_at: stock.updated_at,
        barang,
      });
    } catch (err) {
      return LihatStockTaskService.handleServerError(res, err, auth.role, layanan, endpoint, method);
    }
  },
};

app.get('/api/stocks', LihatStockTaskService.viewStockList);
app.post('/api/stocks/filter', LihatStockTaskService.filterStockList);
app.get('/api/stocks/refresh', LihatStockTaskService.refreshStockList);
app.get('/api/stocks/:stock_id', LihatStockTaskService.getStockDetail);

app.get('/api/logs', async (req, res) => {
  const auth = LoginUtilityService.validateRole(req);
  if (!auth.authorized) {
    return sendResponse(
      res,
      401,
      'FAILED',
      'Akses ditolak (401): Peran pengguna tidak terautentikasi.',
      null
    );
  }

  try {
    const logs = await RiwayatLogUtilityService.getRecentLogs(25);
    return sendResponse(res, 200, 'SUCCESS', 'Riwayat log aktivitas berhasil diambil.', {
      total_logs: logs.length,
      logs,
    });
  } catch (err) {
    console.error('[GET /api/logs] Error:', err.code || err.message);
    return sendResponse(res, 500, 'FAILED', 'Terjadi kesalahan koneksi pada basis data.', null);
  }
});

app.use((req, res) => {
  return sendResponse(res, 404, 'FAILED', `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`, null);
});

app.listen(PORT, () => {
  console.log(`WMS View Stock: http://localhost:${PORT}`);
});

// Hallo