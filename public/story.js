// Bab 1 · Kantor Pos Jam 25. One choice belongs to each seat.
// The script stays on the device. Only the two signed lines come from players.
export const locations = ['Pasar Apung', 'Kebun Lampion'];
export const times = ['Kencan pertama', 'Saat kita tua'];
export const names = ['Oyen', 'Mochi'];
export const melodies = [
  [1, 0, 0, 1, 0, 1],
  [0, 1, 1, 0, 1, 0]
];

export const beginnings = ['bambang', 'hour', 'cap'];
export const beats = [...beginnings, 'where', 'duet', 'when', 'send', 'ink', 'delivery', 'finale'];

export function story() {
  return { beat: 'bambang', place: null, when: null, note: 0, errors: 0, whisper: false, sealed: [false, false] };
}

const opening = {
  bambang: {
    who: 'Mochi',
    time: '23.59',
    at: 'Dermaga',
    next: 'Lanjut',
    text: 'Yen, kita sudah tiga kali lewat tiang yang sama. Aku sampai kasih dia nama. Bambang.'
  },
  hour: {
    who: 'Oyen',
    time: '25.00',
    at: 'Dermaga',
    next: 'Siapa itu?',
    text: 'Aku cuma minta lima menit lagi sama kamu. Kok jam di kantor pos malah loncat ke jam dua puluh lima?'
  },
  cap: {
    who: 'Pak Cap',
    time: '25.00',
    at: 'Kantor Pos',
    next: 'Cari surat',
    text: 'Dua surat minta tambahan waktu masuk barengan. Mesinku bersin, dua-duanya nyebur! Tolong ambil sebelum tintanya luntur.'
  },
  where: {
    who: 'Pak Cap',
    time: '25.10',
    at: 'Telaga',
    owner: 0,
    choices: locations,
    text: 'Cap kaki berminyak. Bau ikan. Hmm, mirip seseorang. Yen, tadi surat satunya terbang ke mana?'
  }
};

// The sender of all four replies is the post from the very first line.
export const postcards = [
  {
    title: 'Satu bakso terakhir',
    stamp: 'bakso',
    body: 'Jam kiriman kalian sampai pas hujan. Selama satu jam kalian saling menyisakan bakso terakhir. Akhirnya dibelah dua pakai kartu parkir.',
    epilogue:
      'Mochi menyimpan separuh kartu itu. Bertahun-tahun kemudian, ternyata separuhnya lagi masih ada di dompet Oyen.'
  },
  {
    title: 'Pesanan seperti biasa',
    stamp: 'tiga-sendok',
    body: 'Warungnya sudah ganti pemilik empat kali. Sore ini dua kucing berkacamata datang, pesan satu mangkuk dan minta tiga sendok. Satu buatku.',
    epilogue: 'Sejak hari itu, tiap pulang dari pasar, mereka berhenti di dermaga untuk menyuapi tiang kayu.'
  },
  {
    title: 'Satu kunang-kunang',
    stamp: 'kunang',
    body: 'Lampion pertama kalian bolong. Oyen menutupnya pakai telapak kaki. Mochi memegang kakinya. Tak satu pun bilang kalau apinya sudah mati.',
    epilogue:
      'Satu kunang-kunang masuk lewat lubang itu. Di bawah cahayanya, Oyen akhirnya berani bilang, “Besok ketemu lagi, ya?”'
  },
  {
    title: 'Alamat yang sama',
    stamp: 'lampion',
    body: 'Tadi dua kucing tua menggantung lampion di kepalaku. Di kertasnya ada satu pesan. “Kalau kami mulai pikun, tolong tunjukkan jalan ke sini.”',
    epilogue:
      'Setiap malam Bambang menyalakan lampionnya. Setiap malam dua kucing itu pura-pura tersesat, supaya bisa pulang bergandengan.'
  }
];
export const endingIndex = tale => tale.place * 2 + tale.when;

