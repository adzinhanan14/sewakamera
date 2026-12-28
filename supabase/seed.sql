-- Data contoh: 4 kategori, 12 alat, 1-3 unit per alat.
-- Nomor seri diawali CONTOH- supaya jelas bukan nomor asli.
-- Foto berada di public/images/alat (lihat src/lib/photo-credits.json untuk lisensinya).
-- Path yang diawali "/" dibaca dari website; selain itu dibaca dari bucket product-images.
begin;

insert into public.categories (name, slug) values
  ('Kamera', 'kamera'),
  ('Lensa', 'lensa'),
  ('Lighting', 'lighting'),
  ('Aksesori', 'aksesori');

insert into public.products (category_id, name, slug, brand, description, specs, daily_price, deposit)
select c.id, v.name, v.slug, v.brand, v.description, v.specs::jsonb, v.daily_price, v.deposit
from (values
  ('kamera', 'Canon EOS R5', 'canon-eos-r5', 'Canon',
   'Bodi full-frame 45 MP untuk foto detail tinggi dan video 8K. Disewakan tanpa lensa, lengkap dengan dua baterai.',
   '{"Sensor":"Full-frame, 45 MP","Mount":"Canon RF","Video":"8K 30p, 4K 120p","Stabilisasi":"IBIS 5-axis","Kartu memori":"CFexpress Type B + SD UHS-II","Isi paket":"Bodi, 2 baterai, charger, tas"}',
   650000, 3000000),
  ('kamera', 'Canon EOS R6 Mark II', 'canon-eos-r6-mark-ii', 'Canon',
   'Fokus cepat dan andal di cahaya redup. Pilihan aman untuk pernikahan, panggung, dan liputan.',
   '{"Sensor":"Full-frame, 24,2 MP","Mount":"Canon RF","Video":"4K 60p","Stabilisasi":"IBIS 5-axis","Kartu memori":"2 slot SD UHS-II","Isi paket":"Bodi, 2 baterai, charger, tas"}',
   450000, 2000000),
  ('kamera', 'Sony A7 IV', 'sony-a7-iv', 'Sony',
   'Kamera serbaguna untuk foto dan video. Warna 10-bit memudahkan penyuntingan setelah syuting.',
   '{"Sensor":"Full-frame, 33 MP","Mount":"Sony E","Video":"4K 60p, 10-bit","Stabilisasi":"IBIS 5-axis","Kartu memori":"CFexpress Type A / SD","Isi paket":"Bodi, 2 baterai, charger, tas"}',
   425000, 2000000),
  ('kamera', 'Fujifilm X-T5', 'fujifilm-x-t5', 'Fujifilm',
   'Bodi ringkas dengan tombol putar fisik dan film simulation. Enak dibawa jalan seharian.',
   '{"Sensor":"APS-C, 40,2 MP","Mount":"Fujifilm X","Video":"6,2K 30p, 4K 60p","Stabilisasi":"IBIS 5-axis","Kartu memori":"2 slot SD UHS-II","Isi paket":"Bodi, 2 baterai, charger, tas"}',
   325000, 1500000),
  ('lensa', 'Sony FE 24-70mm F2.8 GM', 'sony-fe-24-70mm-gm', 'Sony',
   'Satu lensa untuk hampir semua kebutuhan acara, dari foto ruangan sampai potret setengah badan.',
   '{"Mount":"Sony E, full-frame","Panjang fokus":"24-70 mm","Bukaan maksimal":"f/2.8","Diameter filter":"82 mm","Isi paket":"Lensa, tutup depan dan belakang, hood"}',
   250000, 1500000),
  ('lensa', 'Sony FE 20mm F1.8 G', 'sony-fe-20mm-g', 'Sony',
   'Lensa lebar yang ringan untuk ruang sempit, vlog, dan langit malam.',
   '{"Mount":"Sony E, full-frame","Panjang fokus":"20 mm","Bukaan maksimal":"f/1.8","Diameter filter":"67 mm","Isi paket":"Lensa, tutup depan dan belakang, hood"}',
   175000, 1000000),
  ('lensa', 'Canon EF 70-200mm F2.8L IS II', 'canon-ef-70-200mm-l', 'Canon',
   'Tele andalan untuk panggung dan olahraga. Untuk bodi EOS R, adaptor EF ke RF sudah disertakan.',
   '{"Mount":"Canon EF, full-frame","Panjang fokus":"70-200 mm","Bukaan maksimal":"f/2.8","Diameter filter":"77 mm","Isi paket":"Lensa, collar tripod, hood, adaptor EF-RF"}',
   225000, 1500000),
  ('lighting', 'Aputure Amaran HR672C', 'aputure-hr672c', 'Aputure',
   'Panel LED tipis dengan suhu warna yang bisa diatur. Cukup terang untuk wawancara dua orang.',
   '{"Jenis":"Panel LED bi-color","Jumlah LED":"672","Suhu warna":"3200-5500 K","Daya":"Adaptor atau baterai NP-F","Isi paket":"Panel, light stand, adaptor, remote"}',
   125000, 500000),
  ('lighting', 'Falcon Eyes TE-600BW', 'falcon-eyes-te-600bw', 'Falcon Eyes',
   'Lampu flash studio untuk foto produk dan potret. Tenaga diatur dari panel digital di belakang.',
   '{"Jenis":"Flash studio (monolight)","Daya":"600 Ws","Mount aksesori":"Bowens","Sumber listrik":"Listrik AC","Isi paket":"Lampu, light stand, softbox, trigger"}',
   175000, 750000),
  ('lighting', 'Softbox Kit 60 x 90 cm', 'softbox-kit-60x90', 'Studio Kit',
   'Cahaya lembut siap pakai untuk foto produk, konten, dan panggilan video. Mudah dipasang sendiri.',
   '{"Jenis":"Softbox dengan lampu kontinu","Ukuran":"60 x 90 cm","Tinggi tiang":"Sampai 200 cm","Sumber listrik":"Listrik AC","Isi paket":"Softbox, lampu, light stand, tas"}',
   75000, 250000),
  ('aksesori', 'Zoom H6', 'zoom-h6', 'Zoom',
   'Perekam suara enam trek dengan mikrofon yang bisa diganti. Cocok untuk film pendek dan siniar.',
   '{"Jumlah trek":"6","Input":"4 XLR/TRS","Resolusi":"Sampai 24-bit/96 kHz","Daya":"4 baterai AA atau USB","Isi paket":"Perekam, mikrofon XY dan MS, kartu SD"}',
   125000, 500000),
  ('aksesori', 'Manfrotto 804RC2', 'manfrotto-804rc2', 'Manfrotto',
   'Kepala tripod tiga arah untuk komposisi presisi. Sudah termasuk kaki tripod dan pelat cepat.',
   '{"Jenis":"Kepala tripod 3 arah","Beban maksimal":"4 kg","Pelat":"Quick release 200PL","Isi paket":"Kepala, kaki tripod, pelat, tas"}',
   60000, 300000)
) as v(category_slug, name, slug, brand, description, specs, daily_price, deposit)
join public.categories c on c.slug = v.category_slug;

