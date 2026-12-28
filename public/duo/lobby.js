import { icon } from '../draw/pixels.js';
import { inviteURL, newKey, parseKey } from './pipe.js';
import { Connection } from './connection.js';
import { Voice } from './voice.js';

const el = id => document.getElementById(id);
const room = el('room');
const pending = el('room-status');
const panels = ['choose', 'invite', 'join', 'ready'];
let noticeTimer;

export function notice(text) {
  const output = el('notice');
  const active = document.querySelector('dialog[open]') || el('app');
  active.append(output);
  output.textContent = text;
  output.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { output.hidden = true; }, 3600);
}

function view(id, title, status) {
  el('room-title').textContent = title;
  pending.textContent = status;
  for (const name of panels) el(name + '-actions').hidden = id !== name;
  el('retry').hidden = id !== 'error';
  el('privacy').hidden = !['join', 'choose', 'invite'].includes(id);
  el('oyen-role').textContent = 'Buat ruang';
  el('mochi-role').textContent = 'Gabung';
  room.dataset.view = id;
  if (!room.open) room.showModal();
  room.scrollTop = 0;
}

async function qrCode(link) {
  const canvas = el('qr');
  canvas.hidden = true;
  try {
    // Render locally. No invitation text is sent to a QR service.
    const { qrcode } = await import('../vendor/qrcode.js');
    const code = qrcode(0, 'M');
    code.addData(link);
    code.make();
    const count = code.getModuleCount();
    canvas.width = canvas.height = count + 8;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#241533';
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) if (code.isDark(y, x)) ctx.fillRect(x + 4, y + 4, 1, 1);
    }
    canvas.hidden = false;
  } catch {
    // A link still works without QR support.
  }
}

function choose(withStory) {
  view('choose', withStory ? 'Kantor Pos Jam 25' : 'Dayung Bebas',
    withStory ? 'Satu jam nyasar. Dua kucing. Empat akhir cerita.' : 'Cari tiga surat di telaga bersama pasanganmu.');
}

function showInvite(key = '') {
  view('join', 'Jadi Mochi', key ? 'Oyen mengajakmu berlayar. Gabung di perahunya?' : 'Tempel tautan undangan dari Oyen.');
  el('entry').value = key;
  el('entry').hidden = Boolean(key);
  if (!key) el('entry').focus();
}

