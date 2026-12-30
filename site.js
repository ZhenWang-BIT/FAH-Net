'use strict';

function initFilm() {
  const player = document.getElementById('player');
  const cover = document.querySelector('.cover');
  const language = document.getElementById('language');
  const chapters = [...document.querySelectorAll('.chapters button')];
  const warning = document.getElementById('play-error');

  cover.hidden = false;
  document.querySelector('.subs').hidden = false;
  document.querySelector('.chapters').hidden = false;

  function showProgress() {
    const now = player.currentTime;
    chapters.forEach((chapter, i) => {
      const start = Number(chapter.dataset.start);
      const end = Number(chapters[i + 1]?.dataset.start || player.duration || 75);
      const fraction = Math.min(1, Math.max(0, (now - start) / (end - start)));
      chapter.style.setProperty('--played', (100 * fraction) + '%');
      if (now >= start && now < end) chapter.setAttribute('aria-current', 'true');
      else chapter.removeAttribute('aria-current');
    });
  }

  function playFrom(time) {
    cover.hidden = true;
    warning.hidden = true;
    player.controls = true;
    player.currentTime = time;
    player.play().catch(error => {
      if (error.name !== 'AbortError') warning.hidden = false;
    });
  }

  player.controls = false;
  cover.addEventListener('click', () => {
    playFrom(0);
    player.focus({preventScroll: true});
  });
  chapters.forEach(button => {
    button.addEventListener('click', () => playFrom(Number(button.dataset.start)));
  });
  player.addEventListener('timeupdate', showProgress);
  player.addEventListener('ended', () => {
    cover.hidden = false;
    player.controls = false;
  });
  player.addEventListener('error', () => { warning.hidden = false; });
  language.addEventListener('change', () => {
    for (const track of player.textTracks) {
      track.mode = track.language === language.value ? 'showing' : 'disabled';
    }
  });
  player.textTracks.addEventListener('change', () => {
    language.value = [...player.textTracks].find(track => track.mode === 'showing')?.language || '';
  });
}

const side = 32;
const lengthSOC = side * side;

// The three paths index the same list of 1,024 SOC positions.
function layouts(k) {
  let x = 0, y = 0, t = k;
  for (let size = 1; size < side; size *= 2) {
    const right = (t >> 1) & 1;
    const up = (t ^ right) & 1;
    if (!up) {
      if (right) {
        x = size - x - 1;
        y = size - y - 1;
      }
      [x, y] = [y, x];
    }
    x += size * right;
    y += size * up;
    t >>= 2;
  }
  const row = Math.floor(k / side);
  const col = k % side;
  return [[x, y], [row % 2 ? side - col - 1 : col, row], [col, row]];
}

const path = Array.from({length: lengthSOC}, (_, k) => layouts(k));

// Same synthetic voltage profile as the film. No vehicle data or model is loaded.
const samples = Array.from({length: 41}, (_, k) => {
  const u = (k / 40) ** 1.18;
  return {u, v: .15 + .64 * u + .045 * Math.sin(7 * u)};
});

function voltage(u) {
  let i = 1;
  while (i < samples.length - 1 && samples[i].u < u) i++;
  const a = samples[i - 1], b = samples[i];
  return a.v + (b.v - a.v) * (u - a.u) / (b.u - a.u);
}

function paint(start, end, contexts) {
  let count = 0;
  path.forEach((points, k) => {
    const soc = 100 * k / lengthSOC;
    const covered = start <= soc && soc <= end;
    let color = '#34473f';
    if (covered) {
      count++;
      const v = voltage((soc - start) / (end - start));
      const rgb = [14 + 203 * v, 162 + 76 * v, 130 + 10 * v].map(Math.round);
      color = 'rgb(' + rgb.join(',') + ')';
    }
    points.forEach(([x, y], i) => {
      contexts[i].fillStyle = color;
      contexts[i].fillRect(x * 20 + 1, y * 20 + 1, 18, 18);
    });
  });
  return count;
}

function initDemo() {
  const low = document.getElementById('start');
  const high = document.getElementById('end');
  const track = document.querySelector('.track');
  const contexts = [...document.querySelectorAll('.grids canvas')].map(c => c.getContext('2d'));
  if (contexts.some(c => !c)) return;
  document.querySelector('.interactive').hidden = false;

  function update(start, end) {
    low.value = start;
    high.value = end;
    low.setAttribute('aria-valuetext', start + '%');
    high.setAttribute('aria-valuetext', end + '%');
    track.style.setProperty('--lo', start + '%');
    track.style.setProperty('--hi', end + '%');
    document.getElementById('window').value = start + '% – ' + end + '%';
    const n = paint(start, end, contexts);
    document.getElementById('count').value = n + ' of 1,024 grid positions covered';
  }

  function change(input, value) {
    const a = low.valueAsNumber, b = high.valueAsNumber;
    if (input === low) update(Math.max(0, Math.min(b - 1, value)), b);
    else update(a, Math.min(100, Math.max(a + 1, value)));
  }

  for (const range of [low, high]) {
    range.addEventListener('input', () => change(range, range.valueAsNumber));
  }
  // Click or drag anywhere on the rail. Native inputs support arrow keys.
  function position(event) {
    const bounds = track.getBoundingClientRect();
    return Math.round(100 * (event.clientX - bounds.left) / bounds.width);
  }
  let active;
  track.addEventListener('pointerdown', event => {
    if (event.target === low || event.target === high || !event.isPrimary) return;
    const value = position(event);
    active = value < (low.valueAsNumber + high.valueAsNumber) / 2 ? low : high;
    track.setPointerCapture(event.pointerId);
    change(active, value);
  });
  track.addEventListener('pointermove', event => {
    if (active && track.hasPointerCapture(event.pointerId)) change(active, position(event));
  });
  track.addEventListener('lostpointercapture', () => { active = null; });
  document.getElementById('short').addEventListener('click', () => update(45, 60));
  document.getElementById('reset').addEventListener('click', () => update(35, 68));
  update(35, 68);
}

initFilm();
initDemo();
