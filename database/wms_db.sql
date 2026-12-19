-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 18, 2026 at 03:10 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `wms_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `barang`
--

CREATE TABLE `barang` (
  `kode_barang` varchar(20) NOT NULL,
  `nama_barang` varchar(100) NOT NULL,
  `kategori` varchar(50) NOT NULL,
  `satuan` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `barang`
--

INSERT INTO `barang` (`kode_barang`, `nama_barang`, `kategori`, `satuan`, `created_at`, `updated_at`) VALUES
('SKU-001', 'Aqua 600ml', 'Beverages', 'Bottle', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-002', 'Aqua 1500ml', 'Beverages', 'Bottle', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-003', 'Teh Botol Sosro 450ml', 'Beverages', 'Bottle', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-004', 'Pocari Sweat 500ml', 'Beverages', 'Bottle', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-005', 'Indomie Goreng', 'Food & Snacks', 'Box', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-006', 'Chitato Sapi Panggang', 'Food & Snacks', 'Pack', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-007', 'Oreo Vanilla 133g', 'Food & Snacks', 'Pack', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-008', 'Lifebuoy Body Wash 450ml', 'Personal Care', 'Bottle', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-009', 'Pepsodent White 190g', 'Personal Care', 'Pcs', '2026-12-17 12:42:24', '2026-12-17 12:42:24'),
('SKU-010', 'Sunlight Jeruk Nipis 755ml', 'Household', 'Pouch', '2026-12-17 12:42:24', '2026-12-17 12:42:24');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_log`
--

