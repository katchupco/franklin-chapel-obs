const CHANNEL = "franklin-chapel-scripture-v1";
const STORAGE = "franklin-chapel-scripture-content-v2";
const COMMAND_STORAGE = "franklin-chapel-scripture-command-v1";
const API = "https://bible-api.com/";
const BOOKS = [
  "Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth",
  "1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra",
  "Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes","Song of Solomon",
  "Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos",
  "Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah",
  "Malachi","Matthew","Mark","Luke","John","Acts","Romans","1 Corinthians",
  "2 Corinthians","Galatians","Ephesians","Philippians","Colossians",
  "1 Thessalonians","2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon",
  "Hebrews","James","1 Peter","2 Peter","1 John","2 John","3 John","Jude","Revelation"
];
const LABELS = {kjv:"KJV",web:"WEB",asv:"ASV"};
const bus = new BroadcastChannel(CHANNEL);
const translation = document.querySelector("#translation");
const book = document.querySelector("#book");
const passage = document.querySelector("#passage");
const visible = document.querySelector("#visible");
const autoAdvance = document.querySelector("#autoAdvance");
const interval = document.querySelector("#interval");
const status = document.querySelector("#status");
const toggleLabel = document.querySelector(".toggle b");
const previewReference = document.querySelector("#previewReference");
const previewText = document.querySelector("#previewText");
const verseCount = document.querySelector("#verseCount");
const find = document.querySelector("#load");
const error = document.querySelector("#error");
const fields = [translation,book,passage];
// The default passage is available to preview before the first network lookup.
const initial = {
  translation:"kjv", book:"John", passage:"3:16",
  verses:[{reference:"John 3:16", text:"For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."}]
};
let saved;
let command;
try {
  saved = JSON.parse(localStorage.getItem(STORAGE));
  command = JSON.parse(localStorage.getItem(COMMAND_STORAGE));
} catch {}
BOOKS.forEach(name => book.add(new Option(name,name)));
translation.value = saved?.translation || initial.translation;
book.value = saved?.book || initial.book;
passage.value = saved?.passage || initial.passage;
autoAdvance.checked = saved?.autoAdvance !== false;
interval.value = saved?.interval || "10";
visible.checked = command?.action === "show";

// Keep the loaded text and translation together while preparing another search.
let verses = saved?.verses?.length ? saved.verses : initial.verses;
let loadedTranslation = saved?.verses?.length ? saved.loadedTranslation || translation.value : initial.translation;
let currentIndex = Math.max(0, Math.min(saved?.currentIndex || 0,verses.length - 1));
let timer;
let loading = false;

function clean(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}
function currentVerse(action = "update") {
  const item = verses[currentIndex];
  return {
    action,
    reference:`${item.reference} • ${LABELS[loadedTranslation]}`,
    text:clean(item.text),
    index:currentIndex,
    total:verses.length,
    sentAt:Date.now()
  };
}
function save() {
  localStorage.setItem(STORAGE, JSON.stringify({
    translation:translation.value,book:book.value,passage:passage.value,
    verses,loadedTranslation,currentIndex,autoAdvance:autoAdvance.checked,interval:interval.value
  }));
}
function send(action = "update") {
  const message = currentVerse(action);
  localStorage.setItem(COMMAND_STORAGE, JSON.stringify(message));
  bus.postMessage(message);
}
function updateControls() {
  const live = visible.checked;
  status.textContent = live ? "On air" : "Off air";
  status.classList.toggle("live",live);
  document.querySelector("#hide").hidden = !live;
  toggleLabel.textContent = live ? "Hide scripture" : "Show scripture";
  const toggle = visible.closest(".toggle");
  toggle.classList.toggle("danger",live);
  toggle.querySelector("use").setAttribute("href","assets/dock-icons.svg#" + (live ? "stop" : "broadcast"));
  find.querySelector("span").textContent = loading ? "Finding scripture…" : live ? "Find and show" : "Find scripture";
  find.disabled = loading;
  visible.disabled = loading && !live;
  fields.forEach(input => input.disabled = loading);
  interval.disabled = !autoAdvance.checked;
  document.querySelector("#previous").disabled = document.querySelector("#next").disabled = verses.length < 2;
}
function render(sendUpdate = true) {
  const message = currentVerse();
  previewReference.textContent = message.reference;
  previewText.textContent = message.text;
  previewText.scrollTop = 0;
  verseCount.textContent = `Verse ${currentIndex + 1} of ${verses.length}`;
  updateControls();
  if (sendUpdate) {
    save();
    send(visible.checked ? "show" : "update");
  }
}
function step(offset) {
  currentIndex = (currentIndex + offset + verses.length) % verses.length;
  render();
}
function resetTimer() {
  clearInterval(timer);
  if (visible.checked && autoAdvance.checked && verses.length > 1) {
    timer = setInterval(() => step(1), Number(interval.value) * 1000);
  }
}
async function loadPassage(event) {
  event.preventDefault();
  if (loading || !passage.value.trim()) return;
  const query = `${book.value} ${passage.value.trim()}`;
  loading = true;
  error.hidden = true;
  updateControls();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(),12000);
  try {
    const response = await fetch(`${API}${encodeURIComponent(query)}?translation=${translation.value}`,{signal:controller.signal});
    if (!response.ok) throw new Error("Passage not found");
    const data = await response.json();
    if (!Array.isArray(data.verses) || !data.verses.length) throw new Error("Passage not found");
    verses = data.verses.map(v => ({
      reference:`${v.book_name} ${v.chapter}:${v.verse}`, text:clean(v.text)
    }));
    loadedTranslation = translation.value;
    currentIndex = 0;
    render();
    resetTimer();
  } catch {
    error.textContent = "Couldn’t load that passage. Check the reference or connection and try again.";
    error.hidden = false;
  } finally {
    clearTimeout(timeout);
    loading = false;
    updateControls();
  }
}
document.querySelector("#lookup").addEventListener("submit",loadPassage);
document.querySelector("#previous").addEventListener("click", () => { step(-1); resetTimer(); });
document.querySelector("#next").addEventListener("click", () => { step(1); resetTimer(); });
document.querySelector("#hide").addEventListener("click", () => { if (visible.checked) visible.click(); });
visible.addEventListener("change", () => {
  save();
  send(visible.checked ? "show" : "hide");
  updateControls();
  resetTimer();
});
[autoAdvance,interval].forEach(input => input.addEventListener("change", () => {
  updateControls();
  save();
  resetTimer();
}));
fields.forEach(input => input.addEventListener("change",save));
bus.addEventListener("message", event => {
  if (event.data?.action === "requestCurrent") {
    bus.postMessage(currentVerse(visible.checked ? "show" : "update"));
  }
});
render(false);
resetTimer();
