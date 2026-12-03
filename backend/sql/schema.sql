-- ============================================================================
-- TIKETAN - Dummy Data
-- ============================================================================

DROP TABLE IF EXISTS transaction_seats CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS showtimes CASCADE;
DROP TABLE IF EXISTS studios CASCADE;
DROP TABLE IF EXISTS movies CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Tabel Master: users (Pelanggan & Admin)
CREATE TABLE users (
    user_id         SERIAL PRIMARY KEY,
    full_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(120) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(20)  NOT NULL CHECK (role IN ('customer', 'admin')),
    membership_tier VARCHAR(20)  NOT NULL CHECK (membership_tier IN ('Regular', 'Silver', 'Gold')),
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Master: movies (Katalog Film)
CREATE TABLE movies (
    movie_id         SERIAL PRIMARY KEY,
    movie_slug       VARCHAR(50)  NOT NULL UNIQUE,
    title            VARCHAR(150) NOT NULL,
    release_year     INTEGER      NOT NULL,
    duration_minutes INTEGER      NOT NULL CHECK (duration_minutes > 0),
    genre_category   VARCHAR(40)  NOT NULL,
    genre_detail     VARCHAR(100) NOT NULL,
    rating           NUMERIC(2,1) NOT NULL CHECK (rating >= 0 AND rating <= 5.0),
    producer         VARCHAR(200) NOT NULL,
    director         VARCHAR(150) NOT NULL,
    author           VARCHAR(200) NOT NULL,
    cast_list        TEXT         NOT NULL,
    synopsis         TEXT         NOT NULL,
    poster_path      VARCHAR(200) NOT NULL,
    status           VARCHAR(20)  NOT NULL CHECK (status IN ('now_showing', 'upcoming', 'ended')),
    created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Master: studios (Studio Bioskop & Kelas Tiket)
CREATE TABLE studios (
    studio_id    SERIAL PRIMARY KEY,
    studio_name  VARCHAR(50)  NOT NULL,
    venue_name   VARCHAR(100) NOT NULL,
    studio_type  VARCHAR(20)  NOT NULL CHECK (studio_type IN ('Regular', 'Premiere', 'IMAX')),
    base_price   INTEGER      NOT NULL CHECK (base_price > 0),
    capacity     INTEGER      NOT NULL CHECK (capacity > 0)
);

-- 4. Tabel Master/Jadwal: showtimes (Jadwal Tayang Film)
CREATE TABLE showtimes (
    showtime_id  SERIAL PRIMARY KEY,
    movie_id     INTEGER     NOT NULL REFERENCES movies(movie_id) ON DELETE CASCADE,
    studio_id    INTEGER     NOT NULL REFERENCES studios(studio_id) ON DELETE CASCADE,
    show_date    DATE        NOT NULL,
    show_time    VARCHAR(5)  NOT NULL,
    ticket_price INTEGER     NOT NULL CHECK (ticket_price > 0)
);

-- 5. Tabel Transaksi Utama: transactions (Pemesanan & Pembayaran Tiket)
CREATE TABLE transactions (
    transaction_id SERIAL PRIMARY KEY,
    booking_code   VARCHAR(30) NOT NULL UNIQUE,
    user_id        INTEGER     NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    showtime_id    INTEGER     NOT NULL REFERENCES showtimes(showtime_id) ON DELETE RESTRICT,
    ticket_qty     INTEGER     NOT NULL CHECK (ticket_qty > 0 AND ticket_qty <= 10),
    ticket_price   INTEGER     NOT NULL CHECK (ticket_price > 0),
    service_fee    INTEGER     NOT NULL DEFAULT 4200,
    total_amount   INTEGER     NOT NULL CHECK (total_amount > 0),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('Dana', 'Gopay', 'Ovo', 'Bank')),
    ticket_class   VARCHAR(20) NOT NULL CHECK (ticket_class IN ('Regular', 'Premiere', 'IMAX')),
    status         VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'success', 'cancelled')),
    created_at     TIMESTAMP   NOT NULL,
    paid_at        TIMESTAMP   NULL
);

-- 6. Tabel Detail Transaksi: transaction_seats (Kursi per Pemesanan)
CREATE TABLE transaction_seats (
    seat_booking_id SERIAL PRIMARY KEY,
    transaction_id  INTEGER     NOT NULL REFERENCES transactions(transaction_id) ON DELETE CASCADE,
    showtime_id     INTEGER     NOT NULL REFERENCES showtimes(showtime_id) ON DELETE CASCADE,
    seat_code       VARCHAR(5)  NOT NULL
);

CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_transactions_status     ON transactions(status);
CREATE INDEX idx_showtimes_date          ON showtimes(show_date);

-- ============================================================================
-- DATA DUMMY: USERS (13 baris: 12 customer + 1 admin)
-- ============================================================================
INSERT INTO users (user_id, full_name, email, password_hash, role, membership_tier, created_at) VALUES
-- Password dummy (SHA-256): admin@tiketan, chw2s123, andi123, budi123, citra123, dewi123, eko123, fitri123, gilang123, hana123, indra123, jihan123, kevin123
(1, 'Admin Tiketan', 'admin@tiketan.id', 'aea5be2ce0e08885f5207073f196ed2d5665a140646ee94465293312eba03448', 'admin', 'Gold', '2026-09-01 08:00:00'),
(2, 'CHW2S', 'chw2s@gmail.com', 'a603491176337e88a01ff11a75162f2732bb6e82806fef8d0d704b4034fd43f1', 'customer', 'Gold', '2026-09-10 10:15:00'),
(3, 'Andi Pratama', 'andi.pratama@gmail.com', 'a589ffa7732ffd2f26d23953e26af5c8f6c006690b7982d5f07f671915c0b561', 'customer', 'Gold', '2026-09-12 14:20:00'),
(4, 'Budi Santoso', 'budi.santoso@gmail.com', 'e8979d2eb704c94fa2fa5044edba1c29232526eec3965ffc64308b6783f2de12', 'customer', 'Silver', '2026-09-18 09:05:00'),
(5, 'Citra Lestari', 'citra.lestari@gmail.com', '34dbbc8f279e1e724a4faa512603c56d47e9860a66173d2a0074a8b06916e796', 'customer', 'Gold', '2026-09-25 16:40:00'),
(6, 'Dewi Anggraini', 'dewi.anggraini@gmail.com', '452471a1b359ca017ed315f3e673d2a45210c26f62d06798b60c9eceae680165', 'customer', 'Silver', '2026-10-01 11:10:00'),
(7, 'Eko Wijaya', 'eko.wijaya@gmail.com', '23e290bcc403cbdecd44305586908da8312f18f59c5a059488ba57fdb8c90335', 'customer', 'Regular', '2026-10-04 19:30:00'),
(8, 'Fitri Handayani', 'fitri.handayani@gmail.com', 'f144c1a8673a49a12cef6574833432362bae1e253efd1acb946b0266876763b1', 'customer', 'Silver', '2026-10-09 13:45:00'),
(9, 'Gilang Ramadhan', 'gilang.ramadhan@gmail.com', 'd96c797aec2a1310f0b5913f503f7b96e573d7b0120f942b352e02784bb16ad4', 'customer', 'Regular', '2026-10-15 17:00:00'),
(10, 'Hana Permata', 'hana.permata@gmail.com', '2e0ebdaba0e8e726daf3cab3200afa51365d6d2527f4a4847c19ecc91c310608', 'customer', 'Gold', '2026-10-22 12:25:00'),
(11, 'Indra Kusuma', 'indra.kusuma@gmail.com', '98232ae5c9cb601667eae58d8b75e9a38d7a62168d0cc15364cd45c01cf06255', 'customer', 'Regular', '2026-11-02 15:10:00'),
(12, 'Jihan Aulia', 'jihan.aulia@gmail.com', '2ff456364f8f3553e3b4db7e9ea8d55d6ea1bdfc2d02a2888b4f13729b6ea6e3', 'customer', 'Silver', '2026-11-11 20:05:00'),
(13, 'Kevin Halim', 'kevin.halim@gmail.com', '83353fc5a8fdb345a327b9cd55d88302fc7daec0026bc432025e0eef6944e7de', 'customer', 'Regular', '2026-11-20 18:50:00');

