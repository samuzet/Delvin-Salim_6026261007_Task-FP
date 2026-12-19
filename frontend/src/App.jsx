import { useState, useEffect, useCallback, useMemo } from 'react';

const API_BASE = 'http://localhost:3000';
const PAGE_SIZE = 6;

const ROLE_OPTIONS = [
  'Warehouse Staff',
  'Warehouse Supervisor',
  'Administrator',
  'Super Admin',
  'Guest',
];

const ROLE_META = {
  'Warehouse Staff': { initials: 'WS', access: 'View Stock access' },
  'Warehouse Supervisor': { initials: 'SV', access: 'View Stock access' },
  Administrator: { initials: 'AD', access: 'View Stock access' },
  'Super Admin': { initials: 'SA', access: 'View Stock access' },
  Guest: { initials: 'GU', access: 'No access (Test 401)' },
};

const CATEGORY_OPTIONS = ['All', 'Beverages', 'Food & Snacks', 'Personal Care', 'Household'];

const STATUS_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Available', label: 'In Stock' },
  { value: 'Low Stock', label: 'Low Stock' },
  { value: 'Out of Stock', label: 'Out of Stock' },
];

function formatStatusLabel(rawStatus) {
  if (rawStatus === 'Available') return 'In Stock';
  return rawStatus || '-';
}

function getStatusClass(rawStatus) {
  if (rawStatus === 'Available' || rawStatus === 'In Stock') return 'status-in';
  if (rawStatus === 'Low Stock') return 'status-low';
  return 'status-out';
}

