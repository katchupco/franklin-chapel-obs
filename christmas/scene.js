const sceneName = sceneFrom(params.get('scene'));
const week = weekFrom(params.get('week'));
const season = adventWeeks[week - 1];
document.body.dataset.scene = sceneName;
document.body.classList.toggle('camera', cameraScenes.has(sceneName));
document.title = sceneList.find(([id]) => id === sceneName)[1] + ' • Christmas at Franklin Chapel';
const get = (id) => document.getElementById(id);
const previews = params.get('preview') === '1';
get('seasonLabel').textContent = (week < 5 ? 'Advent' : 'Christmas') + ' at Franklin Chapel';
document.querySelector('.live-mark span').textContent = week < 5 ? 'Advent worship' : 'Christmas worship';
if (!cameraScenes.has(sceneName)) {
  const art = document.querySelector('.art');
  adventWeeks.slice(0, week).forEach(({x, y}, i) => {
    const flame = document.createElement('i');
    flame.className = 'flame';
    flame.style.left = (100 * x / 1672) + '%';
    flame.style.top = (100 * y / 941) + '%';
    flame.style.setProperty('--delay', (-i * .71) + 's');
    art.append(flame);
  });
}
const messages = {
  welcome: [season.title, 'Welcome', '’Tis the season', 'Welcome home. We saved a seat for you.'],
  starting: [season.title, 'Worship', 'begins soon', 'Take a moment to quiet your heart.'],
  countdown: ['Worship begins in', '5:00', '', '“O come, let us adore Him.”'],
  brb: ['Worship will resume shortly', 'Be right', 'back', 'Thank you for staying with us.'],
  ending: ['Until we meet again', 'Go in', 'peace', 'We love you, and there’s nothing you can do about it.'],
  announcement: ['Life at Franklin Chapel', 'Coming up', '', ''],
  offering: ['An act of worship', 'Ways to give', '', ''],
  transition: ['Franklin Chapel', 'We believe', 'God.', 'franklinchapel.org']
};
function showMessage([label, title, subtitle, caption]) {
  const heading = get('headline');
  const line = document.createElement('span');
  line.className = 'title-line';
  line.dataset.title = title;
  line.setAttribute('aria-hidden', 'true');
  Array.from(title).forEach((character, index) => {
    const letter = document.createElement('span');
    letter.className = 'title-letter';
    letter.textContent = character;
    letter.style.setProperty('--index', String(index));
    line.append(letter);
  });
  heading.replaceChildren(line);
  heading.setAttribute('aria-label', [title, subtitle].filter(Boolean).join(' '));
  if (subtitle) {
    const em = document.createElement('em');
    em.textContent = subtitle;
    heading.append(em);
  }
  // Fresh spans replay the supporting cues on each announcement-reel change.
  for (const [id, text] of [['eyebrow', label], ['subhead', caption]]) {
    const node = get(id);
    node.replaceChildren();
    if (text) {
      const span = document.createElement('span');
      span.textContent = text;
      node.append(span);
    }
  }
}
if (messages[sceneName] && sceneName !== 'countdown') showMessage(messages[sceneName]);
if (sceneName === 'countdown') {
  const heading = get('headline');
  get('eyebrow').textContent = messages.countdown[0];
  const minutes = Number(params.get('minutes') || 5);
  const finish = Date.now() + (Number.isFinite(minutes) && minutes > 0 ? minutes : 5) * 60000;
  let previous = '';
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((finish - Date.now()) / 1000));
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    if (time === previous) return;
    // Keep unchanged digits in place, including the colon, when the clock turns.
    const rebuild = time.length !== previous.length;
    if (rebuild) {
      heading.replaceChildren();
      heading.style.setProperty('--timer-size', Math.min(42.1, 159 / (time.length - .25)) + 'cqw');
    }
    Array.from(time).forEach((character, index) => {
      if (!rebuild && previous[index] === character) return;
      const slot = document.createElement('span');
      slot.className = 'timer-digit';
      slot.setAttribute('aria-hidden', 'true');
      const number = document.createElement('span');
      number.textContent = character;
      slot.append(number);
      if (rebuild) {
        heading.append(slot);
      } else {
        slot.dataset.from = previous[index];
        heading.children[index].replaceWith(slot);
      }
    });
    previous = time;
    heading.setAttribute('aria-label', time);
    if (seconds === 0) {get('eyebrow').textContent = 'Worship begins now'; clearInterval(interval);}
  };
  const interval = setInterval(tick, 250);
  tick();
}
get('verse').textContent = params.get('verse') || 'And the light shineth in darkness; and the darkness comprehended it not.';
get('reference').textContent = params.get('reference') || 'John 1:5 · KJV';
get('messageTitle').textContent = params.get('title') || 'Today’s sermon';
get('messageSpeaker').textContent = params.get('speaker') || 'Rev. John T. Morrison, Jr.';
get('messageKicker').textContent = params.get('kicker') || 'Today’s message';
document.querySelector('.cam-label.left').textContent = params.get('left') || 'Pastor / host';
document.querySelector('.cam-label.right').textContent = (sceneName === 'pip' ? params.get('guest') : params.get('right')) || 'Guest';
if (sceneName === 'offering') {
  const methods = [
    ['website', 'Give online', 'franklinchapel.org/give'], ['cashapp', 'Cash App', '$FranklinChapelNC'],
    ['paypal', 'PayPal', 'paypal.me/franklinchapel'], ['givelify', 'Givelify', 'Franklin Chapel']
  ];
  for (const [id, label, detail] of methods) {
    const card = document.createElement('div');
    card.className = 'gift';
    const qr = document.createElement('img');
    qr.src = 'assets/qr-' + id + '.png';
    qr.alt = label + ' giving QR code';
    const copy = document.createElement('div');
    const name = document.createElement('b');
    const value = document.createElement('small');
    name.textContent = label; value.textContent = detail;
    copy.append(name, value); card.append(qr, copy); get('gifts').append(card);
  }
}
if (sceneName === 'announcement' || sceneName === 'camera') {
  let events = [['Church calendar', 'Upcoming events at franklinchapel.org']];
  let index = 0;
  function renderEvents() {
    const items = sceneName === 'camera' ? [events[index % events.length]] : events.slice(0, 3);
    const cards = items.map(([title, details]) => {
      const card = document.createElement('article');
      const name = document.createElement('b'), date = document.createElement('small');
      name.textContent = title; date.textContent = details;
      card.append(name, date);
      return card;
    });
    get('events').replaceChildren(...cards);
  }
  function plainText(value) {
    const plain = new DOMParser().parseFromString(value || '', 'text/html');
    return plain.body.textContent.trim();
  }
  async function refreshEvents() {
    try {
      const url = new URL('https://franklinchapel.org/wp-json/tribe/events/v1/events');
      url.searchParams.set('per_page', sceneName === 'camera' ? 30 : 3);
      const response = await fetch(url);
      if (!response.ok) return;
      const payload = await response.json();
      const next = (payload.events || []).filter(item => item.start_date && item.title).map(item => {
        const date = new Date(item.start_date.replace(' ', 'T'));
        const format = { month: 'short', day: 'numeric' };
        if (!(item.all_day === true || item.all_day === 1 || item.all_day === '1')) {format.hour = 'numeric'; format.minute = '2-digit';}
        return [plainText(item.title),date.toLocaleString('en-US', format)];
      });
      if (next.length) {events = next; index = 0; renderEvents();}
    } catch { /* The evergreen calendar card also works offline. */ }
  }
  renderEvents(); refreshEvents(); setInterval(refreshEvents, 900000);
  if (sceneName === 'camera') setInterval(() => {index++; renderEvents();}, 8000);
}
if (sceneName === 'reel') {
  const slides = [
    ['Welcome home', 'Worship', 'with us', 'From all of us at Franklin Chapel, welcome to this season of Advent.'],
    ['Stay connected', 'This week', 'at the Chapel', 'Visit franklinchapel.org for our church calendar and upcoming events.'],
    ['Support the ministry', 'Give with', 'a joyful heart', 'Give online at franklinchapel.org/give. Thank you for your generosity.']
  ];
  let index = 0;

  function playSlide() {
    showMessage(slides[index]);
    if (!previews && 'speechSynthesis' in window) {
      speechSynthesis.cancel();
      const voice = new SpeechSynthesisUtterance(slides[index][3]);
      voice.lang = 'en-US'; voice.rate = .93;
      speechSynthesis.speak(voice);
    }
  }
  playSlide();
  setInterval(() => {index = (index + 1) % slides.length; playSlide();}, 14000);
}