CREATE TABLE `riwayat_log` (
  `log_id` int(11) NOT NULL,
  `user_role` varchar(50) NOT NULL,
  `layanan` varchar(80) NOT NULL,
  `endpoint` varchar(100) NOT NULL,
  `http_method` varchar(10) NOT NULL,
  `status_eksekusi` enum('SUCCESS','FAILED') NOT NULL,
  `http_code` int(11) NOT NULL,
  `detail_aktivitas` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `riwayat_log`
--

INSERT INTO `riwayat_log` (`log_id`, `user_role`, `layanan`, `endpoint`, `http_method`, `status_eksekusi`, `http_code`, `detail_aktivitas`, `created_at`) VALUES
(1, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 06:08:56'),
(2, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:08:56'),
(3, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 06:13:38'),
(4, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:13:38'),
(5, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:13:39'),
(6, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 06:13:57'),
(7, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:13:59'),
(8, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:13:59'),
(9, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 06:14:05'),
(10, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:14:05'),
(11, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 4 dari 10 item (keyword=\"\", category=\"Beverages\", status=\"All\").', '2026-12-18 06:14:07'),
(12, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 06:14:08'),
(13, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:14:09'),
(14, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"aqua\", category=\"All\", status=\"All\").', '2026-12-18 06:14:11'),
(15, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 06:14:12'),
(16, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 5 dari 10 item (keyword=\"\", category=\"All\", status=\"Available\").', '2026-12-18 06:14:14'),
(17, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 3 dari 10 item (keyword=\"\", category=\"All\", status=\"Low Stock\").', '2026-12-18 06:14:15'),
(18, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"\", category=\"All\", status=\"Out of Stock\").', '2026-12-18 06:14:16'),
(19, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 06:14:17'),
(20, 'Warehouse Staff', 'Sinkronisasi Stock', '/api/stocks/refresh', 'GET', 'SUCCESS', 200, 'Sinkronisasi ulang selesai (force_sync=true, status=REFRESHED, total=10).', '2026-12-18 06:14:18'),
(21, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 4 dari 10 item (keyword=\"\", category=\"Beverages\", status=\"All\").', '2026-12-18 07:38:33'),
(22, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:33'),
(23, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(24, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(25, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(26, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(27, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(28, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(29, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(30, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:35'),
(31, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 4 dari 10 item (keyword=\"\", category=\"Beverages\", status=\"All\").', '2026-12-18 07:38:36'),
(32, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:36'),
(33, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:36'),
(34, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 4 dari 10 item (keyword=\"\", category=\"Beverages\", status=\"All\").', '2026-12-18 07:38:37'),
(35, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:38'),
(36, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:38:38'),
(37, 'Warehouse Staff', 'Stock & Barang', '/api/stocks/STK-006', 'GET', 'SUCCESS', 200, 'Mengambil detail entitas STK-006 (Chitato Sapi Panggang).', '2026-12-18 07:38:40'),
(38, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 07:39:14'),
(39, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:39:14'),
(40, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:39:16'),
(41, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 07:39:16'),
(42, 'Warehouse Staff', 'Sinkronisasi Stock', '/api/stocks/refresh', 'GET', 'SUCCESS', 200, 'Sinkronisasi ulang selesai (force_sync=true, status=REFRESHED, total=10).', '2026-12-18 09:20:29'),
(43, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:20:34'),
(44, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:20:34'),
(45, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:20:34'),
(46, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:20:34'),
(47, 'Warehouse Staff', 'Stock & Barang', '/api/stocks/STK-001', 'GET', 'SUCCESS', 200, 'Mengambil detail entitas STK-001 (Aqua 600ml).', '2026-12-18 09:20:36'),
(48, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:21:26'),
(49, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:26'),
(50, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:27'),
(51, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:27'),
(52, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:27'),
(53, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:27'),
(54, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:28'),
(55, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:28'),
(56, 'Warehouse Staff', 'Stock & Barang', '/api/stocks/STK-001', 'GET', 'SUCCESS', 200, 'Mengambil detail entitas STK-001 (Aqua 600ml).', '2026-12-18 09:21:33'),
(57, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:21:44'),
(58, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:44'),
(59, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 4 dari 10 item (keyword=\"\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:21:49'),
(60, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:21:54'),
(61, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:21:54'),
(62, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 4 dari 10 item (keyword=\"\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:22:02'),
(63, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:22:07'),
(64, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:22:12'),
(65, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:22:12'),
(66, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:22:22'),
(67, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:22:22'),
(68, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:11'),
(69, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:12'),
(70, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:13'),
(71, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:13'),
(72, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:13'),
(73, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:13'),
(74, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:23:17'),
(75, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:23:17'),
(76, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:19'),
(77, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 1 dari 10 item (keyword=\"\", category=\"Household\", status=\"All\").', '2026-12-18 09:23:21'),
(78, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:23:22'),
(79, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:23:22'),
(80, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 1 dari 10 item (keyword=\"\", category=\"Household\", status=\"All\").', '2026-12-18 09:23:23'),
(81, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:24'),
(82, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:24'),
(83, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:23:24'),
(84, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:26:19'),
(85, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 5 dari 10 item (keyword=\"\", category=\"All\", status=\"Available\").', '2026-12-18 09:26:20'),
(86, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:26:24'),
(87, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:26:24'),
(88, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:26:24'),
(89, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:26:25'),
(90, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:26:33'),
(91, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:26:35'),
(92, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:26:35'),
(93, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:26:35'),
(94, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:26:53'),
(95, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:26:53'),
(96, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 1 dari 10 item (keyword=\"\", category=\"Household\", status=\"All\").', '2026-12-18 09:26:57'),
(97, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"\", category=\"Household\", status=\"Available\").', '2026-12-18 09:27:01'),
(98, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:27:06'),
(99, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:27:06'),
(100, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:27:06'),
(101, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:27:06'),
(102, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 4 dari 10 item (keyword=\"\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:29:29'),
(103, 'Unknown', 'Stock & Barang', '/api/stocks/filter', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:44:25'),
(104, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:44:37'),
(105, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:44:37'),
(106, 'Unknown', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:45:09'),
(107, 'Unknown', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:46:38'),
(108, 'Unknown', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:46:48'),
(109, 'Unknown', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:46:49'),
(110, 'Unknown', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:46:49'),
(111, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqua\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:46:54'),
(112, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqua\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:47:18'),
(113, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:11'),
(114, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:12'),
(115, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:13'),
(116, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:14'),
(117, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"Aqa\", category=\"xxxs\", status=\"All\").', '2026-12-18 09:48:20'),
(118, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"Aqa\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:25'),
(119, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"Aqa\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:26'),
(120, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"Aqa\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:27'),
(121, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"Aqa\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:28'),
(122, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"Aqa\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:39'),
(123, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqua\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:49'),
(124, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqua\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:49'),
(125, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:53'),
(126, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:54'),
(127, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:54'),
(128, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqu\", category=\"Beverages\", status=\"All\").', '2026-12-18 09:48:55'),
(129, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 504, 'Waktu sinkronisasi data stok habis (timeout).', '2026-12-18 09:49:03'),
(130, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 504, 'Waktu sinkronisasi data stok habis (timeout).', '2026-12-18 09:49:12'),
(131, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 504, 'Waktu sinkronisasi data stok habis (timeout).', '2026-12-18 09:49:21'),
(132, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 504, 'Waktu sinkronisasi data stok habis (timeout).', '2026-12-18 09:49:29'),
(133, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 504, 'Waktu sinkronisasi data stok habis (timeout).', '2026-12-18 09:54:19'),
(134, 'Warehouse Staff', 'Sinkronisasi Stock', '/api/stocks/refresh', 'GET', 'FAILED', 504, 'Waktu sinkronisasi data stok habis (timeout).', '2026-12-18 09:54:54'),
(135, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 09:55:03'),
(136, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:55:03'),
(137, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:55:03'),
(138, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 09:55:03'),
(139, 'Warehouse Staff', 'Sinkronisasi Stock', '/api/stocks/refresh', 'GET', 'SUCCESS', 200, 'Sinkronisasi ulang selesai (force_sync=true, status=REFRESHED, total=10).', '2026-12-18 09:55:03'),
(140, 'Warehouse Staff', 'Sinkronisasi Stock', '/api/stocks/refresh', 'GET', 'SUCCESS', 200, 'Sinkronisasi ulang selesai (force_sync=true, status=REFRESHED, total=10).', '2026-12-18 09:55:04'),
(141, 'Warehouse Staff', 'Sinkronisasi Stock', '/api/stocks/refresh', 'GET', 'SUCCESS', 200, 'Sinkronisasi ulang selesai (force_sync=true, status=REFRESHED, total=10).', '2026-12-18 09:55:04'),
(142, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 3 dari 10 item (keyword=\"\", category=\"Food & Snacks\", status=\"All\").', '2026-12-18 09:55:06'),
(143, 'Warehouse Staff', 'Sinkronisasi Stock', '/api/stocks/refresh', 'GET', 'SUCCESS', 200, 'Sinkronisasi ulang selesai (force_sync=true, status=REFRESHED, total=10).', '2026-12-18 09:55:07'),
(144, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 10 dari 10 item (keyword=\"\", category=\"All\", status=\"All\").', '2026-12-18 09:55:12'),
(145, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 2 dari 10 item (keyword=\"Aqua\", category=\"All\", status=\"All\").', '2026-12-18 09:56:42'),
(146, 'Unknown', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:56:47'),
(147, 'Unknown', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Unknown\".', '2026-12-18 09:56:48'),
(148, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 10 dari 10 item (keyword=\"\", category=\"All\", status=\"All\").', '2026-12-18 09:57:42'),
(149, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:17:32'),
(150, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 12:17:32'),
(151, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'SUCCESS', 200, 'Filter berhasil: 10 dari 10 item (keyword=\"\", category=\"All\", status=\"All\").', '2026-12-18 12:17:51'),
(152, 'Guest', 'Lihat Stock', '/api/stocks', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Guest\".', '2026-12-18 12:26:49'),
(153, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:26:54'),
(154, 'Guest', 'Lihat Stock', '/api/stocks', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Guest\".', '2026-12-18 12:27:00'),
(155, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:27:02'),
(156, 'Warehouse Supervisor', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:31:31'),
(157, 'Super Admin', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 12:31:33'),
(158, 'Warehouse Supervisor', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 12:31:34'),
(159, 'Administrator', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:31:35'),
(160, 'Super Admin', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (CACHE_HIT).', '2026-12-18 12:31:36'),
(161, 'Guest', 'Lihat Stock', '/api/stocks', 'GET', 'FAILED', 401, 'Otorisasi gagal untuk peran \"Guest\".', '2026-12-18 12:31:37'),
(162, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:31:41'),
(163, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"fff\", category=\"All\", status=\"All\").', '2026-12-18 12:31:46'),
(164, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"wkaowa\", category=\"All\", status=\"All\").', '2026-12-18 12:31:51'),
(165, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 400, 'Input filter ditolak oleh validasi regex: {\"keyword\":\"]\",\"category\":\"All\",\"status\":\"All\"}', '2026-12-18 12:31:54'),
(166, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:31:55'),
(167, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"___\", category=\"All\", status=\"All\").', '2026-12-18 12:31:58'),
(168, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:32:01'),
(169, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 400, 'Input filter ditolak oleh validasi regex: {\"keyword\":\"//\",\"category\":\"All\",\"status\":\"All\"}', '2026-12-18 12:32:03'),
(170, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 400, 'Input filter ditolak oleh validasi regex: {\"keyword\":\"{{\",\"category\":\"All\",\"status\":\"All\"}', '2026-12-18 12:32:06'),
(171, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"_\", category=\"All\", status=\"All\").', '2026-12-18 12:32:08'),
(172, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 404, 'Filter tanpa hasil (keyword=\"...\", category=\"All\", status=\"All\").', '2026-12-18 12:32:10'),
(173, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 400, 'Input filter ditolak oleh validasi regex: {\"keyword\":\"////\",\"category\":\"All\",\"status\":\"All\"}', '2026-12-18 12:32:13'),
(174, 'Warehouse Staff', 'Filtering Stock', '/api/stocks/filter', 'POST', 'FAILED', 400, 'Input filter ditolak oleh validasi regex: {\"keyword\":\"////\",\"category\":\"All\",\"status\":\"All\"}', '2026-12-18 12:32:15'),
(175, 'Warehouse Staff', 'Lihat Stock', '/api/stocks', 'GET', 'SUCCESS', 200, 'Menampilkan 10 data stok (REFRESHED).', '2026-12-18 12:32:16');

-- --------------------------------------------------------

--
-- Table structure for table `stocks`
--

CREATE TABLE `stocks` (
  `stock_id` varchar(20) NOT NULL,
  `kode_barang` varchar(20) NOT NULL,
  `jumlah_stok` int(11) NOT NULL DEFAULT 0,
  `min_stok` int(11) NOT NULL DEFAULT 10,
  `status_ketersediaan` enum('Available','Low Stock','Out of Stock') NOT NULL DEFAULT 'Available',
  `lokasi_rak` varchar(30) NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `stocks`
--

INSERT INTO `stocks` (`stock_id`, `kode_barang`, `jumlah_stok`, `min_stok`, `status_ketersediaan`, `lokasi_rak`, `updated_at`) VALUES
('STK-001', 'SKU-001', 120, 20, 'Available', 'Rack A-01', '2026-12-17 12:42:24'),
('STK-002', 'SKU-002', 15, 20, 'Low Stock', 'Rack A-02', '2026-12-17 12:42:24'),
('STK-003', 'SKU-003', 85, 20, 'Available', 'Rack A-03', '2026-12-17 12:42:24'),
('STK-004', 'SKU-004', 0, 15, 'Out of Stock', 'Rack A-04', '2026-12-17 12:42:24'),
('STK-005', 'SKU-005', 45, 15, 'Available', 'Rack B-01', '2026-12-17 12:42:24'),
('STK-006', 'SKU-006', 8, 10, 'Low Stock', 'Rack B-02', '2026-12-17 12:42:24'),
('STK-007', 'SKU-007', 60, 12, 'Available', 'Rack B-03', '2026-12-17 12:42:24'),
('STK-008', 'SKU-008', 0, 10, 'Out of Stock', 'Rack C-01', '2026-12-17 12:42:24'),
('STK-009', 'SKU-009', 35, 10, 'Available', 'Rack C-02', '2026-12-17 12:42:24'),
('STK-010', 'SKU-010', 5, 10, 'Low Stock', 'Rack D-01', '2026-12-17 12:42:24');

-- --------------------------------------------------------

--
-- Table structure for table `stock_adjustments`
--

CREATE TABLE `stock_adjustments` (
  `adj_id` int(11) NOT NULL,
  `ref_code` varchar(20) NOT NULL,
  `stock_id` varchar(20) NOT NULL,
  `previous_qty` int(11) NOT NULL,
  `adjustment_delta` int(11) NOT NULL,
  `new_qty` int(11) NOT NULL,
  `reason` varchar(100) NOT NULL,
  `performed_by` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `stock_adjustments`
--

INSERT INTO `stock_adjustments` (`adj_id`, `ref_code`, `stock_id`, `previous_qty`, `adjustment_delta`, `new_qty`, `reason`, `performed_by`, `created_at`) VALUES
(1, 'ADJ-0037', 'SKU-031', 522, -2, 520, 'Stock count difference', 'Budi (Staff)', '2026-10-17 03:05:00'),
(2, 'ADJ-0038', 'SKU-002', 0, 18, 18, 'Restock correction', 'Siti (Staff)', '2026-10-24 06:30:00'),
(3, 'ADJ-0039', 'SKU-022', 3, -3, 0, 'Expired items removed', 'Budi (Staff)', '2026-10-28 04:45:00'),
(4, 'ADJ-0040', 'SKU-014', 22, 4, 26, 'Recount correction', 'Siti (Staff)', '2026-10-29 02:12:00'),
(5, 'ADJ-0041', 'SKU-009', 245, -5, 240, 'Damaged goods', 'Budi (Staff)', '2026-10-30 09:20:00'),
(6, 'ADJ-0042', 'SKU-001', 105, -5, 100, 'Stock count difference', 'Siti (Staff)', '2026-11-02 07:58:00');

-- --------------------------------------------------------

--
-- Table structure for table `stock_alerts`
--

CREATE TABLE `stock_alerts` (
  `stock_id` varchar(20) NOT NULL,
  `alert_type` varchar(50) NOT NULL DEFAULT 'Low stock threshold',
  `notify_via` varchar(100) NOT NULL DEFAULT 'In-app, Email',
  `notify_roles` varchar(150) NOT NULL DEFAULT 'Warehouse Supervisor, Super Administrator',
  `is_enabled` tinyint(1) NOT NULL DEFAULT 1,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `stock_alerts`
--

INSERT INTO `stock_alerts` (`stock_id`, `alert_type`, `notify_via`, `notify_roles`, `is_enabled`, `updated_at`) VALUES
('SKU-001', 'Low stock threshold', 'In-app, Email', 'Warehouse Supervisor, Super Administrator', 1, '2026-12-14 16:39:46'),
('SKU-002', 'Low stock threshold', 'In-app', 'Warehouse Supervisor, Super Administrator', 1, '2026-12-14 16:39:46'),
('SKU-009', 'Low stock threshold', 'In-app', 'Warehouse Supervisor, Super Administrator', 1, '2026-12-14 16:39:46'),
('SKU-014', 'Low stock threshold', 'In-app, Email', 'Warehouse Supervisor, Super Administrator', 1, '2026-12-14 16:39:46'),
('SKU-022', 'Low stock threshold', 'In-app', 'Warehouse Supervisor, Super Administrator', 0, '2026-12-14 16:39:46'),
('SKU-031', 'Low stock threshold', 'In-app', 'Warehouse Supervisor, Super Administrator', 1, '2026-12-14 16:39:46');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `barang`
--
ALTER TABLE `barang`
  ADD PRIMARY KEY (`kode_barang`);

--
-- Indexes for table `riwayat_log`
--
ALTER TABLE `riwayat_log`
  ADD PRIMARY KEY (`log_id`);

--
-- Indexes for table `stocks`
--
ALTER TABLE `stocks`
  ADD PRIMARY KEY (`stock_id`),
  ADD KEY `fk_stocks_barang` (`kode_barang`);

--
-- Indexes for table `stock_adjustments`
--
ALTER TABLE `stock_adjustments`
  ADD PRIMARY KEY (`adj_id`);

--
-- Indexes for table `stock_alerts`
--
ALTER TABLE `stock_alerts`
  ADD PRIMARY KEY (`stock_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `riwayat_log`
--
ALTER TABLE `riwayat_log`
  MODIFY `log_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=176;

--
-- AUTO_INCREMENT for table `stock_adjustments`
--
ALTER TABLE `stock_adjustments`
  MODIFY `adj_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `stocks`
--
ALTER TABLE `stocks`
  ADD CONSTRAINT `fk_stocks_barang` FOREIGN KEY (`kode_barang`) REFERENCES `barang` (`kode_barang`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