-- ============================================================================
-- DATA DUMMY: MOVIES (10 baris)
-- ============================================================================
INSERT INTO movies (movie_id, movie_slug, title, release_year, duration_minutes, genre_category, genre_detail, rating, producer, director, author, cast_list, synopsis, poster_path, status) VALUES
(1, 'love911', 'Love 911', 2026, 120, 'Comedy', 'Comedy, Romance', 4.9, 'Baek Sun-hee, Son Seung-jin', 'Jeong Gi-hun', 'Jeong Gi-hun, Park Sang-min', 'Go Soo, Han Hyo-Joo', 'A firefighter who lost his wife in a tragic accident and a doctor facing a lawsuit heal each other''s emotional wounds.', 'assets/Love 911.png', 'now_showing'),
(2, 'jujutsukaisen0', 'Jujutsu Kaisen 0', 2026, 105, 'Action', 'Action, Dark Fantasy', 4.4, 'Hiroaki Matsutani, Makoto Kimura, Toshihiro Maeda', 'Sunghoo Park', 'Gege Akutami (manga), Hiroshi Seko (screenplay)', 'Megumi Ogata, Kana Hanazawa, Yuichi Nakamura', 'Yuta Okkotsu is a nervous high school student haunted by his childhood friend Rika who became a powerful Curse.', 'assets/Jujutsu kaisen 0.png', 'now_showing'),
(3, 'devilwearsprada', 'The Devil Wears Prada', 2026, 109, 'Drama', 'Comedy, Drama', 4.6, 'Wendy Finerman', 'David Frankel', 'Aline Brosh McKenna', 'Meryl Streep, Anne Hathaway, Emily Blunt, Stanley Tucci', 'Almost twenty years after the original film, Miranda Priestly returns to face Emily Charlton over influence and revenue.', 'assets/Devil wears prada.png', 'now_showing'),
(4, 'avengers', 'Avengers : End Game', 2026, 181, 'Sci-Fi', 'Sci-Fi, Superhero', 4.9, 'Kevin Feige', 'Anthony Russo, Joe Russo', 'Christopher Markus, Stephen McFeely', 'Robert Downey Jr., Chris Evans, Mark Ruffalo, Chris Hemsworth, Scarlett Johansson', 'After the devastation caused by Thanos, the surviving Avengers assemble with a time-travel plan to restore the universe.', 'assets/Avangers.png', 'now_showing'),
(5, 'kuasagelap', 'Kuasa Gelap', 2026, 120, 'Horror', 'Horror, Mystery', 4.7, 'Robert Ronny, Arvin Sutedja, Pandu Birantoro', 'Bobby Prasetyo', 'Robert Ronny, Andri Cahyadi', 'Lukman Sardi, Jerome Kurnia, Astrid Tiar, Lea Ciarachel, Freya JKT48', 'After a summoning ritual goes wrong, two priests face a terrifying possession far more serious than it first appears.', 'assets/kuasa gelap 1.png', 'now_showing'),
(6, 'sore', 'Sore : Istri Dari Masa Depan', 2026, 119, 'Drama', 'Drama, Sci-Fi', 4.4, 'Suryana Paramita', 'Yandy Laurens', 'Yandy Laurens', 'Dion Wiyoko, Sheila Dara Aisha, Goran Bogdan', 'Jonathan meets Sore, a mysterious woman claiming to be his wife from the future with a mission to save his health.', 'assets/Sore.png', 'now_showing'),
(7, 'mencuriradensaleh', 'Mencuri Raden Saleh', 2026, 154, 'Action', 'Action, Crime, Heist', 4.6, 'Cristian Imanuell', 'Angga Dwimas Sasongko', 'Angga Dwimas Sasongko, Husein M. Atmodjo', 'Iqbaal Ramadhan, Angga Yunanda, Rachel Amanda, Umay Shahab, Aghniny Haque, Ari Irham', 'A group of young friends assemble a team to steal a famous painting by Raden Saleh from the State Palace.', 'assets/mencuri raden saleh.png', 'now_showing'),
(8, 'agaklaen', 'Agak Laen : Menyala Pantiku', 2026, 179, 'Comedy', 'Comedy, Mystery', 4.9, 'Dipa Andika, Ernest Prakasa', 'Muhadkly Acho', 'Muhadkly Acho', 'Boris Bokir, Indra Jegel, Oki Rengga, Bene Dion', 'Four detectives go undercover in a nursing home to find the fugitive wanted for the murder of the mayor''s child.', 'assets/agak laen.png', 'now_showing'),
(9, 'interstellar2', 'Interstellar : Beyond Horizon', 2026, 165, 'Sci-Fi', 'Sci-Fi, Adventure', 4.8, 'Emma Thomas, Christopher Nolan', 'Christopher Nolan', 'Jonathan Nolan', 'Matthew McConaughey, Anne Hathaway, Jessica Chastain', 'A deep-space expedition travels beyond the wormhole to secure humanity''s next habitable frontier.', 'assets/Background.png', 'now_showing'),
(10, 'pengabdisetan3', 'Pengabdi Setan : Malam Terakhir', 2026, 128, 'Horror', 'Horror, Thriller', 4.5, 'Gope T. Samtani', 'Joko Anwar', 'Joko Anwar', 'Tara Basro, Endy Arfian, Nasar Anuz', 'A final reckoning awaits the remaining survivors when an ancient cult returns at midnight.', 'assets/kuasa gelap 1.png', 'upcoming');

