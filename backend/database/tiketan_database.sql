-- =============================================================================
-- TIKETAN DATABASE SCHEMA & SEED DATA (PostgreSQL)
-- =============================================================================

-- 1. RESET SCHEMA (1 perintah untuk semua tabel)
DROP TABLE IF EXISTS contact_messages, sessions, transaction_seats, transactions, showtimes, studio_seats, studios, cinemas, movie_genres, genres, movies, users CASCADE;

-- 2. STRUKTUR TABEL & INDEX
CREATE TABLE users (
    user_id         SERIAL PRIMARY KEY,
    full_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(120) NOT NULL UNIQUE,
    password        VARCHAR(100) NOT NULL DEFAULT 'tiketan123',
    role            VARCHAR(20)  NOT NULL CHECK (role IN ('customer', 'admin')),
    membership_tier VARCHAR(20)  NOT NULL CHECK (membership_tier IN ('Regular', 'Silver', 'Gold')),
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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
    poster_path      TEXT         NOT NULL,
    status           VARCHAR(20)  NOT NULL CHECK (status IN ('now_showing', 'upcoming', 'ended')),
    trailer_url      VARCHAR(255),
    created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE genres (
    genre_id SERIAL PRIMARY KEY,
    name     VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE movie_genres (
    movie_id INTEGER NOT NULL REFERENCES movies(movie_id) ON DELETE CASCADE,
    genre_id INTEGER NOT NULL REFERENCES genres(genre_id) ON DELETE RESTRICT,
    PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE cinemas (
    cinema_id SERIAL PRIMARY KEY,
    name      VARCHAR(100) NOT NULL UNIQUE,
    city      VARCHAR(60)  NOT NULL,
    address   VARCHAR(200) NOT NULL
);

-- Denah kursi: baris A.. (huruf I dan O dilewati), jumlah kursi per baris, dan lorong setelah kursi ke-N (0 = tanpa lorong)
CREATE TABLE studios (
    studio_id     SERIAL PRIMARY KEY,
    cinema_id     INTEGER     NOT NULL REFERENCES cinemas(cinema_id) ON DELETE CASCADE,
    name          VARCHAR(60) NOT NULL,
    row_count     INTEGER     NOT NULL CHECK (row_count BETWEEN 1 AND 20),
    seats_per_row INTEGER     NOT NULL CHECK (seats_per_row BETWEEN 1 AND 30),
    aisle_after   INTEGER     NOT NULL DEFAULT 0 CHECK (aisle_after >= 0),
    UNIQUE (cinema_id, name)
);

-- is_active = FALSE berarti kursi rusak / tidak dijual
CREATE TABLE studio_seats (
    studio_id INTEGER    NOT NULL REFERENCES studios(studio_id) ON DELETE CASCADE,
    seat_code VARCHAR(5) NOT NULL,
    is_active BOOLEAN    NOT NULL DEFAULT TRUE,
    PRIMARY KEY (studio_id, seat_code)
);

CREATE TABLE showtimes (
    showtime_id  SERIAL PRIMARY KEY,
    movie_id     INTEGER     NOT NULL REFERENCES movies(movie_id) ON DELETE CASCADE,
    studio_id    INTEGER     REFERENCES studios(studio_id) ON DELETE RESTRICT,
    show_date    DATE        NOT NULL,
    show_time    VARCHAR(5)  NOT NULL CHECK (show_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
    ticket_price INTEGER     NOT NULL CHECK (ticket_price > 0),
    UNIQUE (movie_id, show_date, show_time),
    UNIQUE (studio_id, show_date, show_time)
);

CREATE TABLE transactions (
    transaction_id SERIAL PRIMARY KEY,
    booking_code   VARCHAR(30) NOT NULL UNIQUE,
    user_id        INTEGER     NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    showtime_id    INTEGER     NOT NULL REFERENCES showtimes(showtime_id) ON DELETE RESTRICT,
    ticket_qty     INTEGER     NOT NULL CHECK (ticket_qty > 0),
    ticket_price   INTEGER     NOT NULL CHECK (ticket_price > 0),
    service_fee    INTEGER     NOT NULL DEFAULT 4200,
    total_amount   INTEGER     NOT NULL CHECK (total_amount > 0),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('Dana', 'Gopay', 'Ovo', 'Bank')),
    status         VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'selesai', 'batal')),
    created_at     TIMESTAMP   NOT NULL,
    paid_at        TIMESTAMP   NULL,
    validated_at   TIMESTAMP   NULL
);

CREATE TABLE transaction_seats (
    seat_booking_id SERIAL PRIMARY KEY,
    transaction_id  INTEGER     NOT NULL REFERENCES transactions(transaction_id) ON DELETE CASCADE,
    showtime_id     INTEGER     NOT NULL REFERENCES showtimes(showtime_id) ON DELETE CASCADE,
    seat_code       VARCHAR(5)  NOT NULL
);

CREATE TABLE sessions (
    token      VARCHAR(40) PRIMARY KEY,
    user_id    INTEGER     NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE contact_messages (
    message_id SERIAL PRIMARY KEY,
    full_name  VARCHAR(60)  NOT NULL,
    email      VARCHAR(120) NOT NULL,
    message    TEXT         NOT NULL,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_user    ON transactions(user_id, created_at);
CREATE INDEX idx_transactions_status  ON transactions(status);
CREATE INDEX idx_seats_showtime       ON transaction_seats(showtime_id);

-- 3. DATA MASTER (Users, Movies, Showtimes)
-- Password dummy tiap user = bagian email sebelum @ (langsung diisi di INSERT)
INSERT INTO users (user_id, full_name, email, password, role, membership_tier, created_at) VALUES
(1, 'Admin Tiketan', 'admin@tiketan.id', 'admin', 'admin', 'Gold', '2026-09-01 08:00:00'),
(2, 'CHW2S', 'chw2s@gmail.com', 'chw2s', 'customer', 'Gold', '2026-09-10 10:15:00'),
(3, 'Andi Pratama', 'andi.pratama@gmail.com', 'andi.pratama', 'customer', 'Gold', '2026-09-12 14:20:00'),
(4, 'Budi Santoso', 'budi.santoso@gmail.com', 'budi.santoso', 'customer', 'Silver', '2026-09-18 09:05:00'),
(5, 'Citra Lestari', 'citra.lestari@gmail.com', 'citra.lestari', 'customer', 'Gold', '2026-09-25 16:40:00'),
(6, 'Dewi Anggraini', 'dewi.anggraini@gmail.com', 'dewi.anggraini', 'customer', 'Silver', '2026-10-01 11:10:00'),
(7, 'Eko Wijaya', 'eko.wijaya@gmail.com', 'eko.wijaya', 'customer', 'Regular', '2026-10-04 19:30:00'),
(8, 'Fitri Handayani', 'fitri.handayani@gmail.com', 'fitri.handayani', 'customer', 'Silver', '2026-10-09 13:45:00'),
(9, 'Gilang Ramadhan', 'gilang.ramadhan@gmail.com', 'gilang.ramadhan', 'customer', 'Regular', '2026-10-15 17:00:00'),
(10, 'Hana Permata', 'hana.permata@gmail.com', 'hana.permata', 'customer', 'Gold', '2026-10-22 12:25:00'),
(11, 'Indra Kusuma', 'indra.kusuma@gmail.com', 'indra.kusuma', 'customer', 'Regular', '2026-11-02 15:10:00'),
(12, 'Jihan Aulia', 'jihan.aulia@gmail.com', 'jihan.aulia', 'customer', 'Silver', '2026-11-11 20:05:00'),
(13, 'Kevin Halim', 'kevin.halim@gmail.com', 'kevin.halim', 'customer', 'Regular', '2026-11-20 18:50:00');

INSERT INTO movies (movie_id, movie_slug, title, release_year, duration_minutes, genre_category, genre_detail, rating, producer, director, author, cast_list, synopsis, poster_path, status, trailer_url) VALUES
(1, 'love911', 'Love 911', 2026, 120, 'Comedy', 'Comedy, Romance', 4.9, 'Baek Sun-hee, Son Seung-jin', 'Jeong Gi-hun', 'Jeong Gi-hun, Park Sang-min', 'Go Soo, Han Hyo-Joo', 'A firefighter who lost his wife in a tragic accident and a doctor facing a lawsuit heal each other''s emotional wounds.', 'assets/Love 911.png', 'now_showing', 'CbPLzdH7XcM'),
(2, 'jujutsukaisen0', 'Jujutsu Kaisen 0', 2026, 105, 'Action', 'Action, Dark Fantasy', 4.4, 'Hiroaki Matsutani, Makoto Kimura, Toshihiro Maeda', 'Sunghoo Park', 'Gege Akutami (manga), Hiroshi Seko (screenplay)', 'Megumi Ogata, Kana Hanazawa, Yuichi Nakamura', 'Yuta Okkotsu is a nervous high school student haunted by his childhood friend Rika who became a powerful Curse.', 'assets/Jujutsu kaisen 0.png', 'now_showing', 'UPRqnFnnrr8'),
(3, 'devilwearsprada', 'The Devil Wears Prada', 2026, 109, 'Drama', 'Comedy, Drama', 4.6, 'Wendy Finerman', 'David Frankel', 'Aline Brosh McKenna', 'Meryl Streep, Anne Hathaway, Emily Blunt, Stanley Tucci', 'Almost twenty years after the original film, Miranda Priestly returns to face Emily Charlton over influence and revenue.', 'assets/Devil wears prada.png', 'now_showing', 'PMd1at7OwiE'),
(4, 'avengers', 'Avengers : End Game', 2026, 181, 'Sci-Fi', 'Sci-Fi, Superhero', 4.9, 'Kevin Feige', 'Anthony Russo, Joe Russo', 'Christopher Markus, Stephen McFeely', 'Robert Downey Jr., Chris Evans, Mark Ruffalo, Chris Hemsworth, Scarlett Johansson', 'After the devastation caused by Thanos, the surviving Avengers assemble with a time-travel plan to restore the universe.', 'assets/Avangers.png', 'now_showing', 'TcMBFSGVi1c'),
(5, 'kuasagelap', 'Kuasa Gelap', 2026, 120, 'Horror', 'Horror, Mystery', 4.7, 'Robert Ronny, Arvin Sutedja, Pandu Birantoro', 'Bobby Prasetyo', 'Robert Ronny, Andri Cahyadi', 'Lukman Sardi, Jerome Kurnia, Astrid Tiar, Lea Ciarachel, Freya JKT48', 'After a summoning ritual goes wrong, two priests face a terrifying possession far more serious than it first appears.', 'assets/kuasa gelap 1.png', 'upcoming', 'sMkUS1wqr8Q'),
(6, 'sore', 'Sore : Istri Dari Masa Depan', 2026, 119, 'Drama', 'Drama, Sci-Fi', 4.4, 'Suryana Paramita', 'Yandy Laurens', 'Yandy Laurens', 'Dion Wiyoko, Sheila Dara Aisha, Goran Bogdan', 'Jonathan meets Sore, a mysterious woman claiming to be his wife from the future with a mission to save his health.', 'assets/Sore.png', 'upcoming', 'HiVzpboRpR0'),
(7, 'mencuriradensaleh', 'Mencuri Raden Saleh', 2026, 154, 'Action', 'Action, Crime, Heist', 4.6, 'Cristian Imanuell', 'Angga Dwimas Sasongko', 'Angga Dwimas Sasongko, Husein M. Atmodjo', 'Iqbaal Ramadhan, Angga Yunanda, Rachel Amanda, Umay Shahab, Aghniny Haque, Ari Irham', 'A group of young friends assemble a team to steal a famous painting by Raden Saleh from the State Palace.', 'assets/mencuri raden saleh.png', 'upcoming', 'DN3sRz_veBU'),
(8, 'agaklaen', 'Agak Laen : Menyala Pantiku', 2026, 179, 'Comedy', 'Comedy, Mystery', 4.9, 'Dipa Andika, Ernest Prakasa', 'Muhadkly Acho', 'Muhadkly Acho', 'Boris Bokir, Indra Jegel, Oki Rengga, Bene Dion', 'Four detectives go undercover in a nursing home to find the fugitive wanted for the murder of the mayor''s child.', 'assets/agak laen.png', 'upcoming', 'QxgqR7yXxdA');

INSERT INTO showtimes (showtime_id, movie_id, show_date, show_time, ticket_price) VALUES
(1, 1, '2026-10-05', '13:00', 50000),
(2, 4, '2026-10-08', '19:00', 50000),
(3, 2, '2026-10-12', '16:00', 50000),
(4, 2, '2026-10-15', '19:00', 50000),
(5, 3, '2026-10-18', '13:00', 50000),
(6, 1, '2026-10-22', '19:00', 50000),
(7, 3, '2026-10-25', '16:00', 50000),
(8, 4, '2026-10-29', '19:00', 50000),
(9, 4, '2026-11-03', '19:00', 50000),
(10, 2, '2026-11-07', '16:00', 50000),
(11, 1, '2026-11-11', '13:00', 50000),
(12, 3, '2026-11-15', '19:00', 50000),
(13, 1, '2026-11-19', '16:00', 50000),
(14, 4, '2026-11-22', '19:00', 50000),
(15, 3, '2026-11-25', '10:00', 50000),
(16, 2, '2026-11-28', '13:00', 50000),
(17, 4, '2026-12-01', '19:00', 50000),
(18, 1, '2026-12-02', '16:00', 50000),
(19, 2, '2026-12-04', '13:00', 50000),
(20, 4, '2026-12-05', '19:00', 50000),
(21, 1, '2026-12-07', '13:00', 50000),
(22, 3, '2026-12-08', '16:00', 50000),
(23, 3, '2026-12-09', '19:00', 50000),
(24, 2, '2026-12-10', '19:00', 50000);

-- 4. DATA TRANSAKSI (100 transaksi: Okt - 10 Des 2026) & KURSI
INSERT INTO transactions (transaction_id, booking_code, user_id, showtime_id, ticket_qty, ticket_price, service_fee, total_amount, payment_method, status, created_at, paid_at) VALUES
(1, 'TKT-202610-001', 5, 1, 3, 50000, 4200, 154200, 'Bank', 'batal', '2026-10-04 08:02:00', NULL),
(2, 'TKT-202610-002', 2, 1, 2, 50000, 4200, 104200, 'Dana', 'batal', '2026-10-05 07:27:00', NULL),
(3, 'TKT-202610-003', 4, 1, 3, 50000, 4200, 154200, 'Ovo', 'selesai', '2026-10-05 10:33:00', '2026-10-05 10:46:00'),
(4, 'TKT-202610-004', 3, 1, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-10-05 10:34:00', '2026-10-05 10:42:00'),
(5, 'TKT-202610-005', 8, 2, 3, 50000, 4200, 154200, 'Ovo', 'batal', '2026-10-07 21:05:00', NULL),
(6, 'TKT-202610-006', 9, 2, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-10-07 21:41:00', '2026-10-07 21:46:00'),
(7, 'TKT-202610-007', 7, 2, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-10-08 15:45:00', '2026-10-08 15:53:00'),
(8, 'TKT-202610-008', 6, 2, 4, 50000, 4200, 204200, 'Dana', 'selesai', '2026-10-08 16:31:00', '2026-10-08 16:37:00'),
(9, 'TKT-202610-009', 12, 3, 1, 50000, 4200, 54200, 'Ovo', 'pending', '2026-10-11 15:23:00', NULL),
(10, 'TKT-202610-010', 11, 3, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-10-12 10:21:00', '2026-10-12 10:24:00'),
(11, 'TKT-202610-011', 13, 3, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-10-12 11:59:00', '2026-10-12 12:06:00'),
(12, 'TKT-202610-012', 10, 3, 4, 50000, 4200, 204200, 'Dana', 'selesai', '2026-10-12 14:58:00', '2026-10-12 15:03:00'),
(13, 'TKT-202610-013', 2, 4, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-10-14 09:17:00', '2026-10-14 09:19:00'),
(14, 'TKT-202610-014', 3, 4, 5, 50000, 4200, 254200, 'Gopay', 'batal', '2026-10-14 19:50:00', NULL),
(15, 'TKT-202610-015', 6, 4, 2, 50000, 4200, 104200, 'Dana', 'pending', '2026-10-14 20:37:00', NULL),
(16, 'TKT-202610-016', 5, 4, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-10-15 14:28:00', '2026-10-15 14:38:00'),
(17, 'TKT-202610-017', 4, 4, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-10-15 16:52:00', '2026-10-15 17:03:00'),
(18, 'TKT-202610-018', 10, 5, 2, 50000, 4200, 104200, 'Dana', 'pending', '2026-10-17 14:08:00', NULL),
(19, 'TKT-202610-019', 9, 5, 4, 50000, 4200, 204200, 'Bank', 'selesai', '2026-10-17 17:07:00', '2026-10-17 17:17:00'),
(20, 'TKT-202610-020', 7, 5, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-10-17 17:35:00', '2026-10-17 17:43:00'),
(21, 'TKT-202610-021', 8, 5, 3, 50000, 4200, 154200, 'Ovo', 'selesai', '2026-10-18 10:00:00', '2026-10-18 10:08:00'),
(22, 'TKT-202610-022', 11, 6, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-10-20 15:43:00', '2026-10-20 15:52:00'),
(23, 'TKT-202610-023', 13, 6, 3, 50000, 4200, 154200, 'Bank', 'selesai', '2026-10-22 15:39:00', '2026-10-22 15:49:00'),
(24, 'TKT-202610-024', 2, 6, 3, 50000, 4200, 154200, 'Dana', 'selesai', '2026-10-22 16:52:00', '2026-10-22 17:00:00'),
(25, 'TKT-202610-025', 12, 6, 4, 50000, 4200, 204200, 'Ovo', 'pending', '2026-10-22 17:26:00', NULL),
(26, 'TKT-202610-026', 3, 7, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-10-23 18:39:00', '2026-10-23 18:45:00'),
(27, 'TKT-202610-027', 5, 7, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-10-24 18:38:00', '2026-10-24 18:53:00'),
(28, 'TKT-202610-028', 4, 7, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-10-24 20:30:00', '2026-10-24 20:39:00'),
(29, 'TKT-202610-029', 6, 7, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-10-25 10:33:00', '2026-10-25 10:45:00'),
(30, 'TKT-202610-030', 7, 8, 4, 50000, 4200, 204200, 'Gopay', 'selesai', '2026-10-27 08:02:00', '2026-10-27 08:11:00'),
(31, 'TKT-202610-031', 10, 8, 3, 50000, 4200, 154200, 'Dana', 'pending', '2026-10-27 13:58:00', NULL),
(32, 'TKT-202610-032', 8, 8, 1, 50000, 4200, 54200, 'Ovo', 'selesai', '2026-10-28 14:10:00', '2026-10-28 14:22:00'),
(33, 'TKT-202610-033', 9, 8, 5, 50000, 4200, 254200, 'Bank', 'pending', '2026-10-28 16:54:00', NULL),
(34, 'TKT-202610-034', 11, 8, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-10-29 14:52:00', '2026-10-29 15:00:00'),
(35, 'TKT-202611-035', 2, 9, 4, 50000, 4200, 204200, 'Dana', 'selesai', '2026-11-01 16:01:00', '2026-11-01 16:12:00'),
(36, 'TKT-202611-036', 13, 9, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-11-02 11:12:00', '2026-11-02 11:17:00'),
(37, 'TKT-202611-037', 12, 9, 4, 50000, 4200, 204200, 'Ovo', 'selesai', '2026-11-03 15:58:00', '2026-11-03 16:13:00'),
(38, 'TKT-202611-038', 3, 9, 3, 50000, 4200, 154200, 'Gopay', 'pending', '2026-11-03 17:37:00', NULL),
(39, 'TKT-202611-039', 5, 10, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-11-05 19:15:00', '2026-11-05 19:22:00'),
(40, 'TKT-202611-040', 7, 10, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-11-06 08:18:00', '2026-11-06 08:20:00'),
(41, 'TKT-202611-041', 6, 10, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-11-06 09:44:00', '2026-11-06 09:53:00'),
(42, 'TKT-202611-042', 4, 10, 3, 50000, 4200, 154200, 'Ovo', 'pending', '2026-11-06 21:11:00', NULL),
(43, 'TKT-202611-043', 11, 11, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-11-09 18:01:00', '2026-11-09 18:11:00'),
(44, 'TKT-202611-044', 10, 11, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-11-10 09:59:00', '2026-11-10 10:01:00'),
(45, 'TKT-202611-045', 8, 11, 3, 50000, 4200, 154200, 'Ovo', 'batal', '2026-11-10 21:56:00', NULL),
(46, 'TKT-202611-046', 9, 11, 5, 50000, 4200, 254200, 'Bank', 'selesai', '2026-11-11 11:34:00', '2026-11-11 11:45:00'),
(47, 'TKT-202611-047', 13, 12, 3, 50000, 4200, 154200, 'Bank', 'selesai', '2026-11-14 10:56:00', '2026-11-14 11:06:00'),
(48, 'TKT-202611-048', 3, 12, 2, 50000, 4200, 104200, 'Gopay', 'pending', '2026-11-14 11:59:00', NULL),
(49, 'TKT-202611-049', 2, 12, 3, 50000, 4200, 154200, 'Dana', 'selesai', '2026-11-14 21:58:00', '2026-11-14 22:13:00'),
(50, 'TKT-202611-050', 12, 12, 2, 50000, 4200, 104200, 'Ovo', 'batal', '2026-11-15 14:26:00', NULL),
(51, 'TKT-202611-051', 4, 13, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-11-18 08:34:00', '2026-11-18 08:47:00'),
(52, 'TKT-202611-052', 6, 13, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-11-18 11:46:00', '2026-11-18 11:58:00'),
(53, 'TKT-202611-053', 5, 13, 2, 50000, 4200, 104200, 'Bank', 'batal', '2026-11-18 12:21:00', NULL),
(54, 'TKT-202611-054', 7, 13, 3, 50000, 4200, 154200, 'Gopay', 'pending', '2026-11-18 16:58:00', NULL),
(55, 'TKT-202611-055', 11, 14, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-11-20 10:59:00', '2026-11-20 11:03:00'),
(56, 'TKT-202611-056', 8, 14, 4, 50000, 4200, 204200, 'Ovo', 'selesai', '2026-11-22 15:23:00', '2026-11-22 15:25:00'),
(57, 'TKT-202611-057', 9, 14, 3, 50000, 4200, 154200, 'Bank', 'selesai', '2026-11-22 15:28:00', '2026-11-22 15:37:00'),
(58, 'TKT-202611-058', 10, 14, 4, 50000, 4200, 204200, 'Dana', 'selesai', '2026-11-22 15:32:00', '2026-11-22 15:47:00'),
(59, 'TKT-202611-059', 2, 15, 3, 50000, 4200, 154200, 'Dana', 'pending', '2026-11-23 11:22:00', NULL),
(60, 'TKT-202611-060', 3, 15, 4, 50000, 4200, 204200, 'Gopay', 'selesai', '2026-11-24 09:22:00', '2026-11-24 09:27:00'),
(61, 'TKT-202611-061', 12, 15, 1, 50000, 4200, 54200, 'Ovo', 'selesai', '2026-11-25 05:37:00', '2026-11-25 05:47:00'),
(62, 'TKT-202611-062', 13, 15, 4, 50000, 4200, 204200, 'Bank', 'selesai', '2026-11-25 07:21:00', '2026-11-25 07:24:00'),
(63, 'TKT-202611-063', 4, 16, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-11-27 11:28:00', '2026-11-27 11:30:00'),
(64, 'TKT-202611-064', 5, 16, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-11-27 16:57:00', '2026-11-27 17:11:00'),
(65, 'TKT-202611-065', 7, 16, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-11-28 09:36:00', '2026-11-28 09:51:00'),
(66, 'TKT-202611-066', 8, 16, 4, 50000, 4200, 204200, 'Ovo', 'selesai', '2026-11-28 10:35:00', '2026-11-28 10:41:00'),
(67, 'TKT-202611-067', 6, 16, 4, 50000, 4200, 204200, 'Dana', 'selesai', '2026-11-28 10:40:00', '2026-11-28 10:43:00'),
(68, 'TKT-202612-068', 11, 17, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-12-01 09:57:00', '2026-12-01 10:01:00'),
(69, 'TKT-202612-069', 10, 17, 3, 50000, 4200, 154200, 'Dana', 'selesai', '2026-12-01 11:05:00', '2026-12-01 11:14:00'),
(70, 'TKT-202612-070', 9, 17, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-12-01 11:06:00', '2026-12-01 11:16:00'),
(71, 'TKT-202612-071', 12, 17, 3, 50000, 4200, 154200, 'Ovo', 'selesai', '2026-12-01 11:49:00', '2026-12-01 11:54:00'),
(72, 'TKT-202612-072', 13, 18, 1, 50000, 4200, 54200, 'Bank', 'selesai', '2026-12-01 15:10:00', '2026-12-01 15:17:00'),
(73, 'TKT-202612-073', 2, 18, 3, 50000, 4200, 154200, 'Dana', 'selesai', '2026-12-02 08:21:00', '2026-12-02 08:36:00'),
(74, 'TKT-202612-074', 3, 18, 1, 50000, 4200, 54200, 'Gopay', 'selesai', '2026-12-02 11:28:00', '2026-12-02 11:33:00'),
(75, 'TKT-202612-075', 4, 18, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-12-02 11:30:00', '2026-12-02 11:36:00'),
(76, 'TKT-202612-076', 6, 19, 2, 50000, 4200, 104200, 'Dana', 'batal', '2026-12-02 15:40:00', NULL),
(77, 'TKT-202612-077', 7, 19, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-12-03 09:00:00', '2026-12-03 09:12:00'),
(78, 'TKT-202612-078', 8, 19, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-12-03 09:24:00', '2026-12-03 09:29:00'),
(79, 'TKT-202612-079', 5, 19, 5, 50000, 4200, 254200, 'Bank', 'selesai', '2026-12-03 18:00:00', '2026-12-03 18:04:00'),
(80, 'TKT-202612-080', 11, 20, 2, 50000, 4200, 104200, 'Gopay', 'selesai', '2026-12-04 18:32:00', '2026-12-04 18:35:00'),
(81, 'TKT-202612-081', 13, 21, 2, 50000, 4200, 104200, 'Bank', 'pending', '2026-12-05 08:17:00', NULL),
(82, 'TKT-202612-082', 12, 20, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-12-05 17:16:00', '2026-12-05 17:27:00'),
(83, 'TKT-202612-083', 9, 20, 3, 50000, 4200, 154200, 'Bank', 'selesai', '2026-12-05 17:36:00', '2026-12-05 17:50:00'),
(84, 'TKT-202612-084', 10, 20, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-12-05 17:49:00', '2026-12-05 18:03:00'),
(85, 'TKT-202612-085', 5, 22, 3, 50000, 4200, 154200, 'Bank', 'selesai', '2026-12-06 16:31:00', '2026-12-06 16:42:00'),
(86, 'TKT-202612-086', 4, 21, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-12-06 19:33:00', '2026-12-06 19:47:00'),
(87, 'TKT-202612-087', 2, 21, 3, 50000, 4200, 154200, 'Dana', 'selesai', '2026-12-07 09:25:00', '2026-12-07 09:38:00'),
(88, 'TKT-202612-088', 3, 21, 3, 50000, 4200, 154200, 'Gopay', 'pending', '2026-12-07 10:21:00', NULL),
(89, 'TKT-202612-089', 6, 22, 4, 50000, 4200, 204200, 'Dana', 'selesai', '2026-12-07 12:15:00', '2026-12-07 12:26:00'),
(90, 'TKT-202612-090', 8, 22, 5, 50000, 4200, 254200, 'Ovo', 'selesai', '2026-12-07 17:06:00', '2026-12-07 17:20:00'),
(91, 'TKT-202612-091', 7, 22, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-12-07 18:58:00', '2026-12-07 19:05:00'),
(92, 'TKT-202612-092', 11, 23, 2, 50000, 4200, 104200, 'Gopay', 'pending', '2026-12-08 08:30:00', NULL),
(93, 'TKT-202612-093', 9, 23, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-12-08 09:50:00', '2026-12-08 09:53:00'),
(94, 'TKT-202612-094', 3, 24, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-12-08 14:08:00', '2026-12-08 14:22:00'),
(95, 'TKT-202612-095', 12, 23, 2, 50000, 4200, 104200, 'Ovo', 'batal', '2026-12-09 13:47:00', NULL),
(96, 'TKT-202612-096', 10, 23, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-12-09 17:39:00', '2026-12-09 17:46:00'),
(97, 'TKT-202612-097', 5, 24, 4, 50000, 4200, 204200, 'Bank', 'selesai', '2026-12-09 21:57:00', '2026-12-09 22:05:00'),
(98, 'TKT-202612-098', 4, 24, 5, 50000, 4200, 254200, 'Ovo', 'batal', '2026-12-10 13:21:00', NULL),
(99, 'TKT-202612-099', 13, 24, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-12-10 13:28:00', '2026-12-10 13:33:00'),
(100, 'TKT-202612-100', 2, 24, 3, 50000, 4200, 154200, 'Dana', 'pending', '2026-12-10 14:00:00', NULL);

INSERT INTO transaction_seats (seat_booking_id, transaction_id, showtime_id, seat_code) VALUES
(1, 1, 1, 'B8')       , (2, 1, 1, 'B9'),
(3, 1, 1, 'B10')      , (4, 2, 1, 'B1'),
(5, 2, 1, 'B2')       , (6, 3, 1, 'B5'),
(7, 3, 1, 'B6')       , (8, 3, 1, 'B7'),
(9, 4, 1, 'B3')       , (10, 4, 1, 'B4'),
(11, 5, 2, 'B7')      , (12, 5, 2, 'B8'),
(13, 5, 2, 'B9')      , (14, 6, 2, 'B10'),
(15, 6, 2, 'B11')     , (16, 7, 2, 'B5'),
(17, 7, 2, 'B6')      , (18, 8, 2, 'B1'),
(19, 8, 2, 'B2')      , (20, 8, 2, 'B3'),
(21, 8, 2, 'B4')      , (22, 9, 3, 'B7'),
(23, 10, 3, 'B5')     , (24, 10, 3, 'B6'),
(25, 11, 3, 'B8')     , (26, 11, 3, 'B9'),
(27, 12, 3, 'B1')     , (28, 12, 3, 'B2'),
(29, 12, 3, 'B3')     , (30, 12, 3, 'B4'),
(31, 13, 4, 'B1')     , (32, 13, 4, 'B2'),
(33, 14, 4, 'B3')     , (34, 14, 4, 'B4'),
(35, 14, 4, 'B5')     , (36, 14, 4, 'B6'),
(37, 14, 4, 'B7')     , (38, 15, 4, 'B12'),
(39, 15, 4, 'B13')    , (40, 16, 4, 'B10'),
(41, 16, 4, 'B11')    , (42, 17, 4, 'B8'),
(43, 17, 4, 'B9')     , (44, 18, 5, 'B11'),
(45, 18, 5, 'B12')    , (46, 19, 5, 'B7'),
(47, 19, 5, 'B8')     , (48, 19, 5, 'B9'),
(49, 19, 5, 'B10')    , (50, 20, 5, 'B1'),
(51, 20, 5, 'B2')     , (52, 20, 5, 'B3'),
(53, 21, 5, 'B4')     , (54, 21, 5, 'B5'),
(55, 21, 5, 'B6')     , (56, 22, 6, 'B1'),
(57, 22, 6, 'B2')     , (58, 22, 6, 'B3'),
(59, 23, 6, 'B8')     , (60, 23, 6, 'B9'),
(61, 23, 6, 'B10')    , (62, 24, 6, 'B11'),
(63, 24, 6, 'B12')    , (64, 24, 6, 'B13'),
(65, 25, 6, 'B4')     , (66, 25, 6, 'B5'),
(67, 25, 6, 'B6')     , (68, 25, 6, 'B7'),
(69, 26, 7, 'B1')     , (70, 26, 7, 'B2'),
(71, 27, 7, 'B5')     , (72, 27, 7, 'B6'),
(73, 28, 7, 'B3')     , (74, 28, 7, 'B4'),
(75, 29, 7, 'B7')     , (76, 29, 7, 'B8'),
(77, 30, 8, 'B1')     , (78, 30, 8, 'B2'),
(79, 30, 8, 'B3')     , (80, 30, 8, 'B4'),
(81, 31, 8, 'B11')    , (82, 31, 8, 'B12'),
(83, 31, 8, 'B13')    , (84, 32, 8, 'B5'),
(85, 33, 8, 'B6')     , (86, 33, 8, 'B7'),
(87, 33, 8, 'B8')     , (88, 33, 8, 'B9'),
(89, 33, 8, 'B10')    , (90, 34, 8, 'B14'),
(91, 34, 8, 'B15')    , (92, 34, 8, 'B16'),
(93, 35, 9, 'B7')     , (94, 35, 9, 'B8'),
(95, 35, 9, 'B9')     , (96, 35, 9, 'B10'),
(97, 36, 9, 'B5')     , (98, 36, 9, 'B6'),
(99, 37, 9, 'B1')     , (100, 37, 9, 'B2'),
(101, 37, 9, 'B3')    , (102, 37, 9, 'B4'),
(103, 38, 9, 'B11')   , (104, 38, 9, 'B12'),
(105, 38, 9, 'B13')   , (106, 39, 10, 'B4'),
(107, 39, 10, 'B5')   , (108, 40, 10, 'B8'),
(109, 40, 10, 'B9')   , (110, 41, 10, 'B6'),
(111, 41, 10, 'B7')   , (112, 42, 10, 'B1'),
(113, 42, 10, 'B2')   , (114, 42, 10, 'B3'),
(115, 43, 11, 'B11')  , (116, 43, 11, 'B12'),
(117, 44, 11, 'B9')   , (118, 44, 11, 'B10'),
(119, 45, 11, 'B1')   , (120, 45, 11, 'B2'),
(121, 45, 11, 'B3')   , (122, 46, 11, 'B4'),
(123, 46, 11, 'B5')   , (124, 46, 11, 'B6'),
(125, 46, 11, 'B7')   , (126, 46, 11, 'B8'),
(127, 47, 12, 'B3')   , (128, 47, 12, 'B4'),
(129, 47, 12, 'B5')   , (130, 48, 12, 'B9'),
(131, 48, 12, 'B10')  , (132, 49, 12, 'B6'),
(133, 49, 12, 'B7')   , (134, 49, 12, 'B8'),
(135, 50, 12, 'B1')   , (136, 50, 12, 'B2'),
(137, 51, 13, 'B1')   , (138, 51, 13, 'B2'),
(139, 52, 13, 'B5')   , (140, 52, 13, 'B6'),
(141, 53, 13, 'B3')   , (142, 53, 13, 'B4'),
(143, 54, 13, 'B7')   , (144, 54, 13, 'B8'),
(145, 54, 13, 'B9')   , (146, 55, 14, 'B12'),
(147, 55, 14, 'B13')  , (148, 55, 14, 'B14'),
(149, 56, 14, 'B1')   , (150, 56, 14, 'B2'),
(151, 56, 14, 'B3')   , (152, 56, 14, 'B4'),
(153, 57, 14, 'B5')   , (154, 57, 14, 'B6'),
(155, 57, 14, 'B7')   , (156, 58, 14, 'B8'),
(157, 58, 14, 'B9')   , (158, 58, 14, 'B10'),
(159, 58, 14, 'B11')  , (160, 59, 15, 'B6'),
(161, 59, 15, 'B7')   , (162, 59, 15, 'B8'),
(163, 60, 15, 'B9')   , (164, 60, 15, 'B10'),
(165, 60, 15, 'B11')  , (166, 60, 15, 'B12'),
(167, 61, 15, 'B1')   , (168, 62, 15, 'B2'),
(169, 62, 15, 'B3')   , (170, 62, 15, 'B4'),
(171, 62, 15, 'B5')   , (172, 63, 16, 'B1'),
(173, 63, 16, 'B2')   , (174, 64, 16, 'B3'),
(175, 64, 16, 'B4')   , (176, 65, 16, 'B9'),
(177, 65, 16, 'B10')  , (178, 65, 16, 'B11'),
(179, 66, 16, 'B12')  , (180, 66, 16, 'B13'),
(181, 66, 16, 'B14')  , (182, 66, 16, 'B15'),
(183, 67, 16, 'B5')   , (184, 67, 16, 'B6'),
(185, 67, 16, 'B7')   , (186, 67, 16, 'B8'),
(187, 68, 17, 'B6')   , (188, 68, 17, 'B7'),
(189, 69, 17, 'B3')   , (190, 69, 17, 'B4'),
(191, 69, 17, 'B5')   , (192, 70, 17, 'B1'),
(193, 70, 17, 'B2')   , (194, 71, 17, 'B8'),
(195, 71, 17, 'B9')   , (196, 71, 17, 'B10'),
(197, 72, 18, 'B1')   , (198, 73, 18, 'B2'),
(199, 73, 18, 'B3')   , (200, 73, 18, 'B4'),
(201, 74, 18, 'B5')   , (202, 75, 18, 'B6'),
(203, 75, 18, 'B7')   , (204, 76, 19, 'B6'),
(205, 76, 19, 'B7')   , (206, 77, 19, 'B8'),
(207, 77, 19, 'B9')   , (208, 77, 19, 'B10'),
(209, 78, 19, 'B11')  , (210, 78, 19, 'B12'),
(211, 79, 19, 'B1')   , (212, 79, 19, 'B2'),
(213, 79, 19, 'B3')   , (214, 79, 19, 'B4'),
(215, 79, 19, 'B5')   , (216, 80, 20, 'B6'),
(217, 80, 20, 'B7')   , (218, 81, 21, 'B1'),
(219, 81, 21, 'B2')   , (220, 82, 20, 'B8'),
(221, 82, 20, 'B9')   , (222, 83, 20, 'B1'),
(223, 83, 20, 'B2')   , (224, 83, 20, 'B3'),
(225, 84, 20, 'B4')   , (226, 84, 20, 'B5'),
(227, 85, 22, 'B1')   , (228, 85, 22, 'B2'),
(229, 85, 22, 'B3')   , (230, 86, 21, 'B9'),
(231, 86, 21, 'B10')  , (232, 87, 21, 'B3'),
(233, 87, 21, 'B4')   , (234, 87, 21, 'B5'),
(235, 88, 21, 'B6')   , (236, 88, 21, 'B7'),
(237, 88, 21, 'B8')   , (238, 89, 22, 'B4'),
(239, 89, 22, 'B5')   , (240, 89, 22, 'B6'),
(241, 89, 22, 'B7')   , (242, 90, 22, 'B11'),
(243, 90, 22, 'B12')  , (244, 90, 22, 'B13'),
(245, 90, 22, 'B14')  , (246, 90, 22, 'B15'),
(247, 91, 22, 'B8')   , (248, 91, 22, 'B9'),
(249, 91, 22, 'B10')  , (250, 92, 23, 'B5'),
(251, 92, 23, 'B6')   , (252, 93, 23, 'B1'),
(253, 93, 23, 'B2')   , (254, 94, 24, 'B6'),
(255, 94, 24, 'B7')   , (256, 94, 24, 'B8'),
(257, 95, 23, 'B7')   , (258, 95, 23, 'B8'),
(259, 96, 23, 'B3')   , (260, 96, 23, 'B4'),
(261, 97, 24, 'B14')  , (262, 97, 24, 'B15'),
(263, 97, 24, 'B16')  , (264, 97, 24, 'C1'),
(265, 98, 24, 'B9')   , (266, 98, 24, 'B10'),
(267, 98, 24, 'B11')  , (268, 98, 24, 'B12'),
(269, 98, 24, 'B13')  , (270, 99, 24, 'B1'),
(271, 99, 24, 'B2')   , (272, 100, 24, 'B3'),
(273, 100, 24, 'B4')  , (274, 100, 24, 'B5');

-- 3b. DATA BIOSKOP, STUDIO, KURSI, GENRE
INSERT INTO cinemas (cinema_id, name, city, address) VALUES
(1, 'Plaza Medan Fair XXI', 'Medan', 'Jl. Gatot Subroto No. 30, Medan');

INSERT INTO studios (studio_id, cinema_id, name, row_count, seats_per_row, aisle_after) VALUES
(1, 1, 'Studio 1', 11, 16, 8),
(2, 1, 'Studio 2', 11, 16, 8),
(3, 1, 'Studio 3', 11, 16, 8),
(4, 1, 'Studio 4', 11, 16, 8);

INSERT INTO studio_seats (studio_id, seat_code)
SELECT s.studio_id, r.letter || n.num
FROM studios s
CROSS JOIN unnest(ARRAY['A','B','C','D','E','F','G','H','J','K','L']) AS r(letter)
CROSS JOIN generate_series(1, 16) AS n(num);

UPDATE showtimes SET studio_id = ((movie_id - 1) % 4) + 1;
ALTER TABLE showtimes ALTER COLUMN studio_id SET NOT NULL;

INSERT INTO genres (name)
SELECT DISTINCT trim(g.name) FROM movies m
CROSS JOIN LATERAL unnest(string_to_array(m.genre_detail, ',')) AS g(name)
ORDER BY 1;

INSERT INTO movie_genres (movie_id, genre_id)
SELECT DISTINCT m.movie_id, ge.genre_id FROM movies m
CROSS JOIN LATERAL unnest(string_to_array(m.genre_detail, ',')) AS g(name)
JOIN genres ge ON ge.name = trim(g.name);

-- 5. SINKRONISASI SEQUENCE (1 perintah untuk semua sequence)
SELECT
    setval('users_user_id_seq', (SELECT MAX(user_id) FROM users)),
    setval('movies_movie_id_seq', (SELECT MAX(movie_id) FROM movies)),
    setval('showtimes_showtime_id_seq', (SELECT MAX(showtime_id) FROM showtimes)),
    setval('transactions_transaction_id_seq', (SELECT MAX(transaction_id) FROM transactions)),
    setval('transaction_seats_seat_booking_id_seq', (SELECT MAX(seat_booking_id) FROM transaction_seats)),
    setval('cinemas_cinema_id_seq', (SELECT MAX(cinema_id) FROM cinemas)),
    setval('studios_studio_id_seq', (SELECT MAX(studio_id) FROM studios));

-- 6. JADWAL DEFAULT: 7 hari ke depan untuk film yang sedang tayang (bisa diubah admin)
INSERT INTO showtimes (movie_id, studio_id, show_date, show_time, ticket_price)
SELECT m.movie_id, ((m.movie_id - 1) % 4) + 1, CURRENT_DATE + d.num, t.clock, 50000
FROM movies m
CROSS JOIN generate_series(0, 6) AS d(num)
CROSS JOIN (VALUES ('10:00'), ('13:00'), ('16:00'), ('19:00')) AS t(clock)
WHERE m.status = 'now_showing'
ON CONFLICT DO NOTHING;
