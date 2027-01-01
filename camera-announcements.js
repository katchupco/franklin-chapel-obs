const feed = "https://franklinchapel.org/wp-json/tribe/events/v1/events";
const churchZone = "America/New_York";
const duration = 8000;
const stage = document.querySelector("#events");
const counter = document.querySelector(".count");
const pad = value => String(value).padStart(2, "0");
const churchDay = new Intl.DateTimeFormat("sv-SE", {timeZone:churchZone});
const dateLabel = new Intl.DateTimeFormat("en-US", {
  weekday:"short", month:"long", day:"numeric", timeZone:"UTC"
});
const timeLabel = new Intl.DateTimeFormat("en-US", {
  hour:"numeric", minute:"2-digit", timeZone:"UTC"
});
const fallback = {
  title:"Sunday Worship", date:"Every Sunday", time:"10:00 AM",
  venue:"Franklin Chapel AME Zion", photo:"assets/current-gallery-sanctuary.jpg"
};

if (new URLSearchParams(location.search).get("preview") === "1") {
  document.body.classList.add("preview");
}
stage.style.setProperty("--duration", duration + "ms");

const decoder = document.createElement("textarea");
function plainText(value) {
  decoder.innerHTML = String(value || "");
  return decoder.value.replace(/<[^>]*>/g, "").trim();
}

function readEvent(event) {
  // The feed supplies wall-clock time at the event and a separate UTC end time.
  // Preserve the printed time even when OBS runs outside the church time zone.
  const start = new Date(event.start_date.replace(" ", "T") + "Z");
  const end = event.utc_end_date || event.utc_start_date;
  const expires = end ? Date.parse(end.replace(" ", "T") + "Z") : null;
  const lastDate = (event.end_date || event.start_date).slice(0,10);
  return {
    title:plainText(event.title),
    date:dateLabel.format(start),
    time:event.all_day ? "" : timeLabel.format(start),
    venue:plainText(event.venue?.venue),
    artwork:event.image?.sizes?.medium_large?.url || event.image?.url || event.image?.sizes?.medium?.url,
    current:() => event.all_day || !Number.isFinite(expires)
      ? lastDate >= churchDay.format(new Date()) : expires > Date.now()
  };
}

function slide(event) {
  const card = document.querySelector("#slide").content.firstElementChild.cloneNode(true);
  card.querySelector(".date").textContent = event.date;
  card.querySelector(".time").textContent = event.time;
  card.querySelector("h2").textContent = event.title;
  if (event.venue) card.querySelector(".venue span").textContent = event.venue;
  else card.querySelector(".venue").remove();
  const flyer = card.querySelector(".flyer");
  const photo = () => {
    card.classList.add("photo");
    card.querySelector(".ambience").remove();
    flyer.src = fallback.photo;
  };
  if (event.artwork && /^https:\/\//i.test(event.artwork)) {
    flyer.addEventListener("error", photo, {once:true});
    flyer.src = event.artwork;
    card.querySelector(".ambience").src = event.artwork;
  } else photo();
  return card;
}

function fitTitle(card) {
  const details = card.querySelector(".details");
  const title = card.querySelector("h2");
  title.style.fontSize = "";
  for (let size = 2.6; size > 1 && details.scrollHeight > details.clientHeight + 1; size -= .12) {
    title.style.fontSize = size + "vw";
  }
}

let events = [];
let active;
function advance() {
  events = events.filter(item => item.current());
  const queue = events.length ? events : [fallback];
  const index = (queue.indexOf(active) + 1) % queue.length;
  counter.hidden = queue.length < 2;
  stage.classList.toggle("multiple", !counter.hidden);
  document.querySelector("#position").textContent = pad(index + 1);
  document.querySelector("#total").textContent = pad(queue.length);
  const next = queue[index];
  if (next === active) return;
  active = next;
  const previous = stage.lastElementChild;
  const card = slide(next);
  stage.append(card);
  fitTitle(card);
  card.classList.add("active");
  if (previous) {
    previous.classList.remove("active");
    setTimeout(() => previous.remove(), 520);
  }
  const upcoming = queue[(index + 1) % queue.length].artwork;
  if (queue.length > 1 && upcoming && /^https:\/\//i.test(upcoming)) new Image().src = upcoming;
}

let timer;
async function refresh() {
  const query = new URLSearchParams({
    per_page:"50", start_date:churchDay.format(new Date()) + " 00:00:00"
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(feed + "?" + query, {cache:"no-store",signal:controller.signal});
    if (!response.ok) throw new Error("Calendar unavailable");
    const data = await response.json();
    if (!Array.isArray(data.events)) return;
    events = data.events.filter(e => e?.title && Number.isFinite(Date.parse(e.start_date)))
      .map(readEvent);
    clearInterval(timer);
    advance();
    timer = setInterval(advance, duration);
  } catch {
    // Retain any unexpired events already on air during a network outage.
  } finally {
    clearTimeout(timeout);
  }
}
window.addEventListener("resize", () => {
  if (stage.lastElementChild) fitTitle(stage.lastElementChild);
});
advance();
refresh();
setInterval(refresh, 15 * 60 * 1000);