export function dialogue(tale) {
  const market = tale.place === 0;
  if (opening[tale.beat]) return opening[tale.beat];
  const at = locations[tale.place];
  switch (tale.beat) {
    case 'duet':
      return {
        who: 'Pak Cap',
        time: '25.25',
        at,
        text: market
          ? 'Kalian berdua yang kirim? Pantas! Bunyikan tutup panci sesuai cap untuk menghidupkan mesin pos.'
          : 'Kalian berdua yang kirim? Pantas! Bunyikan lonceng sesuai cap untuk membangunkan kunang-kunang pos.'
      };
    case 'when':
      return {
        who: 'Mochi',
        time: '25.40',
        at,
        owner: 1,
        choices: times,
        text: 'Lihat, Yen. Keluar satu jam kosong, lengkap dengan prangko! Kalau bisa dikirim ke kita kapan saja, aku mau kasih ke…'
      };
    case 'send':
      return {
        who: 'Oyen',
        time: '25.55',
        at,
        next: 'Titip pesan',
        text:
          tale.when === 0
            ? 'Ke kencan pertama kita? Tulis juga, ya. Waktu itu aku gemetar karena gugup. Es tehnya nggak salah.'
            : 'Kalau nanti aku sudah ompong, kamu masih mau keliling telaga sama aku? Yuk, kita tanya langsung.'
      };
    case 'ink':
      return {
        who: 'Pak Cap',
        time: '25.58',
        at,
        text: 'Tulis pesanmu sendiri atau pilih ide dari Pak Cap.'
      };
    case 'delivery':
      return {
        who: 'Titipan kalian',
        time: '25.59',
        at: times[tale.when],
        next: 'Lihat akhir',
        text: 'Ada dua tulisan di balik prangko Bambang.'
      };
    case 'finale': {
      const card = postcards[endingIndex(tale)];
      return {
        who: card.title,
        time: '00.00',
        at: times[tale.when],
        text: card.epilogue,
        next: 'Ulangi cerita'
      };
    }
  }
}

// Suggestions are keyed to the trip. A custom line never goes into the archive.
export function suggestions(tale, seat) {
  const first = tale.when === 0;
  const market = tale.place === 0;
  const ideas =
    seat === 0
      ? [
          first
            ? 'Di kencan pertama, aku hafal bajumu. Namaku sendiri sempat lupa.'
            : 'Nanti kalau kakiku sudah gemetar, gandeng aku pas naik perahu, ya.',
          market
            ? 'Bakso terakhir buat kamu. Kuahnya juga. Mangkoknya balikin, ya.'
            : 'Kamu tahu lampionnya bolong? Aku tahu. Aku cuma mau kamu pegang tanganku.',
          'Kalau aku lihat jam, itu karena aku takut waktu sama kamu keburu habis.'
        ]
      : [
          first
            ? 'Dulu aku pulang lewat jalan jauh supaya bisa cerita ke kamu lebih lama.'
            : 'Kalau rambutmu putih semua, pitaku kita bagi dua biar nggak ketuker.',
          market
            ? 'Aku masih ingat pesananmu. Pakai sambal sedikit dan ditemani aku.'
            : 'Lampionnya aku geser lagi. Kita nyasar satu putaran lagi, yuk.',
          'Besok lewat sini lagi, ya. Kata Bambang dia kangen. Aku juga.'
        ];
  return ideas;
}

export const limit = 80;
export function validMessage(value) {
  return (
    typeof value === 'string' &&
    value.length <= limit &&
    value.trim().length > 0 &&
    !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(value)
  );
}

export function storyLetter(tale, index) {
  if (index === 0)
    return {
      stamp: 'ikan',
      title: 'Lima menit saja',
      body: 'Pak Pos, bisa mundurkan jam sebentar? Kalau dia ketawa, ujung kumisnya ikut naik. Aku baru hafal gerakan yang kiri.',
      author: 'Cap kaki berbau ikan'
    };
  if (index === 1)
    return {
      stamp: tale.place === 0 ? 'bakso' : 'pita',
      title: 'Aku juga, Pak',
      body:
        tale.place === 0
          ? 'Aku tahu dia sengaja muter. Aku juga sudah tiga kali pura-pura lapar. Lima menit lagi, ya? Perutku nggak muat semangkuk lagi.'
          : 'Aku tahu dia sengaja muter. Aku juga yang memindahkan lampion penunjuk jalan. Minta lima menit lagi buat mengembalikannya. Mungkin sepuluh.',
      author: 'Ada pita merah muda di amplop'
    };
  const { stamp, title, body } = postcards[endingIndex(tale)];
  return { stamp, title, body, author: 'Bambang, tiang dermaga' };
}