function formatDateTime(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatShortDate(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTimeOnly(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function buildPageNumbers(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, '...', total];
  if (current >= total - 2) return [1, '...', total - 2, total - 1, total];
  return [1, '...', current, '...', total];
}

function IconSearch() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function IconRefresh({ spinning }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={spinning ? 'spin-icon' : ''}
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function IconChevronLeft() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function IconChevronRight() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', enabled: false },
  { key: 'stocks', label: 'Stock & Inventory', enabled: true },
  { key: 'inbound', label: 'Inbound', enabled: false },
  { key: 'outbound', label: 'Outbound', enabled: false },
  { key: 'logs', label: 'Activity Log', enabled: true },
  { key: 'reports', label: 'Reports', enabled: false },
];

export default function App() {
  const [activeNav, setActiveNav] = useState('stocks');
  const [role, setRole] = useState('Warehouse Staff');

  const [stocks, setStocks] = useState([]);
  const [totalAll, setTotalAll] = useState(0);
  const [syncedAt, setSyncedAt] = useState(null);
  const [cacheStatus, setCacheStatus] = useState(null);

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [activeFilters, setActiveFilters] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [errorBanner, setErrorBanner] = useState(null);
  const [lastApiMeta, setLastApiMeta] = useState(null);

  const [selectedRowId, setSelectedRowId] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsNotice, setLogsNotice] = useState(null);

  const closeDetailDrawer = useCallback(() => {
    setSelectedRowId(null);
    setSelectedDetail(null);
    setDetailLoading(false);
  }, []);

  useEffect(() => {
    if (!selectedRowId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDetailDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRowId, closeDetailDrawer]);

  const fetchLogs = useCallback(async (targetRole) => {
    setLogsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/logs`, {
        headers: { 'x-user-role': targetRole },
      });
      const json = await res.json();
      if (res.ok && json.status === 'SUCCESS') {
        setLogs(json.data.logs || []);
        setLogsNotice(null);
      } else {
        setLogs([]);
        setLogsNotice('Masuk dengan peran terotorisasi untuk melihat isi tabel riwayat_log.');
      }
    } catch {
      setLogsNotice('Tidak dapat terhubung ke endpoint /api/logs.');
    } finally {
      setLogsLoading(false);
    }
  }, []);

  const fetchAllStocks = useCallback(
    async (targetRole) => {
      setLoading(true);
      setErrorBanner(null);
      try {
        const res = await fetch(`${API_BASE}/api/stocks`, {
          method: 'GET',
          headers: { 'x-user-role': targetRole },
        });
        const json = await res.json();
        setLastApiMeta({ endpoint: 'GET /api/stocks', code: json.code, status: json.status });

        if (!res.ok || json.status === 'FAILED') {
          setStocks([]);
          setTotalAll(0);
          setActiveFilters(null);
          setErrorBanner({ code: json.code || res.status, message: json.message });
        } else {
          const items = json.data.items || [];
          setStocks(items);
          setTotalAll(json.data.total_items ?? items.length);
          setSyncedAt(json.data.synced_at);
          setCacheStatus(json.data.cache_status);
          setActiveFilters(null);
          setCurrentPage(1);
        }
      } catch {
        setStocks([]);
        setErrorBanner({
          code: 'NETWORK',
          message: 'Gagal terhubung ke backend (http://localhost:3000). Pastikan node coba.js sedang berjalan.',
        });
      } finally {
        setLoading(false);
        fetchLogs(targetRole);
      }
    },
    [fetchLogs]
  );

  useEffect(() => {
    closeDetailDrawer();
    fetchAllStocks(role);
  }, [role, fetchAllStocks, closeDetailDrawer]);

  const applyFilter = async (overrideCriteria) => {
    const nextCriteria = overrideCriteria ?? {
      keyword,
      category,
      status: statusFilter,
    };

    const hasAnyFilter =
      nextCriteria.keyword.trim() !== '' ||
      nextCriteria.category !== 'All' ||
      nextCriteria.status !== 'All';

    if (!hasAnyFilter) {
      setKeyword('');
      setCategory('All');
      setStatusFilter('All');
      setCurrentPage(1);
      await fetchAllStocks(role);
      return;
    }

    setLoading(true);
    setErrorBanner(null);
    closeDetailDrawer();
    try {
      const res = await fetch(`${API_BASE}/api/stocks/filter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': role,
        },
        body: JSON.stringify(nextCriteria),
      });
      const json = await res.json();
      setLastApiMeta({
        endpoint: 'POST /api/stocks/filter',
        code: json.code,
        status: json.status,
      });

      if (!res.ok || json.status === 'FAILED') {
        if (json.code === 401 || json.code === 404) {
          setStocks([]);
        }
        setActiveFilters(nextCriteria);
        setCurrentPage(1);
        setErrorBanner({ code: json.code || res.status, message: json.message });
      } else {
        setStocks(json.data.items || []);
        setTotalAll(json.data.total_all ?? totalAll);
        setSyncedAt(json.data.synced_at);
        setCacheStatus(json.data.cache_status);
        setActiveFilters(json.data.filters);
        setCurrentPage(1);
      }
    } catch {
      setErrorBanner({
        code: 'NETWORK',
        message: 'Gagal terhubung ke backend (http://localhost:3000). Pastikan node coba.js sedang berjalan.',
      });
    } finally {
      setLoading(false);
      fetchLogs(role);
    }
  };

  const handleRefreshSync = async () => {
    setSyncing(true);
    setLoading(true);
    setErrorBanner(null);
    closeDetailDrawer();
    try {
      const res = await fetch(`${API_BASE}/api/stocks/refresh?force_sync=true`, {
        method: 'GET',
        headers: { 'x-user-role': role },
      });
      const json = await res.json();
      setLastApiMeta({
        endpoint: 'GET /api/stocks/refresh?force_sync=true',
        code: json.code,
        status: json.status,
      });

      if (!res.ok || json.status === 'FAILED') {
        if (json.code === 401) setStocks([]);
        setErrorBanner({ code: json.code || res.status, message: json.message });
      } else {
        const items = json.data.items || [];
        setStocks(items);
        setTotalAll(json.data.total_items ?? items.length);
        setSyncedAt(json.data.synced_at);
        setCacheStatus(json.data.cache_status);
        setActiveFilters(null);
        setKeyword('');
        setCategory('All');
        setStatusFilter('All');
        setCurrentPage(1);
      }
    } catch {
      setErrorBanner({
        code: 'NETWORK',
        message: 'Gagal melakukan sinkronisasi ke backend (http://localhost:3000).',
      });
    } finally {
      setSyncing(false);
      setLoading(false);
      fetchLogs(role);
    }
  };

  const handleViewDetail = async (stockId) => {
    setSelectedRowId(stockId);
    setDetailLoading(true);
    setSelectedDetail(null);
    setErrorBanner(null);
    try {
      const res = await fetch(`${API_BASE}/api/stocks/${encodeURIComponent(stockId)}`, {
        method: 'GET',
        headers: { 'x-user-role': role },
      });
      const json = await res.json();
      setLastApiMeta({
        endpoint: `GET /api/stocks/${stockId}`,
        code: json.code,
        status: json.status,
      });

      if (!res.ok || json.status === 'FAILED') {
        closeDetailDrawer();
        setErrorBanner({ code: json.code || res.status, message: json.message });
      } else {
        setSelectedDetail(json.data);
      }
    } catch {
      closeDetailDrawer();
      setErrorBanner({
        code: 'NETWORK',
        message: 'Gagal mengambil detail entitas stok.',
      });
    } finally {
      setDetailLoading(false);
      fetchLogs(role);
    }
  };

  const handleRemoveFilterKey = (key) => {
    if (!activeFilters) return;
    const next = {
      keyword: key === 'keyword' ? '' : activeFilters.keyword,
      category: key === 'category' ? 'All' : activeFilters.category,
      status: key === 'status' ? 'All' : activeFilters.status,
    };
    setKeyword(next.keyword);
    setCategory(next.category);
    setStatusFilter(next.status);
    applyFilter(next);
  };

  const handleClearAllFilters = () => {
    setKeyword('');
    setCategory('All');
    setStatusFilter('All');
    setCurrentPage(1);
    fetchAllStocks(role);
  };

  const isFiltered = Boolean(
    activeFilters &&
      (activeFilters.keyword.trim() !== '' ||
        activeFilters.category !== 'All' ||
        activeFilters.status !== 'All')
  );

  const totalPages = Math.max(1, Math.ceil(stocks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedStocks = stocks.slice(startIndex, startIndex + PAGE_SIZE);
  const startItem = stocks.length === 0 ? 0 : startIndex + 1;
  const endItem = Math.min(startIndex + PAGE_SIZE, stocks.length);
  const pageNumbers = buildPageNumbers(safePage, totalPages);

  // Filter log khusus item yang sedang dibuka pada panel Product Detail
  const itemRecentLogs = useMemo(() => {
    if (!selectedDetail) return [];
    const matchTokens = [
      selectedDetail.stock_id,
      selectedDetail.kode_barang,
      selectedDetail.nama_barang,
    ]
      .filter(Boolean)
      .map((t) => t.toLowerCase());

    return logs
      .filter((log) => {
        const text = `${log.endpoint} ${log.detail_aktivitas}`.toLowerCase();
        return matchTokens.some((tok) => text.includes(tok));
      })
      .slice(0, 5);
  }, [logs, selectedDetail]);

  const roleInfo = ROLE_META[role] || { initials: 'US', access: 'View Stock access' };
  const isGuest = role === 'Guest';

  return (
    <div className="wms-shell">
      <style>{`
        :root {
          color-scheme: light;
          font-family: Inter, 'Segoe UI', system-ui, -apple-system, sans-serif;
        }
        * {
          box-sizing: border-box;
        }
        html,
        body,
        #root {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          max-width: none !important;
          min-height: 100vh !important;
          display: block !important;
          text-align: left !important;
          background: #f8fafc !important;
          color: #0f172a !important;
        }
        @keyframes wms-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: wms-spin 0.8s linear infinite;
        }
        .wms-shell {
          display: flex;
          min-height: 100vh;
          width: 100%;
          background: #f8fafc;
        }

        /* Sidebar gelap sesuai Task 8 halaman 1-2 */
        .wms-sidebar {
          width: 244px;
          min-width: 244px;
          background: #0f172a;
          color: #e2e8f0;
          padding: 20px 14px;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          position: sticky;
          top: 0;
          height: 100vh;
        }
        .brand-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 8px;
          margin-bottom: 24px;
        }
        .brand-logo {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #2563eb;
          color: #ffffff;
          font-weight: 800;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .brand-name {
          font-size: 17px;
          font-weight: 700;
          color: #f8fafc;
          letter-spacing: 0.02em;
        }
        .profile-box {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 10px 8px 18px;
          margin-bottom: 12px;
          border-bottom: 1px solid #1e293b;
        }
        .profile-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #334155;
          color: #f8fafc;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .profile-avatar.guest {
          background: #7f1d1d;
          color: #fecaca;
        }
        .profile-role {
          font-size: 13px;
          font-weight: 600;
          color: #f8fafc;
          line-height: 1.3;
        }
        .profile-sub {
          font-size: 11.5px;
          color: #94a3b8;
          line-height: 1.3;
          margin-top: 1px;
        }
        .nav-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .nav-item {
          width: 100%;
          border: none;
          background: transparent;
          color: #cbd5e1;
          text-align: left;
          padding: 11px 14px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .nav-item:hover:not(:disabled):not(.active) {
          background: #1e293b;
          color: #f8fafc;
        }
        .nav-item.active {
          background: #2563eb;
          color: #ffffff;
          font-weight: 600;
        }
        .nav-item:disabled {
          color: #64748b;
          cursor: default;
        }
        .sidebar-foot {
          margin-top: auto;
          padding: 12px 10px 0;
          border-top: 1px solid #1e293b;
          font-size: 11px;
          color: #64748b;
          line-height: 1.5;
        }

        /* Konten utama */
        .wms-main {
          flex: 1;
          min-width: 0;
          padding: 32px 36px 40px;
          background: #ffffff;
        }
        .page-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 24px;
        }
        .page-title {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          color: #0f172a;
          letter-spacing: -0.02em;
        }
        .page-subtitle {
          margin: 6px 0 0;
          font-size: 14px;
          color: #64748b;
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .role-pill-wrap {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          background: #e2e8f0;
          color: #1e293b;
          font-size: 13px;
          font-weight: 600;
          border: 1px solid #cbd5e1;
        }
        .role-pill-wrap.guest {
          background: #fee2e2;
          border-color: #fca5a5;
          color: #991b1b;
        }
        .role-pill-select {
          border: none;
          background: transparent;
          color: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          outline: none;
          padding-right: 4px;
        }
        .role-pill-select option {
          background: #ffffff;
          color: #0f172a;
        }
        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          height: 38px;
          padding: 0 16px;
          border-radius: 8px;
          border: none;
          background: #2563eb;
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }
        .btn-primary:hover:not(:disabled) {
          background: #1d4ed8;
        }
        .btn-primary:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* Error Banner */
        .error-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          background: #fef2f2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          border-radius: 10px;
          padding: 12px 16px;
          margin-bottom: 18px;
          font-size: 13.5px;
        }
        .error-banner strong {
          margin-right: 8px;
        }
        .btn-dismiss {
          border: 1px solid #fca5a5;
          background: #ffffff;
          color: #991b1b;
          padding: 5px 11px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        /* Toolbar Pencarian & Filter */
        .toolbar-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .toolbar-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          flex: 1;
        }
        .search-box {
          display: flex;
          align-items: center;
          flex: 1;
          min-width: 240px;
          max-width: 360px;
          height: 40px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #ffffff;
          padding: 0 6px 0 12px;
          gap: 8px;
          color: #64748b;
        }
        .search-box:focus-within {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
        }
        .search-box input {
          border: none;
          outline: none;
          flex: 1;
          min-width: 0;
          font-size: 13.5px;
          color: #0f172a;
          background: transparent;
        }
        .search-box input::placeholder {
          color: #94a3b8;
        }
        .search-submit-btn {
          height: 28px;
          padding: 0 10px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          background: #f8fafc;
          color: #0f172a;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .search-submit-btn:hover {
          background: #e2e8f0;
        }
        .select-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          height: 40px;
          padding: 0 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #f8fafc;
          font-size: 13.5px;
          color: #334155;
          font-weight: 500;
        }
        .select-pill select {
          border: none;
          background: transparent;
          color: #0f172a;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          outline: none;
        }
        .select-pill select option {
          background: #ffffff;
          color: #0f172a;
        }
        .toolbar-count {
          font-size: 13px;
          color: #64748b;
          white-space: nowrap;
        }

        /* Active Filter Bar (sesuai Task 8 Hal. 1 View Stock Search & Filtering) */
        .active-filters-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
          font-size: 13px;
          color: #475569;
        }
        .active-filters-label {
          font-weight: 500;
          margin-right: 2px;
        }
        .filter-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 999px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          color: #1d4ed8;
          font-size: 12.5px;
          font-weight: 600;
        }
        .chip-x {
          border: none;
          background: transparent;
          color: #1d4ed8;
          font-size: 14px;
          font-weight: 700;
          line-height: 1;
          cursor: pointer;
          padding: 0 2px;
        }
        .chip-x:hover {
          color: #1e3a8a;
        }
        .clear-all-link {
          border: none;
          background: transparent;
          color: #475569;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: underline;
          padding: 4px 6px;
        }
        .clear-all-link:hover {
          color: #0f172a;
        }

        /* Tabel Stok */
        .table-card {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
          background: #ffffff;
        }
        .table-scroll {
          overflow-x: auto;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        thead tr {
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        th {
          padding: 13px 16px;
          text-align: left;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.05em;
          color: #64748b;
          text-transform: uppercase;
          white-space: nowrap;
        }
        td {
          padding: 16px;
          border-bottom: 1px solid #f1f5f9;
          color: #334155;
          vertical-align: middle;
        }
        tbody tr:last-child td {
          border-bottom: none;
        }
        tbody tr:hover {
          background: #f8fafc;
        }
        tbody tr.row-selected {
          background: #eef2ff;
        }
        .col-sku {
          font-weight: 700;
          color: #0f172a;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 13px;
          white-space: nowrap;
        }
        .col-product {
          font-weight: 500;
          color: #0f172a;
        }
        .col-stock {
          font-weight: 700;
          color: #0f172a;
        }
        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }
        .status-in {
          background: #dcfce7;
          color: #15803d;
        }
        .status-low {
          background: #fef3c7;
          color: #b45309;
        }
        .status-out {
          background: #fee2e2;
          color: #b91c1c;
        }
        .action-link {
          border: none;
          background: transparent;
          color: #2563eb;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 6px;
          border-radius: 4px;
        }
        .action-link:hover {
          background: #eff6ff;
          color: #1d4ed8;
        }
        .empty-cell {
          text-align: center;
          padding: 40px 16px;
          color: #64748b;
          font-size: 14px;
        }

        /* Footer & Pagination */
        .table-footer {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-top: 16px;
          font-size: 13px;
          color: #64748b;
        }
        .footer-right {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .sync-meta {
          font-size: 12px;
          color: #64748b;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .api-tag {
          font-family: ui-monospace, monospace;
          font-size: 11px;
          padding: 2px 7px;
          border-radius: 4px;
          font-weight: 600;
        }
        .api-tag.ok {
          background: #dcfce7;
          color: #166534;
        }
        .api-tag.fail {
          background: #fee2e2;
          color: #991b1b;
        }
        .pagination {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .page-btn {
          min-width: 32px;
          height: 32px;
          padding: 0 8px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .page-btn:hover:not(:disabled):not(.active) {
          background: #f1f5f9;
        }
        .page-btn.active {
          background: #2563eb;
          border-color: #2563eb;
          color: #ffffff;
          font-weight: 600;
        }
        .page-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .page-ellipsis {
          padding: 0 4px;
          color: #94a3b8;
        }

        /* Slide-over Drawer Product Detail (Task 8 Halaman 2) */
        .drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.42);
          z-index: 50;
          display: flex;
          justify-content: flex-end;
        }
        .drawer-panel {
          width: 420px;
          max-width: 100vw;
          height: 100%;
          background: #ffffff;
          box-shadow: -8px 0 30px rgba(15, 23, 42, 0.18);
          display: flex;
          flex-direction: column;
        }
        .drawer-header {
          padding: 24px 24px 16px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }
        .drawer-title {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: #0f172a;
        }
        .drawer-sub {
          margin: 4px 0 0;
          font-size: 13px;
          color: #64748b;
        }
        .drawer-close-icon {
          border: none;
          background: transparent;
          color: #64748b;
          padding: 4px;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .drawer-close-icon:hover {
          background: #f1f5f9;
          color: #0f172a;
        }
        .drawer-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 24px 24px;
        }
        .drawer-status-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        .drawer-updated {
          font-size: 12.5px;
          color: #64748b;
        }
        .metric-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          padding: 16px 0;
          border-top: 1px solid #f1f5f9;
          border-bottom: 1px solid #f1f5f9;
          margin-bottom: 22px;
        }
        .metric-label {
          font-size: 11.5px;
          color: #64748b;
          margin-bottom: 4px;
        }
        .metric-value {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
        }
        .drawer-section-title {
          margin: 0 0 12px;
          font-size: 13.5px;
          font-weight: 700;
          color: #0f172a;
        }
        .recent-list {
          display: flex;
          flex-direction: column;
        }
        .recent-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid #f1f5f9;
          font-size: 13px;
        }
        .recent-row:last-child {
          border-bottom: none;
        }
        .recent-date {
          color: #334155;
          font-weight: 500;
        }
        .recent-sub {
          font-size: 11.5px;
          color: #64748b;
          margin-top: 2px;
        }
        .recent-status {
          font-weight: 700;
          font-size: 12.5px;
        }
        .recent-status.ok {
          color: #15803d;
        }
        .recent-status.fail {
          color: #b91c1c;
        }
        .drawer-empty {
          font-size: 13px;
          color: #64748b;
          padding: 12px 0;
        }
        .drawer-footer {
          padding: 16px 24px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          background: #ffffff;
        }
        .btn-outline {
          height: 38px;
          padding: 0 20px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #0f172a;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
        }
        .btn-outline:hover {
          background: #f8fafc;
        }
        .mono {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 12.5px;
        }
        @media (max-width: 900px) {
          .wms-shell {
            flex-direction: column;
          }
          .wms-sidebar {
            width: 100%;
            min-width: 0;
            height: auto;
            min-height: 0;
            position: static;
          }
          .wms-main {
            padding: 20px 16px 32px;
          }
        }
      `}</style>

      {/* Sidebar Navy Gelap */}
      <aside className="wms-sidebar">
        <div className="brand-row">
          <div className="brand-logo">W</div>
          <span className="brand-name">WMS</span>
        </div>

        <div className="profile-box">
          <div className={`profile-avatar ${isGuest ? 'guest' : ''}`}>
            {roleInfo.initials}
          </div>
          <div>
            <div className="profile-role">{role}</div>
            <div className="profile-sub">{roleInfo.access}</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Navigasi WMS">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              disabled={!item.enabled}
              title={!item.enabled ? 'Di luar cakupan UC-08 (View Stock)' : undefined}
              className={`nav-item ${activeNav === item.key ? 'active' : ''}`}
              onClick={() => item.enabled && setActiveNav(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          UC-08 · View Stock Only
          <br />
          React + Node.js SOA + MySQL
        </div>
      </aside>

      {/* Main */}
      <main className="wms-main">
        {activeNav === 'stocks' ? (
          <>
            <header className="page-header">
              <div>
                <h1 className="page-title">Stock List</h1>
                <p className="page-subtitle">
                  Current stock of all products in the warehouse
                </p>
              </div>
              <div className="header-actions">
                <div className={`role-pill-wrap ${isGuest ? 'guest' : ''}`}>
                  <span>Role:</span>
                  <select
                    aria-label="Pilih Peran Pengguna"
                    className="role-pill-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r === 'Guest' ? 'Guest (Test 401)' : r}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={loading}
                  onClick={handleRefreshSync}
                >
                  <IconRefresh spinning={syncing} />
                  <span>Sync Stock</span>
                </button>
              </div>
            </header>

            {errorBanner && (
              <div className="error-banner" role="alert">
                <div>
                  <strong>HTTP {errorBanner.code}:</strong>
                  <span>{errorBanner.message}</span>
                </div>
                <button
                  type="button"
                  className="btn-dismiss"
                  onClick={() => setErrorBanner(null)}
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Search & Filter Toolbar */}
            <form
              className="toolbar-row"
              onSubmit={(e) => {
                e.preventDefault();
                applyFilter();
              }}
            >
              <div className="toolbar-controls">
                <div className="search-box">
                  <IconSearch />
                  <input
                    type="text"
                    aria-label="Search by product name or SKU"
                    placeholder="Search by product name or SKU"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                  <button type="submit" className="search-submit-btn" disabled={loading}>
                    Search
                  </button>
                </div>

                <label className="select-pill">
                  <span>Category:</span>
                  <select
                    value={category}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setCategory(nextCat);
                      applyFilter({ keyword, category: nextCat, status: statusFilter });
                    }}
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="select-pill">
                  <span>Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      setStatusFilter(nextStatus);
                      applyFilter({ keyword, category, status: nextStatus });
                    }}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="toolbar-count">
                {isFiltered
                  ? `Showing ${stocks.length} of ${totalAll} products`
                  : `Showing ${stocks.length} of ${totalAll} products`}
              </div>
            </form>

            {/* Bar Active Filters */}
            {isFiltered && (
              <div className="active-filters-bar">
                <span className="active-filters-label">Active filters:</span>
                {activeFilters.keyword.trim() !== '' && (
                  <span className="filter-chip">
                    Search: {activeFilters.keyword}
                    <button
                      type="button"
                      className="chip-x"
                      aria-label="Remove search filter"
                      onClick={() => handleRemoveFilterKey('keyword')}
                    >
                      ×
                    </button>
                  </span>
                )}
                {activeFilters.category !== 'All' && (
                  <span className="filter-chip">
                    Category: {activeFilters.category}
                    <button
                      type="button"
                      className="chip-x"
                      aria-label="Remove category filter"
                      onClick={() => handleRemoveFilterKey('category')}
                    >
                      ×
                    </button>
                  </span>
                )}
                {activeFilters.status !== 'All' && (
                  <span className="filter-chip">
                    Status: {formatStatusLabel(activeFilters.status)}
                    <button
                      type="button"
                      className="chip-x"
                      aria-label="Remove status filter"
                      onClick={() => handleRemoveFilterKey('status')}
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  className="clear-all-link"
                  onClick={handleClearAllFilters}
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Tabel Stock List */}
            <div className="table-card">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Stock</th>
                      <th>Min. Alert</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedStocks.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="empty-cell">
                          {loading
                            ? 'Loading stock data...'
                            : 'No products found matching your criteria.'}
                        </td>
                      </tr>
                    ) : (
                      paginatedStocks.map((item) => {
                        const isSelected = selectedRowId === item.stock_id;
                        return (
                          <tr
                            key={item.stock_id}
                            className={isSelected ? 'row-selected' : ''}
                          >
                            <td className="col-sku">{item.kode_barang}</td>
                            <td className="col-product">{item.nama_barang}</td>
                            <td>{item.kategori}</td>
                            <td className="col-stock">{item.jumlah_stok}</td>
                            <td>{item.min_stok}</td>
                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  item.status_ketersediaan
                                )}`}
                              >
                                {formatStatusLabel(item.status_ketersediaan)}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="action-link"
                                onClick={() => handleViewDetail(item.stock_id)}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer & Pagination */}
            <div className="table-footer">
              <div>
                {stocks.length === 0
                  ? 'Showing 0 results'
                  : isFiltered
                  ? `Showing ${startItem}–${endItem} of ${stocks.length} results`
                  : `Showing ${startItem}–${endItem} of ${totalAll} products`}
              </div>

              <div className="footer-right">
                <div className="sync-meta">
                  <span>Last synced: {formatTimeOnly(syncedAt)}</span>
                  {cacheStatus && <span>({cacheStatus})</span>}
                  {lastApiMeta && (
                    <span
                      className={`api-tag ${
                        lastApiMeta.status === 'SUCCESS' ? 'ok' : 'fail'
                      }`}
                    >
                      {lastApiMeta.code} {lastApiMeta.status}
                    </span>
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="pagination" aria-label="Pagination">
                    <button
                      type="button"
                      className="page-btn"
                      disabled={safePage <= 1}
                      aria-label="Previous page"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      <IconChevronLeft />
                    </button>
                    {pageNumbers.map((num, idx) =>
                      num === '...' ? (
                        <span key={`e-${idx}`} className="page-ellipsis">
                          ...
                        </span>
                      ) : (
                        <button
                          key={num}
                          type="button"
                          className={`page-btn ${safePage === num ? 'active' : ''}`}
                          onClick={() => setCurrentPage(num)}
                        >
                          {num}
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      className="page-btn"
                      disabled={safePage >= totalPages}
                      aria-label="Next page"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      <IconChevronRight />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Halaman Activity Log */}
            <header className="page-header">
              <div>
                <h1 className="page-title">Activity Log</h1>
                <p className="page-subtitle">
                  Audit record of View Stock service executions (tabel riwayat_log)
                </p>
              </div>
              <div className="header-actions">
                <div className={`role-pill-wrap ${isGuest ? 'guest' : ''}`}>
                  <span>Role:</span>
                  <select
                    aria-label="Pilih Peran Pengguna"
                    className="role-pill-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r === 'Guest' ? 'Guest (Test 401)' : r}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={logsLoading}
                  onClick={() => fetchLogs(role)}
                >
                  <IconRefresh spinning={logsLoading} />
                  <span>Refresh Log</span>
                </button>
              </div>
            </header>

            <div className="table-card">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Date & Time</th>
                      <th>Role</th>
                      <th>Service</th>
                      <th>Request</th>
                      <th>HTTP</th>
                      <th>Status</th>
                      <th>Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logsNotice ? (
                      <tr>
                        <td colSpan={7} className="empty-cell">
                          {logsNotice}
                        </td>
                      </tr>
                    ) : logs.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="empty-cell">
                          {logsLoading
                            ? 'Loading activity logs...'
                            : 'No logs recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr key={log.log_id}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {formatDateTime(log.created_at)}
                          </td>
                          <td>{log.user_role}</td>
                          <td>{log.layanan}</td>
                          <td className="mono">
                            {log.http_method} {log.endpoint}
                          </td>
                          <td className="mono">{log.http_code}</td>
                          <td>
                            <span
                              className={`status-badge ${
                                log.status_eksekusi === 'SUCCESS'
                                  ? 'status-in'
                                  : 'status-out'
                              }`}
                            >
                              {log.status_eksekusi}
                            </span>
                          </td>
                          <td>{log.detail_aktivitas}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Slide-over Panel Product Detail */}
      {selectedRowId && (
        <div
          className="drawer-backdrop"
          onClick={closeDetailDrawer}
          role="dialog"
          aria-modal="true"
          aria-label="Product Detail"
        >
          <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title">
                  {detailLoading || !selectedDetail
                    ? 'Loading...'
                    : selectedDetail.nama_barang}
                </h2>
                <p className="drawer-sub">
                  {selectedDetail
                    ? `${selectedDetail.kode_barang} · ${selectedDetail.kategori}`
                    : selectedRowId}
                </p>
              </div>
              <button
                type="button"
                className="drawer-close-icon"
                aria-label="Close detail panel"
                onClick={closeDetailDrawer}
              >
                <IconClose />
              </button>
            </div>

            <div className="drawer-body">
              {detailLoading || !selectedDetail ? (
                <div className="drawer-empty">Mengambil detail stok dari server...</div>
              ) : (
                <>
                  <div className="drawer-status-row">
                    <span
                      className={`status-badge ${getStatusClass(
                        selectedDetail.status_ketersediaan
                      )}`}
                    >
                      {formatStatusLabel(selectedDetail.status_ketersediaan)}
                    </span>
                    <span className="drawer-updated">
                      Last updated {formatDateTime(selectedDetail.updated_at)}
                    </span>
                  </div>

                  <div className="metric-grid">
                    <div>
                      <div className="metric-label">Current Stock</div>
                      <div className="metric-value">
                        {selectedDetail.jumlah_stok} {selectedDetail.satuan || 'units'}
                      </div>
                    </div>
                    <div>
                      <div className="metric-label">Min. Alert</div>
                      <div className="metric-value">
                        {selectedDetail.min_stok} {selectedDetail.satuan || 'units'}
                      </div>
                    </div>
                    <div>
                      <div className="metric-label">Location</div>
                      <div className="metric-value">{selectedDetail.lokasi_rak}</div>
                    </div>
                  </div>

                  <h3 className="drawer-section-title">Recent Activity</h3>
                  {itemRecentLogs.length === 0 ? (
                    <div className="drawer-empty">
                      No recent logs found for {selectedDetail.stock_id} yet.
                    </div>
                  ) : (
                    <div className="recent-list">
                      {itemRecentLogs.map((log) => (
                        <div key={log.log_id} className="recent-row">
                          <div>
                            <div className="recent-date">
                              {formatShortDate(log.created_at)}
                            </div>
                            <div className="recent-sub">
                              {log.layanan} · {log.user_role}
                            </div>
                          </div>
                          <span
                            className={`recent-status ${
                              log.status_eksekusi === 'SUCCESS' ? 'ok' : 'fail'
                            }`}
                          >
                            {log.http_code} {log.status_eksekusi}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="drawer-footer">
              <button
                type="button"
                className="btn-outline"
                onClick={closeDetailDrawer}
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

// jalankan react: npm run dev