-- ============================================================================
-- DATA DUMMY: STUDIOS (4 baris)
-- ============================================================================
INSERT INTO studios (studio_id, studio_name, venue_name, studio_type, base_price, capacity) VALUES
(1, 'Studio 1', 'Plaza Medan Fair XXI', 'Regular', 50000, 176),
(2, 'Studio 2', 'Plaza Medan Fair XXI', 'Regular', 50000, 176),
(3, 'Studio 3', 'Plaza Medan Fair XXI', 'Premiere', 95000, 64),
(4, 'Studio 4', 'Plaza Medan Fair XXI', 'IMAX', 75000, 176);

-- ============================================================================
-- DATA DUMMY: SHOWTIMES (24 jadwal tayang Okt - Des 2026)
-- ============================================================================
INSERT INTO showtimes (showtime_id, movie_id, studio_id, show_date, show_time, ticket_price) VALUES
(1, 1, 1, '2026-10-05', '13:00', 50000),
(2, 4, 4, '2026-10-08', '19:00', 75000),
(3, 8, 2, '2026-10-12', '16:00', 50000),
(4, 2, 1, '2026-10-15', '19:00', 50000),
(5, 3, 3, '2026-10-18', '13:00', 95000),
(6, 5, 2, '2026-10-21', '19:00', 50000),
(7, 7, 4, '2026-10-25', '16:00', 75000),
(8, 6, 1, '2026-10-29', '10:00', 50000),
(9, 4, 4, '2026-11-03', '19:00', 75000),
(10, 8, 1, '2026-11-07', '16:00', 50000),
(11, 1, 2, '2026-11-11', '13:00', 50000),
(12, 5, 3, '2026-11-15', '19:00', 95000),
(13, 7, 2, '2026-11-18', '16:00', 50000),
(14, 9, 4, '2026-11-22', '19:00', 75000),
(15, 3, 1, '2026-11-25', '10:00', 50000),
(16, 2, 3, '2026-11-28', '13:00', 95000),
(17, 4, 4, '2026-12-04', '19:00', 75000),
(18, 8, 1, '2026-12-07', '16:00', 50000),
(19, 9, 3, '2026-12-10', '19:00', 95000),
(20, 5, 2, '2026-12-13', '19:00', 50000),
(21, 1, 1, '2026-12-15', '13:00', 50000),
(22, 7, 4, '2026-12-18', '16:00', 75000),
(23, 6, 2, '2026-12-21', '10:00', 50000),
(24, 2, 3, '2026-12-22', '19:00', 95000);