// Small waypoints light up before the next envelope. Left and right take
// different courses. The last leg points to one of two times in the sky.
export function setCourse(round, tale) {
  const market = tale.place === 0;
  if (round.count === 1) {
    round.route[1] = market ? [0.1, 0.77] : [0.9, 0.72];
    round.lights = market
      ? [
          [0.14, 0.22],
          [0.38, 0.56]
        ]
      : [
          [0.88, 0.36],
          [0.56, 0.58]
        ];
  } else if (round.count === 2) {
    const future = tale.when === 1;
    round.route[2] = [future ? 0.87 : 0.13, 0.12];
    round.lights = [
      [0.5, 0.68],
      [future ? 0.36 : 0.64, 0.31]
    ];
  }
}
export function mission(tale, round) {
  if (round.count === 0) return 'Surat yang tercebur';
  const name = round.count === 1 ? locations[tale.place] : times[tale.when];
  if (round.lights?.length) {
    const item = round.count === 2 ? 'jam' : tale.place === 0 ? 'panci' : 'lampion';
    return 'Lewati ' + item + ' ' + (2 - round.lights.length) + '/2';
  }
  return name;
}
export function sky(tale, count, scene) {
  if (!tale) return 'night';
  if (scene && ['delivery', 'finale'].includes(tale.beat)) return tale.when === 0 ? 'past' : 'future';
  if (scene && tale.beat === 'bambang') return 'dusk';
  if (count === 2 && tale.when != null && !scene) return tale.when === 0 ? 'past' : 'future';
  if (tale.place != null) return tale.place === 0 ? 'market' : 'garden';
  return 'night';
}

// Each screen gets alternating holes in the same strip of six stamps.
// A clue can be shared with a tap when voice is off.
export function duet(tale, online, seat) {
  const sequence = melodies[tale.place];
  const reader = tale.note % 2;
  const clue = !online || reader === seat || tale.whisper;
  return {
    reader,
    clue,
    strip: sequence.map((n, i) =>
      !online || i < tale.note || i % 2 === seat || (i === tale.note && clue) ? n : null
    )
  };
}

export function validStory(tale, count, phase) {
  if (
    !tale ||
    !beats.includes(tale.beat) ||
    ![0, 1, null].includes(tale.place) ||
    ![0, 1, null].includes(tale.when) ||
    !Number.isInteger(tale.note) ||
    tale.note < 0 ||
    tale.note > 6 ||
    !Number.isSafeInteger(tale.errors) ||
    tale.errors < 0 ||
    typeof tale.whisper !== 'boolean' ||
    !Array.isArray(tale.sealed) ||
    tale.sealed.length !== 2 ||
    !tale.sealed.every(b => typeof b === 'boolean')
  )
    return false;

  const { beat, place, when, note, sealed } = tale;
  if (tale.whisper && beat !== 'duet') return false;
  if (beat !== 'ink' && count < 3 && sealed.some(Boolean)) return false;
  if (count === 3) {
    if (when == null || place == null || note !== 6 || !sealed.every(Boolean)) return false;
    return phase === 'end' ? beat === 'ink' : phase === 'scene' && ['delivery', 'finale'].includes(beat);
  }
  if (count < 2 && (when != null || note !== 0)) return false;
  if (count === 0) {
    if (place != null) return false;
    if (phase === 'lobby') return beat === 'bambang';
    return phase === 'scene' ? beginnings.includes(beat) : beat === 'cap';
  }
  if (count === 1) {
    if (phase === 'scene') return beat === 'where' && place == null;
    return place == null ? phase === 'read' && beat === 'cap' : beat === 'where';
  }
  if (place == null || count !== 2) return false;
  if (phase !== 'scene') {
    if (when == null) return phase === 'read' && beat === 'where' && note === 0;
    return beat === 'ink' && sealed.every(Boolean) && note === 6;
  }
  if (beat === 'duet') return when == null && note < 6;
  if (note !== 6) return false;
  if (beat === 'when') return when == null;
  return when != null && (beat === 'send' || (beat === 'ink' && !sealed.every(Boolean)));
}
