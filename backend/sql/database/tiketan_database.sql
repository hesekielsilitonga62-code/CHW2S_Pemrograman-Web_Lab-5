-- ============================================================================
-- TIKETAN - Data Dummy
-- ============================================================================

DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS transaction_seats CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS showtimes CASCADE;
DROP TABLE IF EXISTS studios CASCADE;
DROP TABLE IF EXISTS movies CASCADE;
DROP TABLE IF EXISTS users CASCADE;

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
    poster_path      VARCHAR(200) NOT NULL,
    status           VARCHAR(20)  NOT NULL CHECK (status IN ('now_showing', 'upcoming', 'ended')),
    trailer_url      VARCHAR(255),
    created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE showtimes (
    showtime_id  SERIAL PRIMARY KEY,
    movie_id     INTEGER     NOT NULL REFERENCES movies(movie_id) ON DELETE CASCADE,
    show_date    DATE        NOT NULL,
    show_time    VARCHAR(5)  NOT NULL,
    ticket_price INTEGER     NOT NULL CHECK (ticket_price > 0),
    UNIQUE (movie_id, show_date, show_time)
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
    paid_at        TIMESTAMP   NULL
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

-- Password dummy tiap user = bagian email sebelum @ (chw2s@gmail.com -> chw2s)
INSERT INTO users (user_id, full_name, email, role, membership_tier, created_at) VALUES
(1, 'Admin Tiketan', 'admin@tiketan.id', 'admin', 'Gold', '2026-09-01 08:00:00'),
(2, 'CHW2S', 'chw2s@gmail.com', 'customer', 'Gold', '2026-09-10 10:15:00'),
(3, 'Andi Pratama', 'andi.pratama@gmail.com', 'customer', 'Gold', '2026-09-12 14:20:00'),
(4, 'Budi Santoso', 'budi.santoso@gmail.com', 'customer', 'Silver', '2026-09-18 09:05:00'),
(5, 'Citra Lestari', 'citra.lestari@gmail.com', 'customer', 'Gold', '2026-09-25 16:40:00'),
(6, 'Dewi Anggraini', 'dewi.anggraini@gmail.com', 'customer', 'Silver', '2026-10-01 11:10:00'),
(7, 'Eko Wijaya', 'eko.wijaya@gmail.com', 'customer', 'Regular', '2026-10-04 19:30:00'),
(8, 'Fitri Handayani', 'fitri.handayani@gmail.com', 'customer', 'Silver', '2026-10-09 13:45:00'),
(9, 'Gilang Ramadhan', 'gilang.ramadhan@gmail.com', 'customer', 'Regular', '2026-10-15 17:00:00'),
(10, 'Hana Permata', 'hana.permata@gmail.com', 'customer', 'Gold', '2026-10-22 12:25:00'),
(11, 'Indra Kusuma', 'indra.kusuma@gmail.com', 'customer', 'Regular', '2026-11-02 15:10:00'),
(12, 'Jihan Aulia', 'jihan.aulia@gmail.com', 'customer', 'Silver', '2026-11-11 20:05:00'),
(13, 'Kevin Halim', 'kevin.halim@gmail.com', 'customer', 'Regular', '2026-11-20 18:50:00');

INSERT INTO movies (movie_id, movie_slug, title, release_year, duration_minutes, genre_category, genre_detail, rating, producer, director, author, cast_list, synopsis, poster_path, status) VALUES
(1, 'love911', 'Love 911', 2026, 120, 'Comedy', 'Comedy, Romance', 4.9, 'Baek Sun-hee, Son Seung-jin', 'Jeong Gi-hun', 'Jeong Gi-hun, Park Sang-min', 'Go Soo, Han Hyo-Joo', 'A firefighter who lost his wife in a tragic accident and a doctor facing a lawsuit heal each other''s emotional wounds.', 'assets/Love 911.png', 'now_showing'),
(2, 'jujutsukaisen0', 'Jujutsu Kaisen 0', 2026, 105, 'Action', 'Action, Dark Fantasy', 4.4, 'Hiroaki Matsutani, Makoto Kimura, Toshihiro Maeda', 'Sunghoo Park', 'Gege Akutami (manga), Hiroshi Seko (screenplay)', 'Megumi Ogata, Kana Hanazawa, Yuichi Nakamura', 'Yuta Okkotsu is a nervous high school student haunted by his childhood friend Rika who became a powerful Curse.', 'assets/Jujutsu kaisen 0.png', 'now_showing'),
(3, 'devilwearsprada', 'The Devil Wears Prada', 2026, 109, 'Drama', 'Comedy, Drama', 4.6, 'Wendy Finerman', 'David Frankel', 'Aline Brosh McKenna', 'Meryl Streep, Anne Hathaway, Emily Blunt, Stanley Tucci', 'Almost twenty years after the original film, Miranda Priestly returns to face Emily Charlton over influence and revenue.', 'assets/Devil wears prada.png', 'now_showing'),
(4, 'avengers', 'Avengers : End Game', 2026, 181, 'Sci-Fi', 'Sci-Fi, Superhero', 4.9, 'Kevin Feige', 'Anthony Russo, Joe Russo', 'Christopher Markus, Stephen McFeely', 'Robert Downey Jr., Chris Evans, Mark Ruffalo, Chris Hemsworth, Scarlett Johansson', 'After the devastation caused by Thanos, the surviving Avengers assemble with a time-travel plan to restore the universe.', 'assets/Avangers.png', 'now_showing'),
(5, 'kuasagelap', 'Kuasa Gelap', 2026, 120, 'Horror', 'Horror, Mystery', 4.7, 'Robert Ronny, Arvin Sutedja, Pandu Birantoro', 'Bobby Prasetyo', 'Robert Ronny, Andri Cahyadi', 'Lukman Sardi, Jerome Kurnia, Astrid Tiar, Lea Ciarachel, Freya JKT48', 'After a summoning ritual goes wrong, two priests face a terrifying possession far more serious than it first appears.', 'assets/kuasa gelap 1.png', 'upcoming'),
(6, 'sore', 'Sore : Istri Dari Masa Depan', 2026, 119, 'Drama', 'Drama, Sci-Fi', 4.4, 'Suryana Paramita', 'Yandy Laurens', 'Yandy Laurens', 'Dion Wiyoko, Sheila Dara Aisha, Goran Bogdan', 'Jonathan meets Sore, a mysterious woman claiming to be his wife from the future with a mission to save his health.', 'assets/Sore.png', 'upcoming'),
(7, 'mencuriradensaleh', 'Mencuri Raden Saleh', 2026, 154, 'Action', 'Action, Crime, Heist', 4.6, 'Cristian Imanuell', 'Angga Dwimas Sasongko', 'Angga Dwimas Sasongko, Husein M. Atmodjo', 'Iqbaal Ramadhan, Angga Yunanda, Rachel Amanda, Umay Shahab, Aghniny Haque, Ari Irham', 'A group of young friends assemble a team to steal a famous painting by Raden Saleh from the State Palace.', 'assets/mencuri raden saleh.png', 'upcoming'),
(8, 'agaklaen', 'Agak Laen : Menyala Pantiku', 2026, 179, 'Comedy', 'Comedy, Mystery', 4.9, 'Dipa Andika, Ernest Prakasa', 'Muhadkly Acho', 'Muhadkly Acho', 'Boris Bokir, Indra Jegel, Oki Rengga, Bene Dion', 'Four detectives go undercover in a nursing home to find the fugitive wanted for the murder of the mayor''s child.', 'assets/agak laen.png', 'upcoming');

INSERT INTO showtimes (showtime_id, movie_id, show_date, show_time, ticket_price) VALUES
(1, 1, '2026-10-05', '13:00', 50000),
(2, 4, '2026-10-08', '19:00', 50000),
(4, 2, '2026-10-15', '19:00', 50000),
(5, 3, '2026-10-18', '13:00', 50000),
(9, 4, '2026-11-03', '19:00', 50000),
(11, 1, '2026-11-11', '13:00', 50000),
(15, 3, '2026-11-25', '10:00', 50000),
(16, 2, '2026-11-28', '13:00', 50000),
(17, 4, '2026-12-04', '19:00', 50000),
(21, 1, '2026-12-15', '13:00', 50000),
(24, 2, '2026-12-22', '19:00', 50000);

INSERT INTO transactions (transaction_id, booking_code, user_id, showtime_id, ticket_qty, ticket_price, service_fee, total_amount, payment_method, status, created_at, paid_at) VALUES
(1, 'TKT-202610-001', 2, 1, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-10-04 11:20:00', '2026-10-04 11:23:00'),
(2, 'TKT-202610-002', 3, 1, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-10-04 15:45:00', '2026-10-04 15:48:00'),
(3, 'TKT-202610-003', 4, 2, 4, 50000, 4200, 204200, 'Ovo', 'selesai', '2026-10-07 18:10:00', '2026-10-07 18:13:00'),
(4, 'TKT-202610-004', 5, 2, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-10-08 09:30:00', '2026-10-08 09:33:00'),
(7, 'TKT-202610-007', 8, 4, 2, 50000, 4200, 104200, 'Ovo', 'selesai', '2026-10-14 10:15:00', '2026-10-14 10:18:00'),
(8, 'TKT-202610-008', 9, 4, 1, 50000, 4200, 54200, 'Dana', 'selesai', '2026-10-15 12:40:00', '2026-10-15 12:43:00'),
(9, 'TKT-202610-009', 3, 5, 2, 50000, 4200, 104200, 'Bank', 'selesai', '2026-10-17 17:05:00', '2026-10-17 17:08:00'),
(10, 'TKT-202610-010', 10, 5, 4, 50000, 4200, 204200, 'Gopay', 'selesai', '2026-10-18 09:50:00', '2026-10-18 09:53:00'),
(16, 'TKT-202610-016', 10, 2, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-10-08 13:10:00', '2026-10-08 13:13:00'),
(17, 'TKT-202610-017', 7, 5, 2, 50000, 4200, 104200, 'Ovo', 'batal', '2026-10-18 11:20:00', NULL),
(19, 'TKT-202611-019', 2, 9, 4, 50000, 4200, 204200, 'Gopay', 'selesai', '2026-11-02 14:15:00', '2026-11-02 14:18:00'),
(20, 'TKT-202611-020', 3, 9, 3, 50000, 4200, 154200, 'Dana', 'selesai', '2026-11-03 10:05:00', '2026-11-03 10:08:00'),
(23, 'TKT-202611-023', 4, 11, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-11-10 13:50:00', '2026-11-10 13:53:00'),
(24, 'TKT-202611-024', 6, 11, 1, 50000, 4200, 54200, 'Gopay', 'batal', '2026-11-11 09:10:00', NULL),
(31, 'TKT-202611-031', 13, 15, 2, 50000, 4200, 104200, 'Dana', 'batal', '2026-11-24 19:00:00', NULL),
(32, 'TKT-202611-032', 9, 15, 1, 50000, 4200, 54200, 'Ovo', 'selesai', '2026-11-25 08:30:00', '2026-11-25 08:33:00'),
(33, 'TKT-202611-033', 5, 16, 3, 50000, 4200, 154200, 'Gopay', 'selesai', '2026-11-27 12:45:00', '2026-11-27 12:48:00'),
(34, 'TKT-202611-034', 11, 16, 2, 50000, 4200, 104200, 'Bank', 'pending', '2026-11-28 09:20:00', NULL),
(35, 'TKT-202611-035', 12, 9, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-11-03 15:00:00', '2026-11-03 15:03:00'),
(39, 'TKT-202612-039', 2, 17, 4, 50000, 4200, 204200, 'Gopay', 'selesai', '2026-12-03 18:20:00', '2026-12-03 18:23:00'),
(40, 'TKT-202612-040', 3, 17, 5, 50000, 4200, 254200, 'Bank', 'selesai', '2026-12-04 11:10:00', '2026-12-04 11:13:00'),
(41, 'TKT-202612-041', 5, 17, 3, 50000, 4200, 154200, 'Dana', 'selesai', '2026-12-04 15:30:00', '2026-12-04 15:33:00'),
(51, 'TKT-202612-051', 9, 21, 2, 50000, 4200, 104200, 'Dana', 'selesai', '2026-12-14 20:00:00', '2026-12-14 20:03:00'),
(52, 'TKT-202612-052', 13, 21, 3, 50000, 4200, 154200, 'Ovo', 'pending', '2026-12-15 09:15:00', NULL),
(58, 'TKT-202612-058', 12, 24, 3, 50000, 4200, 154200, 'Gopay', 'pending', '2026-12-20 09:40:00', NULL),
(59, 'TKT-202612-059', 2, 24, 4, 50000, 4200, 204200, 'Bank', 'selesai', '2026-12-20 12:15:00', '2026-12-20 12:18:00'),
(60, 'TKT-202612-060', 8, 24, 2, 50000, 4200, 104200, 'Dana', 'pending', '2026-12-20 17:30:00', NULL);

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
(17, 7, 4, 'B5'),
(18, 7, 4, 'B6'),
(19, 8, 4, 'B7'),
(20, 9, 5, 'B5'),
(21, 9, 5, 'B6'),
(22, 10, 5, 'B7'),
(23, 10, 5, 'B8'),
(24, 10, 5, 'B9'),
(25, 10, 5, 'B10'),
(37, 16, 2, 'B11'),
(38, 16, 2, 'B12'),
(39, 16, 2, 'B13'),
(40, 17, 5, 'B11'),
(41, 17, 5, 'B12'),
(44, 19, 9, 'B5'),
(45, 19, 9, 'B6'),
(46, 19, 9, 'B7'),
(47, 19, 9, 'B8'),
(48, 20, 9, 'B9'),
(49, 20, 9, 'B10'),
(50, 20, 9, 'B11'),
(56, 23, 11, 'B5'),
(57, 23, 11, 'B6'),
(58, 24, 11, 'B7'),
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
(133, 51, 21, 'B5'),
(134, 51, 21, 'B6'),
(135, 52, 21, 'B7'),
(136, 52, 21, 'B8'),
(137, 52, 21, 'B9'),
(150, 58, 24, 'B5'),
(151, 58, 24, 'B6'),
(152, 58, 24, 'B7'),
(153, 59, 24, 'B8'),
(154, 59, 24, 'B9'),
(155, 59, 24, 'B10'),
(156, 59, 24, 'B11'),
(157, 60, 24, 'B12'),
(158, 60, 24, 'B13');

SELECT setval('users_user_id_seq', (SELECT MAX(user_id) FROM users));
SELECT setval('movies_movie_id_seq', (SELECT MAX(movie_id) FROM movies));
SELECT setval('showtimes_showtime_id_seq', (SELECT MAX(showtime_id) FROM showtimes));
SELECT setval('transactions_transaction_id_seq', (SELECT MAX(transaction_id) FROM transactions));
SELECT setval('transaction_seats_seat_booking_id_seq', (SELECT MAX(seat_booking_id) FROM transaction_seats));

UPDATE users SET password = split_part(email, '@', 1);