-- ============================================================================
-- DATA DUMMY: TRANSACTIONS (60 transaksi Okt - Des 2026)
-- ============================================================================
INSERT INTO transactions (transaction_id, booking_code, user_id, showtime_id, ticket_qty, ticket_price, service_fee, total_amount, payment_method, ticket_class, status, created_at, paid_at) VALUES
(1, 'TKT-202610-001', 2, 1, 2, 50000, 4200, 104200, 'Dana', 'Regular', 'success', '2026-10-04 11:20:00', '2026-10-04 11:23:00'),
(2, 'TKT-202610-002', 3, 1, 3, 50000, 4200, 154200, 'Gopay', 'Regular', 'success', '2026-10-04 15:45:00', '2026-10-04 15:48:00'),
(3, 'TKT-202610-003', 4, 2, 4, 75000, 4200, 304200, 'Ovo', 'IMAX', 'success', '2026-10-07 18:10:00', '2026-10-07 18:13:00'),
(4, 'TKT-202610-004', 5, 2, 2, 75000, 4200, 154200, 'Bank', 'IMAX', 'success', '2026-10-08 09:30:00', '2026-10-08 09:33:00'),
(5, 'TKT-202610-005', 6, 3, 3, 50000, 4200, 154200, 'Dana', 'Regular', 'success', '2026-10-11 14:00:00', '2026-10-11 14:03:00'),
(6, 'TKT-202610-006', 7, 3, 2, 50000, 4200, 104200, 'Gopay', 'Regular', 'cancelled', '2026-10-11 16:25:00', NULL),
(7, 'TKT-202610-007', 8, 4, 2, 50000, 4200, 104200, 'Ovo', 'Regular', 'success', '2026-10-14 10:15:00', '2026-10-14 10:18:00'),
(8, 'TKT-202610-008', 9, 4, 1, 50000, 4200, 54200, 'Dana', 'Regular', 'success', '2026-10-15 12:40:00', '2026-10-15 12:43:00'),
(9, 'TKT-202610-009', 3, 5, 2, 95000, 4200, 194200, 'Bank', 'Premiere', 'success', '2026-10-17 17:05:00', '2026-10-17 17:08:00'),
(10, 'TKT-202610-010', 10, 5, 4, 95000, 4200, 384200, 'Gopay', 'Premiere', 'success', '2026-10-18 09:50:00', '2026-10-18 09:53:00'),
(11, 'TKT-202610-011', 5, 6, 3, 50000, 4200, 154200, 'Dana', 'Regular', 'success', '2026-10-20 19:20:00', '2026-10-20 19:23:00'),
(12, 'TKT-202610-012', 2, 6, 2, 50000, 4200, 104200, 'Ovo', 'Regular', 'cancelled', '2026-10-21 11:00:00', NULL),
(13, 'TKT-202610-013', 4, 7, 3, 75000, 4200, 229200, 'Gopay', 'IMAX', 'success', '2026-10-24 13:15:00', '2026-10-24 13:18:00'),
(14, 'TKT-202610-014', 6, 7, 2, 75000, 4200, 154200, 'Bank', 'IMAX', 'success', '2026-10-25 10:45:00', '2026-10-25 10:48:00'),
(15, 'TKT-202610-015', 8, 8, 1, 50000, 4200, 54200, 'Dana', 'Regular', 'success', '2026-10-28 16:30:00', '2026-10-28 16:33:00'),
(16, 'TKT-202610-016', 10, 2, 3, 75000, 4200, 229200, 'Gopay', 'IMAX', 'success', '2026-10-08 13:10:00', '2026-10-08 13:13:00'),
(17, 'TKT-202610-017', 7, 5, 2, 95000, 4200, 194200, 'Ovo', 'Premiere', 'cancelled', '2026-10-18 11:20:00', NULL),
(18, 'TKT-202610-018', 9, 3, 2, 50000, 4200, 104200, 'Dana', 'Regular', 'success', '2026-10-12 11:55:00', '2026-10-12 11:58:00'),
(19, 'TKT-202611-019', 2, 9, 4, 75000, 4200, 304200, 'Gopay', 'IMAX', 'success', '2026-11-02 14:15:00', '2026-11-02 14:18:00'),
(20, 'TKT-202611-020', 3, 9, 3, 75000, 4200, 229200, 'Dana', 'IMAX', 'success', '2026-11-03 10:05:00', '2026-11-03 10:08:00'),
(21, 'TKT-202611-021', 5, 10, 2, 50000, 4200, 104200, 'Ovo', 'Regular', 'success', '2026-11-06 17:40:00', '2026-11-06 17:43:00'),
(22, 'TKT-202611-022', 11, 10, 3, 50000, 4200, 154200, 'Bank', 'Regular', 'success', '2026-11-07 11:20:00', '2026-11-07 11:23:00'),
(23, 'TKT-202611-023', 4, 11, 2, 50000, 4200, 104200, 'Dana', 'Regular', 'success', '2026-11-10 13:50:00', '2026-11-10 13:53:00'),
(24, 'TKT-202611-024', 6, 11, 1, 50000, 4200, 54200, 'Gopay', 'Regular', 'cancelled', '2026-11-11 09:10:00', NULL),
(25, 'TKT-202611-025', 10, 12, 4, 95000, 4200, 384200, 'Bank', 'Premiere', 'success', '2026-11-14 18:30:00', '2026-11-14 18:33:00'),
(26, 'TKT-202611-026', 12, 12, 2, 95000, 4200, 194200, 'Gopay', 'Premiere', 'success', '2026-11-15 12:15:00', '2026-11-15 12:18:00'),
(27, 'TKT-202611-027', 7, 13, 2, 50000, 4200, 104200, 'Ovo', 'Regular', 'success', '2026-11-17 15:45:00', '2026-11-17 15:48:00'),
(28, 'TKT-202611-028', 8, 13, 3, 50000, 4200, 154200, 'Dana', 'Regular', 'success', '2026-11-18 11:35:00', '2026-11-18 11:38:00'),
(29, 'TKT-202611-029', 3, 14, 5, 75000, 4200, 379200, 'Gopay', 'IMAX', 'success', '2026-11-21 16:20:00', '2026-11-21 16:23:00'),
(30, 'TKT-202611-030', 2, 14, 2, 75000, 4200, 154200, 'Bank', 'IMAX', 'success', '2026-11-22 14:10:00', '2026-11-22 14:13:00'),
(31, 'TKT-202611-031', 13, 15, 2, 50000, 4200, 104200, 'Dana', 'Regular', 'cancelled', '2026-11-24 19:00:00', NULL),
(32, 'TKT-202611-032', 9, 15, 1, 50000, 4200, 54200, 'Ovo', 'Regular', 'success', '2026-11-25 08:30:00', '2026-11-25 08:33:00'),
(33, 'TKT-202611-033', 5, 16, 3, 95000, 4200, 289200, 'Gopay', 'Premiere', 'success', '2026-11-27 12:45:00', '2026-11-27 12:48:00'),
(34, 'TKT-202611-034', 11, 16, 2, 95000, 4200, 194200, 'Bank', 'Premiere', 'pending', '2026-11-28 09:20:00', NULL),
(35, 'TKT-202611-035', 12, 9, 2, 75000, 4200, 154200, 'Dana', 'IMAX', 'success', '2026-11-03 15:00:00', '2026-11-03 15:03:00'),
(36, 'TKT-202611-036', 10, 10, 4, 50000, 4200, 204200, 'Gopay', 'Regular', 'success', '2026-11-07 13:15:00', '2026-11-07 13:18:00'),
(37, 'TKT-202611-037', 4, 14, 3, 75000, 4200, 229200, 'Ovo', 'IMAX', 'cancelled', '2026-11-22 10:00:00', NULL),
(38, 'TKT-202611-038', 6, 12, 2, 95000, 4200, 194200, 'Dana', 'Premiere', 'success', '2026-11-15 16:20:00', '2026-11-15 16:23:00'),
(39, 'TKT-202612-039', 2, 17, 4, 75000, 4200, 304200, 'Gopay', 'IMAX', 'success', '2026-12-03 18:20:00', '2026-12-03 18:23:00'),
(40, 'TKT-202612-040', 3, 17, 5, 75000, 4200, 379200, 'Bank', 'IMAX', 'success', '2026-12-04 11:10:00', '2026-12-04 11:13:00'),
(41, 'TKT-202612-041', 5, 17, 3, 75000, 4200, 229200, 'Dana', 'IMAX', 'success', '2026-12-04 15:30:00', '2026-12-04 15:33:00'),
(42, 'TKT-202612-042', 4, 18, 3, 50000, 4200, 154200, 'Ovo', 'Regular', 'success', '2026-12-06 14:40:00', '2026-12-06 14:43:00'),
(43, 'TKT-202612-043', 6, 18, 2, 50000, 4200, 104200, 'Dana', 'Regular', 'success', '2026-12-07 10:25:00', '2026-12-07 10:28:00'),
(44, 'TKT-202612-044', 10, 18, 4, 50000, 4200, 204200, 'Gopay', 'Regular', 'success', '2026-12-07 13:50:00', '2026-12-07 13:53:00'),
(45, 'TKT-202612-045', 3, 19, 4, 95000, 4200, 384200, 'Bank', 'Premiere', 'success', '2026-12-09 19:15:00', '2026-12-09 19:18:00'),
(46, 'TKT-202612-046', 12, 19, 3, 95000, 4200, 289200, 'Gopay', 'Premiere', 'success', '2026-12-10 12:30:00', '2026-12-10 12:33:00'),
(47, 'TKT-202612-047', 2, 19, 2, 95000, 4200, 194200, 'Dana', 'Premiere', 'success', '2026-12-10 16:45:00', '2026-12-10 16:48:00'),
(48, 'TKT-202612-048', 7, 20, 2, 50000, 4200, 104200, 'Ovo', 'Regular', 'cancelled', '2026-12-12 17:10:00', NULL),
(49, 'TKT-202612-049', 8, 20, 3, 50000, 4200, 154200, 'Dana', 'Regular', 'success', '2026-12-13 13:05:00', '2026-12-13 13:08:00'),
(50, 'TKT-202612-050', 11, 20, 2, 50000, 4200, 104200, 'Gopay', 'Regular', 'success', '2026-12-13 15:40:00', '2026-12-13 15:43:00'),
(51, 'TKT-202612-051', 9, 21, 2, 50000, 4200, 104200, 'Dana', 'Regular', 'success', '2026-12-14 20:00:00', '2026-12-14 20:03:00'),
(52, 'TKT-202612-052', 13, 21, 3, 50000, 4200, 154200, 'Ovo', 'Regular', 'pending', '2026-12-15 09:15:00', NULL),
(53, 'TKT-202612-053', 5, 22, 4, 75000, 4200, 304200, 'Gopay', 'IMAX', 'success', '2026-12-17 16:50:00', '2026-12-17 16:53:00'),
(54, 'TKT-202612-054', 10, 22, 3, 75000, 4200, 229200, 'Bank', 'IMAX', 'success', '2026-12-18 10:35:00', '2026-12-18 10:38:00'),
(55, 'TKT-202612-055', 4, 22, 2, 75000, 4200, 154200, 'Dana', 'IMAX', 'pending', '2026-12-18 13:20:00', NULL),
(56, 'TKT-202612-056', 6, 23, 2, 50000, 4200, 104200, 'Ovo', 'Regular', 'success', '2026-12-19 11:00:00', '2026-12-19 11:03:00'),
(57, 'TKT-202612-057', 7, 23, 1, 50000, 4200, 54200, 'Bank', 'Regular', 'cancelled', '2026-12-19 14:25:00', NULL),
(58, 'TKT-202612-058', 12, 24, 3, 95000, 4200, 289200, 'Gopay', 'Premiere', 'pending', '2026-12-20 09:40:00', NULL),
(59, 'TKT-202612-059', 2, 24, 4, 95000, 4200, 384200, 'Bank', 'Premiere', 'success', '2026-12-20 12:15:00', '2026-12-20 12:18:00'),
(60, 'TKT-202612-060', 8, 24, 2, 95000, 4200, 194200, 'Dana', 'Premiere', 'pending', '2026-12-20 17:30:00', NULL);

