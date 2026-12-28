import { icon } from './draw/pixels.js';
import {
  dialogue,
  duet,
  endingIndex,
  limit,
  names,
  postcards,
  storyLetter,
  suggestions,
  validMessage
} from './story.js';
import { letters, readLetter } from './letters.js';
import * as audio from './sound.js?v=3';

const el = id => document.getElementById(id);
const portraits = ['wajah-oyen', 'wajah-mochi'];
let lastNote = 0,
  lastErrors = 0,
  resetFeedback;
const memoryKey = 'satu-perahu-balasan-v1';
let earned = 0;
try {
  earned = (Number(localStorage.getItem(memoryKey)) || 0) & 15;
} catch {
  /* Session only. */
}

function remember(tale) {
  earned |= 1 << endingIndex(tale);
  try {
    localStorage.setItem(memoryKey, String(earned));
  } catch {
    /* Session only. */
  }
}

export function chapter(s, seat) {
  const tale = s.story;
  const line = dialogue(tale);
  const playing = tale.beat === 'duet';
  const final = tale.beat === 'finale';
  el('episode').dataset.beat = tale.beat;
  el('time').textContent = line.time;
  el('place').textContent = line.at;
  el('line').textContent = line.text;
  el('who').textContent = line.who;
  const speaker = names.indexOf(line.who);
  el('face').src = icon(final ? 'stempel-' + postcards[endingIndex(tale)].stamp : portraits[speaker] || 'pak-cap');
  el('route').hidden = !line.choices;
  el('rhythm').hidden = !playing;
  el('scene-actions').hidden = !line.next;
  el('ink').hidden = true;
  el('delivery').hidden = tale.beat !== 'delivery';
  if (tale.beat === 'ink') edit(s, seat);
  if (tale.beat === 'delivery') {
    el('delivery').scrollTop = 0;
    for (const i of [0, 1]) el('from-' + i).textContent = s.messages[i];
    el('face').src = icon('surat');
  }
  el('exit-story').hidden = !final;
  el('script').scrollTop = 0;
  if (line.choices) {
    const waiting = s.online && seat !== line.owner;
    el('turn').textContent = waiting
      ? 'Menunggu pilihan ' + names[line.owner]
      : 'Giliran ' + names[line.owner] + ' memilih';
    line.choices.forEach((choice, i) => {
      const b = el('route-' + i);
      b.disabled = waiting;
      b.querySelector('img').src = icon((line.owner ? ['payung', 'jam'] : ['panci', 'lampion'])[i]);
      b.querySelector('span').textContent = choice;
    });
  }
  if (playing) {
    lastNote = tale.note;
    lastErrors = tale.errors;
    el('strip').replaceChildren();
    el('rhythm').classList.remove('oops');
    for (let i = 0; i < 2; i++) el('beat-' + i).disabled = s.online && seat !== i;
  }
  if (final) remember(tale);
  if (tale.beat === 'when') audio.duetNote(5, tale.place);
  audio.play({ hour: 'bell', cap: 'quack', finale: 'finish', send: 'kiss' }[tale.beat] || 'tap');
  return speaker;
}

export function chapterState(s, seat) {
  const t = s.story;
  if (t.beat === 'ink' && t.sealed[seat] && s.online && !el('ink').hidden) edit(s, seat);
  if (t.beat !== 'duet') return;
  const { strip, reader, clue } = duet(t, s.online, seat);
  const list = el('strip');
  const key = strip.join('/') + '-' + t.note;
  if (list.dataset.strip !== key || !list.children.length) {
    list.dataset.strip = key;
    list.replaceChildren(
      ...strip.map((value, i) => {
        const slot = document.createElement('li');
        if (i === t.note) slot.setAttribute('aria-current', 'step');
        if (i < t.note) slot.className = 'played';
        if (value === null) {
          slot.textContent = '?';
          slot.setAttribute('aria-label', 'Cap di layar ' + names[1 - seat]);
        } else {
          const picture = new Image();
          picture.src = icon(portraits[value]);
          picture.alt = names[value];
          slot.append(picture);
        }
        return slot;
      })
    );
  }
  for (let i = lastNote; i < t.note; i++) audio.duetNote(i, t.place);
  if (t.errors > lastErrors) {
    audio.play('quack');
    clearTimeout(resetFeedback);
    el('rhythm').classList.add('oops');
    resetFeedback = setTimeout(() => el('rhythm').classList.remove('oops'), 760);
  }
  lastNote = t.note;
  lastErrors = t.errors;
  const share = el('whisper');
  const current = strip[t.note];
  share.hidden = !s.online || reader !== seat || current === seat;
  share.disabled = t.whisper;
  share.textContent = t.whisper ? 'Terkirim' : 'Beri isyarat';
  let text;
  if (!clue) text = 'Dengar petunjuk ' + names[reader] + ' atau tunggu isyaratnya.';
  else if (!s.online) text = 'Ketuk ' + names[current] + ' sesuai urutan cap.';
  else if (current === seat) text = 'Giliranmu. Ketuk ' + names[seat] + '.';
  else text = 'Minta ' + names[current] + ' mengetuk capnya.';
  el('rhythm-hint').textContent = text;
}

