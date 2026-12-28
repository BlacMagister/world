// The two passengers have different handwriting, tastes and excuses.
// Only the host picks a deck. Both screens always read the same cards.
export const letters = [
  ['ikan', 'Separuh buatmu', 'Aku sisain separuh ikan buat kamu. Kalau bentuknya agak aneh, maaf. Aku ngukur separuhnya pakai gigitan.', 'Oyen, bagian konsumsi'],
  ['bebek', 'Mohon minggir', 'Permisi. Kalau mau saling tatap, sesekali lihat depan juga, ya. Tadi ekor saya hampir kalian dayung.', 'Bebek yang barusan lewat'],
  ['boba', 'Dua sedotan', 'Aku pesen es teh satu, sedotannya dua. Hematnya tiga ribu. Bonusnya, hidung kita kepentok.', 'Oyen, ahli ekonomi'],
  ['katak', 'Ramalan cuaca', 'Malam ini akan turun hujan lokal. Lokal banget. Cuma di pipiku, gara-gara kamu ngibasin dayung.', 'Oyen, agak basah'],
  ['pita', 'Tali darurat', 'Aku bawa tali buat tambat perahu. Yang merah muda jangan dipakai, ya. Itu buat bungkus aku kalau kamu mau bawa pulang.', 'Oyen, paket kilat'],
  ['pita', 'Pita cadangan', 'Kalau kamu nemu pita di saku, itu punyaku. Sengaja kutinggal. Besok aku jadi punya alasan ketemu kamu lagi.', 'Mochi, pura-pura lupa'],
  ['katak', 'Izin latihan', 'Dari tadi kami sudah latihan koor buat kencan kalian. Bisa tolong kasih aba-aba? Kodok tenor kami mulai ngantuk.', 'Paduan suara daun teratai'],
  ['ikan', 'Saksi mata', 'Oyen bilang dia jago berenang. Tadi kumisnya kena air sedikit, dia langsung nyari tanganmu.', 'Mochi, saksi di lokasi'],
  ['bebek', 'Salah hitung', 'Aku ngitung ada enam bebek. Kamu bilang tujuh. Ternyata yang satu itu pantat Oyen pas dia nunduk ambil surat.', 'Mochi, sambil cekikikan'],
  ['boba', 'Titip beli', 'Kamu tanya aku mau jajan apa. Aku jawab terserah. Maksudku, apa saja yang bisa bikin kita jalan pulang lebih lama.', 'Mochi, masih kenyang'],
  ['bintang', 'Kursi paling enak', 'Tahu kenapa aku pilih perahu sekecil ini? Biar waktu kita pura-pura lihat bintang, bahuku bisa nyenggol bahumu.', 'Kucing di sebelahmu'],
  ['pita', 'Jangan turun dulu', 'Aku sudah sampai dermaga dari tadi. Cuma tanganku masih kamu pegang, jadi aku pura-pura sibuk mengikat tali.', 'Kucing yang talinya sudah rapi'],
  ['katak', 'Peta rahasia', 'Kita muter-muter cari surat ini. Padahal dari awal, tempat yang paling aku suka sudah ketemu. Di sebelahmu.', 'Navigator yang salah belok'],
  ['bebek', 'Kok sudah sore?', 'Katanya, kalau sudah sore harus pulang. Tapi kalau kamu yang pegang dayung satunya, boleh pura-pura lupa jalan pulang?', 'Kucing yang belum mau pulang'],
  ['ikan', 'Pengakuan kecil', 'Tadi kita nabrak tepi telaga. Yang pertama itu aku sengaja. Biar kamu duduk di sebelahku sedikit lebih lama.', 'Tersangka berbulu halus']
];

export function deck(random = Math.random) {
  return [Math.floor(random() * 5), 5 + Math.floor(random() * 5), 10 + Math.floor(random() * 2)];
}

export function ending(s, fallback) {
  if (s.bumps) return 14;
  if (s.rotation > Math.PI * 3) return 12;
  if (s.elapsed > 35) return 13;
  return fallback;
}

export function readLetter(id, bumps = 0) {
  const [stamp, title, message, author] = letters[id];
  const times = bumps === 1 ? 'sekali' : bumps + ' kali';
  const body = id === 14 && bumps > 0 ? message.replace('telaga.', 'telaga ' + times + '.') : message;
  return { stamp, title, body, author };
}