insert into public.product_images (product_id, path, alt, sort_order)
select p.id, '/images/alat/' || v.file || '.webp', v.alt, v.sort_order
from (values
  ('canon-eos-r5', 'canon-eos-r5', 'Bodi Canon EOS R5 dari depan tanpa lensa', 0),
  ('canon-eos-r5', 'canon-eos-r5-2', 'Canon EOS R5 dengan lensa RF 24-105mm terpasang', 1),
  ('canon-eos-r6-mark-ii', 'canon-eos-r6-ii', 'Canon EOS R6 Mark II dengan lensa zoom di latar gelap', 0),
  ('canon-eos-r6-mark-ii', 'canon-eos-r6-ii-2', 'Canon EOS R6 Mark II dilihat dari atas', 1),
  ('sony-a7-iv', 'sony-a7-iv', 'Sony A7 IV dengan lensa 24-105mm di latar gelap', 0),
  ('sony-a7-iv', 'sony-a7-iv-2', 'Bodi Sony A7 IV dengan tutup mount dan tali', 1),
  ('fujifilm-x-t5', 'fujifilm-x-t5', 'Fujifilm X-T5 warna perak dengan lensa XF', 0),
  ('fujifilm-x-t5', 'fujifilm-x-t5-2', 'Fujifilm X-T5 warna hitam dari depan', 1),
  ('sony-fe-24-70mm-gm', 'sony-24-70-gm', 'Lensa Sony FE 24-70mm F2.8 GM berdiri tegak', 0),
  ('sony-fe-20mm-g', 'sony-20-g', 'Lensa Sony FE 20mm F1.8 G berdiri tegak', 0),
  ('canon-ef-70-200mm-l', 'canon-ef-70-200', 'Lensa Canon EF 70-200mm F2.8L dari samping', 0),
  ('canon-ef-70-200mm-l', 'canon-ef-70-200-2', 'Lensa Canon EF 70-200mm F2.8L dari depan', 1),
  ('aputure-hr672c', 'aputure-hr672c', 'Panel LED Aputure HR672C di atas light stand', 0),
  ('falcon-eyes-te-600bw', 'falcon-eyes-flash', 'Lampu flash Falcon Eyes TE-600BW dengan softbox', 0),
  ('softbox-kit-60x90', 'softbox-kit', 'Softbox persegi panjang di atas light stand', 0),
  ('zoom-h6', 'zoom-h6', 'Perekam Zoom H6 dengan kabel XLR dan mikrofon tambahan', 0),
  ('manfrotto-804rc2', 'manfrotto-804rc2', 'Kepala tripod Manfrotto 804RC2 dari dekat', 0)
) as v(slug, file, alt, sort_order)
join public.products p on p.slug = v.slug;

insert into public.units (product_id, serial_number, condition_note)
select p.id, 'CONTOH-' || v.code || '-' || lpad(n::text, 2, '0'), 'Baik'
from (values
  ('canon-eos-r5', 'R5', 2), ('canon-eos-r6-mark-ii', 'R6M2', 2),
  ('sony-a7-iv', 'A7M4', 3), ('fujifilm-x-t5', 'XT5', 2),
  ('sony-fe-24-70mm-gm', '2470GM', 2), ('sony-fe-20mm-g', '20G', 1),
  ('canon-ef-70-200mm-l', '70200L', 1), ('aputure-hr672c', 'HR672', 3),
  ('falcon-eyes-te-600bw', 'TE600', 2), ('softbox-kit-60x90', 'SBOX', 3),
  ('zoom-h6', 'H6', 1), ('manfrotto-804rc2', '804RC2', 2)
) as v(slug, code, total)
join public.products p on p.slug = v.slug
cross join lateral generate_series(1, v.total) n;

commit;