// Only the active writer can see their draft. A pause keeps the draft
// intact, even if the other player sends a message in the meantime.
const draft = el('draft');
draft.maxLength = limit;
let writer = null,
  ideas = [],
  idea = 0,
  custom = '';

export function clearNotes() {
  writer = null;
  custom = '';
  draft.value = '';
  el('from-0').textContent = el('from-1').textContent = '';
}

function refreshInk() {
  el('space').textContent = draft.value.length + '/' + limit;
  el('seal-message').disabled = !validMessage(draft.value);
}

function edit(s, seat) {
  const active = s.online ? seat : Number(s.story.sealed[0]);
  const recipient = names[1 - active];
  el('face').src = icon(portraits[active]);
  if (s.story.sealed[active]) {
    clearNotes();
    el('ink').hidden = true;
    el('who').textContent = 'Pesan tersegel';
    el('line').textContent = 'Tunggu ' + recipient + ' selesai menulis. Pak Cap sudah siap mengantar!';
    return;
  }
  el('who').textContent = names[active] + ' untuk ' + recipient;
  el('ink').hidden = false;
  if (writer !== active) {
    writer = active;
    custom = '';
    ideas = suggestions(s.story, active);
    idea = 0;
    draft.value = ideas[idea];
  }
  refreshInk();
}
draft.oninput = () => {
  if (draft.value.includes('\n')) draft.value = draft.value.replace(/[\r\n]/g, ' ');
  refreshInk();
};
el('new-idea').onclick = () => {
  if (validMessage(draft.value) && !ideas.includes(draft.value)) custom = draft.value;
  const choices = custom ? [...ideas, custom] : ideas;
  idea = (idea + 1) % choices.length;
  draft.value = choices[idea];
  refreshInk();
  audio.play('tap');
};
export function printMessage(s, seat) {
  if (
    s?.phase !== 'scene' ||
    s.story.beat !== 'ink' ||
    (s.online && writer !== seat) ||
    writer === null ||
    !validMessage(draft.value)
  )
    return {};
  audio.play('found');
  draft.blur();
  return { writer, message: draft.value.trim() };
}

// The shelf contains all of the original letters and the replies earned by
// this device. Each reader can turn pages independently during a shared stop.
let shelf = 'notes',
  page = 0;
export function turnPage(s, delta) {
  let cards, caption;
  if (s) {
    cards = s.cards
      .slice(0, s.round.count)
      .map((n, i) => (s.story ? storyLetter(s.story, i) : readLetter(n, s.round.bumps)));
    caption = 'Surat';
  } else if (shelf === 'replies') {
    cards = postcards.flatMap((_, i) =>
      earned & (1 << i) ? [storyLetter({ place: i >> 1, when: i % 2 }, 2)] : []
    );
    caption = 'Balasan';
    if (!cards.length)
      cards.push({
        stamp: 'bintang',
        title: 'Belum ada balasan',
        body: 'Kirim satu jam dari Kantor Pos Jam 25. Tempat yang dipilih Oyen dan waktu yang dipilih Mochi menentukan balasannya.',
        author: 'Pak Cap'
      });
  } else {
    cards = letters.map((_, i) => readLetter(i));
    caption = 'Kotak Surat';
  }
  page = (page + delta + cards.length) % cards.length;
  const card = cards[page];
  el('index').textContent = caption + '  ' + (page + 1) + ' / ' + cards.length;
  el('index').hidden = !s && shelf === 'replies' && !earned;
  el('seal').querySelector('img').src = icon('stempel-' + card.stamp);
  el('end-title').textContent = card.title;
  el('message').textContent = card.body;
  el('signature').textContent = '— ' + card.author;
  el('prev').disabled = el('next').disabled = cards.length < 2;
  if (delta) audio.play('tap');
}

function browse(which) {
  shelf = which;
  page = 0;
  el('all-notes').setAttribute('aria-pressed', String(which === 'notes'));
  el('replies').setAttribute('aria-pressed', String(which === 'replies'));
  const count = postcards.filter((_, i) => earned & (1 << i)).length;
  el('replies').textContent = 'Balasan ' + count + '/4';
  turnPage(null, 0);
}

export function showLetters(s) {
  if (s?.story && s.phase === 'end') remember(s.story);
  el('mail-tabs').hidden = Boolean(s);
  el('close-mail').hidden = Boolean(s);
  el('again').hidden = !s;
  el('menu').textContent = s ? 'Ke Menu' : 'Tutup';
  el('seal').setAttribute('aria-label', s?.online ? 'Kirim hati ke pasangan' : 'Ketuk stempel');
  if (s) {
    page = s.round.count - 1;
    turnPage(s, 0);
  } else browse('notes');
  el('ending').showModal();
}
el('all-notes').onclick = () => browse('notes');
el('replies').onclick = () => browse('replies');