export class Lobby {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.withStory = true;
    const select = active => {
      this.withStory = active;
      choose(active);
    };
    el('story').onclick = () => select(true);
    el('free').onclick = () => select(false);
    el('retry').onclick = () => choose(this.withStory);
    el('create').onclick = () => this.open(true);
    el('join-mode').onclick = () => showInvite();
    el('join').onclick = () => this.open(false);
    el('entry').onkeydown = event => { if (event.key === 'Enter') this.open(false); };
    el('leave-room').onclick = callbacks.leave;
    room.oncancel = event => { event.preventDefault(); callbacks.leave(); };
    el('invite-url').onclick = event => event.target.select();
    el('copy').onclick = async () => {
      const link = el('invite-url');
      try {
        await navigator.clipboard.writeText(link.value);
        el('copy').textContent = 'Tersalin!';
        setTimeout(() => { el('copy').textContent = 'Salin Tautan'; }, 1800);
      } catch {
        link.focus();
        link.select();
        notice('Salin tautan yang disorot.');
      }
    };
    el('share').hidden = !navigator.share;
    el('share').onclick = async () => {
      try {
        await navigator.share({ title: 'Satu Perahu', text: 'Temani aku mendayung, yuk!', url: el('invite-url').value });
      } catch (e) { if (e.name !== 'AbortError') notice('Pakai Salin Tautan untuk membagikan undangan.'); }
    };
    el('mic').onclick = () => this.voice?.toggle();
    el('listen').onclick = () => this.voice?.hear(!this.voice.listening);
  }

  checkInvite() {
    if (!location.hash.startsWith('#duo=')) return;
    const key = parseKey(location.hash);
    history.replaceState(null, '', location.pathname + location.search);
    if (key) showInvite(key);
    else view('error', 'Tautan terpotong', 'Minta Oyen mengirim ulang tautan lengkapnya.');
  }

  open(host) {
    if (!window.isSecureContext || !crypto.subtle) {
      view('error', 'Butuh HTTPS', 'Buka alamat game dengan HTTPS untuk bermain online.');
      return;
    }
    const key = host ? newKey() : parseKey(el('entry').value);
    if (!key) {
      el('entry').hidden = false;
      pending.textContent = 'Tautan belum lengkap. Coba salin lagi dari perangkat Oyen.';
      return;
    }
    this.dispose();
    this.host = host;
    const voice = new Voice(() => this.renderVoice(), notice);
    this.voice = voice;
    voice.unlock();
    view('pair', 'Sebentar, ya', 'Menghubungkan kedua dayung…');
    const conn = new Connection(host, {
      status: status => {
        if (status === 'waiting') {
          const link = inviteURL(key, location.href);
          el('invite-url').value = link;
          el('copy').textContent = 'Salin Tautan';
          view('invite', 'Undang Mochi', 'Kirim tautan atau pindai kode ini. Biarkan ruang tetap terbuka.');
          qrCode(link);
        } else {
          view('pair', 'Sebentar, ya', 'Menghubungkan kedua dayung…');
        }
      },
      connected: link => {
        voice.attach(link);
        const path = link.rtc ? 'WebRTC' : 'Relay HTTPS';
        view('ready', 'Berdua di sini!', path + ' · Mic opsional. Tekan siap kalau sudah mau berlayar.');
        el('oyen-role').textContent = host ? 'Kamu' : 'Pasangan';
        el('mochi-role').textContent = host ? 'Pasangan' : 'Kamu';
        this.meter = setInterval(() => el('listen').classList.toggle('speaking', voice.speaking()), 105);
        this.callbacks.paired(host);
      },
      audio: () => voice.drain(),
      playAudio: samples => voice.play(samples),
      message: msg => {
        if (msg.type === 'mic') voice.remoteStatus(msg.on === true);
        else this.callbacks.message(msg);
      },
      error: reason => {
        const paired = conn.connected || this.meter;
        this.callbacks.leave();
        if (reason === 'left') view('error', 'Sampai nanti!', 'Pasanganmu sudah keluar dari perahu.');
        else if (paired) view('error', 'Koneksi terputus', 'Mic sudah dimatikan. Buat ruang baru untuk berlayar lagi.');
        else if (reason === 'expired') view('error', 'Undangan habis', 'Ruang kosong ditutup setelah 10 menit. Buat ruang baru, yuk.');
        else view('error', 'Belum tersambung', 'Periksa internet dan pastikan undangan masih terbuka. Satu ruang hanya untuk berdua.');
      }
    });
    this.conn = conn;
    conn.open(key);
  }

  renderVoice() {
    const v = this.voice;
    if (!v) return;
    this.callbacks.chatting(v.on || (v.remoteOn && v.listening));
    const mic = el('mic'), listen = el('listen');
    const other = this.host ? 'Mochi' : 'Oyen';
    const state = v.pending ? 'Batal' : v.on ? 'Mic aktif' : 'Mic mati';
    const remote = !v.listening ? 'Dibisukan' : v.remoteOn ? other + ' aktif' : other + ' diam';
    mic.setAttribute('aria-pressed', String(v.on));
    mic.title = v.on ? 'Matikan mikrofon' : v.pending ? 'Batalkan izin mic' : 'Nyalakan mikrofon';
    mic.setAttribute('aria-label', mic.title);
    mic.querySelector('img').src = v.on ? icon('mic') : icon('mic-off');
    mic.querySelector('span').textContent = state;
    listen.setAttribute('aria-pressed', String(v.listening));
    listen.setAttribute('data-live', String(v.listening && v.remoteOn));
    listen.title = (v.listening ? 'Bisukan ' : 'Dengar ') + other;
    listen.setAttribute('aria-label', listen.title);
    listen.querySelector('img').src = v.listening ? icon('headset') : icon('headset-off');
    listen.querySelector('span').textContent = remote;
  }

  placeVoice(slot) {
    if (!this.conn?.connected) return;
    el(slot + '-talk').append(el('talk'));
    el('talk').hidden = false;
  }

  dispose() {
    clearInterval(this.meter);
    this.meter = null;
    this.voice?.close();
    this.conn?.close();
    this.conn = this.voice = null;
    this.callbacks.chatting(false);
    el('talk').hidden = true;
    el('listen').classList.remove('speaking');
    el('invite-url').value = el('entry').value = '';
    el('qr').width = 1;
  }
}
