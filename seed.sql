-- Başlangıç Verileri

INSERT OR IGNORE INTO admins (username, password_hash, full_name)
VALUES ('nimet', 'nimet47', 'Stüdyo Yöneticisi');

INSERT OR IGNORE INTO working_hours (day_of_week, is_open, open_time, close_time) VALUES
(0, 0, '10:00', '18:00'), -- Pazar kapalı
(1, 1, '09:30', '19:30'),
(2, 1, '09:30', '19:30'),
(3, 1, '09:30', '19:30'),
(4, 1, '09:30', '19:30'),
(5, 1, '09:30', '19:30'),
(6, 1, '10:00', '19:00');

INSERT OR IGNORE INTO services (id, category, name, description, price, duration_minutes, is_popular) VALUES
(1, 'Protez Tırnak', 'Jel Protez Tırnak', 'Doğal görünümlü, dayanıklı jel uzatma ve şekillendirme.', 950, 90, 1),
(2, 'Protez Tırnak', 'Protez Tırnak Bakımı', '3-4 haftalık uzama sonrası yenileme ve güçlendirme.', 650, 60, 0),
(3, 'Kalıcı Oje', 'Kalıcı Oje Uygulaması', 'Kuru manikür dahil 3 haftaya kadar parlak kalıcı oje.', 500, 60, 1),
(4, 'Nail Art', 'Özel Nail Art Tasarım', 'El çizimi desenler, french, krom veya taş süsleme.', 250, 30, 1),
(5, 'Manikür', 'Kuru (Rus) Manikür', 'Et temizliği, tırnak şekillendirme ve besleyici bakım.', 400, 45, 0);

INSERT OR IGNORE INTO campaigns (id, title, description, discount_text, valid_until, is_active) VALUES
(1, 'İlk Randevuya Özel', 'Yeni müşterilerimize tüm protez tırnak ve kalıcı oje işlemlerinde geçerli.', '%15 İndirim', '2026-12-31', 1),
(2, 'Arkadaşını Getir', 'Arkadaşınla aynı gün randevu al, ikiniz de ekstra 50 sadakat puanı kazanın.', '+50 Puan', '2026-12-31', 1);

INSERT OR IGNORE INTO settings (key, value) VALUES
('studio_name', 'Nails Nimet Studio'),
('phone', '+90 555 123 45 67'),
('whatsapp', '905551234567'),
('instagram', '@luminanailstudio'),
('address', 'Bağdat Caddesi No: 142/4, Kadıköy, İstanbul');