-- ============================================================================
-- DATA DUMMY: TRANSACTION_SEATS (158 kursi)
-- ============================================================================
INSERT INTO transaction_seats (seat_booking_id, transaction_id, showtime_id, seat_code) VALUES
(1, 1, 1, 'B5'),
(2, 1, 1, 'B6'),
(3, 2, 1, 'B7'),
(4, 2, 1, 'B8'),
(5, 2, 1, 'B9'),
(6, 3, 2, 'B5'),
(7, 3, 2, 'B6'),
(8, 3, 2, 'B7'),
(9, 3, 2, 'B8'),
(10, 4, 2, 'B9'),
(11, 4, 2, 'B10'),
(12, 5, 3, 'B5'),
(13, 5, 3, 'B6'),
(14, 5, 3, 'B7'),
(15, 6, 3, 'B8'),
(16, 6, 3, 'B9'),
(17, 7, 4, 'B5'),
(18, 7, 4, 'B6'),
(19, 8, 4, 'B7'),
(20, 9, 5, 'B5'),
(21, 9, 5, 'B6'),
(22, 10, 5, 'B7'),
(23, 10, 5, 'B8'),
(24, 10, 5, 'B9'),
(25, 10, 5, 'B10'),
(26, 11, 6, 'B5'),
(27, 11, 6, 'B6'),
(28, 11, 6, 'B7'),
(29, 12, 6, 'B8'),
(30, 12, 6, 'B9'),
(31, 13, 7, 'B5'),
(32, 13, 7, 'B6'),
(33, 13, 7, 'B7'),
(34, 14, 7, 'B8'),
(35, 14, 7, 'B9'),
(36, 15, 8, 'B5'),
(37, 16, 2, 'B11'),
(38, 16, 2, 'B12'),
(39, 16, 2, 'B13'),
(40, 17, 5, 'B11'),
(41, 17, 5, 'B12'),
(42, 18, 3, 'B10'),
(43, 18, 3, 'B11'),
(44, 19, 9, 'B5'),
(45, 19, 9, 'B6'),
(46, 19, 9, 'B7'),
(47, 19, 9, 'B8'),
(48, 20, 9, 'B9'),
(49, 20, 9, 'B10'),
(50, 20, 9, 'B11'),
(51, 21, 10, 'B5'),
(52, 21, 10, 'B6'),
(53, 22, 10, 'B7'),
(54, 22, 10, 'B8'),
(55, 22, 10, 'B9'),
(56, 23, 11, 'B5'),
(57, 23, 11, 'B6'),
(58, 24, 11, 'B7'),
(59, 25, 12, 'B5'),
(60, 25, 12, 'B6'),
(61, 25, 12, 'B7'),
(62, 25, 12, 'B8'),
(63, 26, 12, 'B9'),
(64, 26, 12, 'B10'),
(65, 27, 13, 'B5'),
(66, 27, 13, 'B6'),
(67, 28, 13, 'B7'),
(68, 28, 13, 'B8'),
(69, 28, 13, 'B9'),
(70, 29, 14, 'B5'),
(71, 29, 14, 'B6'),
(72, 29, 14, 'B7'),
(73, 29, 14, 'B8'),
(74, 29, 14, 'B9'),
(75, 30, 14, 'B10'),
(76, 30, 14, 'B11'),
(77, 31, 15, 'B5'),
(78, 31, 15, 'B6'),
(79, 32, 15, 'B7'),
(80, 33, 16, 'B5'),
(81, 33, 16, 'B6'),
(82, 33, 16, 'B7'),
(83, 34, 16, 'B8'),
(84, 34, 16, 'B9'),
(85, 35, 9, 'B12'),
(86, 35, 9, 'B13'),
(87, 36, 10, 'B10'),
(88, 36, 10, 'B11'),
(89, 36, 10, 'B12'),
(90, 36, 10, 'B13'),
(91, 37, 14, 'B12'),
(92, 37, 14, 'B13'),
(93, 37, 14, 'B14'),
(94, 38, 12, 'B11'),
(95, 38, 12, 'B12'),
(96, 39, 17, 'B5'),
(97, 39, 17, 'B6'),
(98, 39, 17, 'B7'),
(99, 39, 17, 'B8'),
(100, 40, 17, 'B9'),
(101, 40, 17, 'B10'),
(102, 40, 17, 'B11'),
(103, 40, 17, 'B12'),
(104, 40, 17, 'B13'),
(105, 41, 17, 'B14'),
(106, 41, 17, 'B15'),
(107, 41, 17, 'B16'),
(108, 42, 18, 'B5'),
(109, 42, 18, 'B6'),
(110, 42, 18, 'B7'),
(111, 43, 18, 'B8'),
(112, 43, 18, 'B9'),
(113, 44, 18, 'B10'),
(114, 44, 18, 'B11'),
(115, 44, 18, 'B12'),
(116, 44, 18, 'B13'),
(117, 45, 19, 'B5'),
(118, 45, 19, 'B6'),
(119, 45, 19, 'B7'),
(120, 45, 19, 'B8'),
(121, 46, 19, 'B9'),
(122, 46, 19, 'B10'),
(123, 46, 19, 'B11'),
(124, 47, 19, 'B12'),
(125, 47, 19, 'B13'),
(126, 48, 20, 'B5'),
(127, 48, 20, 'B6'),
(128, 49, 20, 'B7'),
(129, 49, 20, 'B8'),
(130, 49, 20, 'B9'),
(131, 50, 20, 'B10'),
(132, 50, 20, 'B11'),
(133, 51, 21, 'B5'),
(134, 51, 21, 'B6'),
(135, 52, 21, 'B7'),
(136, 52, 21, 'B8'),
(137, 52, 21, 'B9'),
(138, 53, 22, 'B5'),
(139, 53, 22, 'B6'),
(140, 53, 22, 'B7'),
(141, 53, 22, 'B8'),
(142, 54, 22, 'B9'),
(143, 54, 22, 'B10'),
(144, 54, 22, 'B11'),
(145, 55, 22, 'B12'),
(146, 55, 22, 'B13'),
(147, 56, 23, 'B5'),
(148, 56, 23, 'B6'),
(149, 57, 23, 'B7'),
(150, 58, 24, 'B5'),
(151, 58, 24, 'B6'),
(152, 58, 24, 'B7'),
(153, 59, 24, 'B8'),
(154, 59, 24, 'B9'),
(155, 59, 24, 'B10'),
(156, 59, 24, 'B11'),
(157, 60, 24, 'B12'),
(158, 60, 24, 'B13');

-- Sinkronisasi sequence SERIAL agar INSERT berikutnya aman
SELECT setval('users_user_id_seq', (SELECT MAX(user_id) FROM users));
SELECT setval('movies_movie_id_seq', (SELECT MAX(movie_id) FROM movies));
SELECT setval('studios_studio_id_seq', (SELECT MAX(studio_id) FROM studios));
SELECT setval('showtimes_showtime_id_seq', (SELECT MAX(showtime_id) FROM showtimes));
SELECT setval('transactions_transaction_id_seq', (SELECT MAX(transaction_id) FROM transactions));
SELECT setval('transaction_seats_seat_booking_id_seq', (SELECT MAX(seat_booking_id) FROM transaction_seats));
