const CHANNEL = "franklin-chapel-lower-thirds-v1";
const STORAGE = "franklin-chapel-presets-v1";
const COMMAND_STORAGE = "franklin-chapel-lower-third-command-v1";
const bus = new BroadcastChannel(CHANNEL);
const defaults = [
  ["Pastor","SENIOR PASTOR","PASTOR / SPEAKER","FRANKLIN CHAPEL AME ZION CHURCH"],
  ["Sermon","TODAY’S MESSAGE","MESSAGE TITLE","PASTOR / SPEAKER"],
  ["Scripture","SCRIPTURE","BOOK 1:1","SCRIPTURE TEXT"],
  ["Guest","GUEST SPEAKER","GUEST NAME","TITLE / CHURCH"],
  ["Announcement","ANNOUNCEMENT","ANNOUNCEMENT TITLE","DETAILS"],
  ["Custom","FRANKLIN CHAPEL LIVE","PRIMARY TEXT","SECONDARY TEXT"]
];
let saved;
try { saved = JSON.parse(localStorage.getItem(STORAGE)); } catch {}
const data = Array.isArray(saved) && saved.length === 6 ? saved : defaults;
const root = document.querySelector("#presets");
const tpl = document.querySelector("#presetTemplate");

const icons = ["pastor","mic","book","guest","announcement","custom"];
const inputs = ["label","kicker","primary","secondary"].map(name => document.querySelector("." + name));
const frames = document.querySelectorAll("iframe");
const indicator = document.querySelector("#status");
const take = document.querySelector("#take");
const dialog = document.querySelector("dialog");
let selected = 0;
let command;

function persist() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(data));
    document.querySelector("#saveStatus").textContent = "Saved locally";
  } catch {
    document.querySelector("#saveStatus").textContent = "Save failed";
  }
}

function currentCommand() {
  try { return JSON.parse(localStorage.getItem(COMMAND_STORAGE)); } catch { return null; }
}

function send(message) {
  const next = {...message, sentAt:Date.now()};
  localStorage.setItem(COMMAND_STORAGE, JSON.stringify(next));
  bus.postMessage(next);
  reflect(next);
}

function show(index) {
  const [,kicker,primary,secondary] = data[index];
  send({action:"show",id:index,kicker,primary,secondary,duration:15,loop:true,interval:60});
}

function isActive(index) {
  return command?.action === "show" && command.id === index;
}

function hasChanges() {
  const [,kicker,primary,secondary] = data[selected];
  return isActive(selected) && (command.kicker !== kicker ||
    command.primary !== primary || command.secondary !== secondary);
}

function updateAction() {
  const changed = hasChanges();
  const stop = isActive(selected) && !changed;
  take.classList.toggle("danger",stop);
  take.querySelector("use").setAttribute("href","assets/dock-icons.svg#" + (stop ? "stop" : "broadcast"));
  take.querySelector("span").textContent = stop ? "Stop loop" : changed ? "Update on air" : "Show lower third";
}

function updateRow(index) {
  const card = root.children[index];
  const title = data[index][0].trim() || "Preset " + (index + 1);
  const live = isActive(index);
  card.classList.toggle("live",live);
  card.querySelector("strong").textContent = title;
  card.querySelector("small").textContent = live ? "LOOPING" : data[index][2];
  const toggle = card.querySelector(".onair");
  toggle.checked = live;
  toggle.setAttribute("aria-label","Loop " + title);
  const choose = card.querySelector(".choose");
  choose.title = "Edit " + title;
  choose.setAttribute("aria-label",choose.title);
}

function reflect(next) {
  command = next;
  const running = command?.action === "show";
  indicator.classList.toggle("live", running);
  indicator.textContent = running ? "Looping" : "Off air";
  data.forEach((_,i) => updateRow(i));
  updateAction();
}

// Only the isolated example frames receive draft text. No broadcast until Show.
function preview() {
  const [,kicker,primary,secondary] = data[selected];
  const scripture = kicker.trim().toUpperCase() === "SCRIPTURE";
  document.querySelector("#screen").classList.toggle("verse",scripture);
  document.querySelector("#primaryLabel").textContent = scripture ? "Reference" : "Primary line";
  document.querySelector("#secondaryLabel").textContent = scripture ? "Verse text" : "Secondary line";
  inputs[3].rows = scripture ? 3 : 1;
  for (const frame of frames) {
    const lower = frame.contentDocument?.querySelector("#lower");
    if (!lower) continue;
    lower.classList.toggle("scripture-lower",scripture);
    lower.querySelector(".copy span").textContent = kicker;
    lower.querySelector(".copy strong").textContent = primary;
    lower.querySelector(".copy small").textContent = secondary;
  }
}

function selectPreset(index) {
  selected = index;
  Array.from(root.children).forEach((card,i) => {
    card.classList.toggle("selected",i === selected);
    card.querySelector(".choose").setAttribute("aria-pressed",String(i === selected));
  });
  inputs.forEach((input,i) => { input.value = data[index][i]; });
  document.querySelector("#presetNumber").textContent = "Preset " + (index + 1) + " of " + data.length;
  updateAction();
  preview();
}

data.forEach((preset,index) => {
  const card = tpl.content.firstElementChild.cloneNode(true);
  card.querySelector("use").setAttribute("href","assets/dock-icons.svg#" + icons[index]);
  card.querySelector(".choose").addEventListener("click",() => selectPreset(index));
  card.querySelector(".onair").addEventListener("change",event => {
    if (event.target.checked) {
      selectPreset(index);
      show(index);
    } else {
      send({action:"hide",id:index});
    }
  });
  root.append(card);
});

inputs.forEach((input,i) => input.addEventListener("input",() => {
  data[selected][i] = input.value;
  persist();
  updateRow(selected);
  updateAction();
  preview();
}));
frames.forEach(frame => frame.addEventListener("load",preview));
document.querySelector("#expand").addEventListener("click",() => {
  dialog.showModal();
  document.querySelector("#close").focus();
});
dialog.addEventListener("keydown",event => {
  if (event.key === "Escape") dialog.close();
});
document.querySelector("#close").addEventListener("click",() => dialog.close());
document.querySelector("#hideAll").addEventListener("click",() => send({action:"hideAll"}));
take.addEventListener("click",() => {
  if (isActive(selected) && !hasChanges()) send({action:"hide",id:selected});
  else show(selected);
});
window.addEventListener("storage",event => {
  if (event.key === COMMAND_STORAGE) reflect(currentCommand());
});
reflect(currentCommand());
selectPreset(Math.max(0,data.findIndex((_,i) => isActive(i))));
