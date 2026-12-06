const list = document.querySelector('#list');
const week = document.querySelector('#week');
adventWeeks.forEach(({label}, index) => week.add(new Option(label, index + 1)));
week.value = weekFrom(params.get('week'));
let active = sceneFrom(params.get('scene'));
for (const [id, label] of sceneList) {
  const button = document.createElement('button');
  button.textContent = label;
  button.dataset.id = id;
  button.addEventListener('click', () => {active = id; update();});
  list.append(button);
}
function update() {
  const url = new URL('scene.html', location.href);
  url.searchParams.set('scene', active);
  url.searchParams.set('v', 'christmas-ornament');
  url.searchParams.set('week', week.value);
  const preview = new URL(url);
  preview.searchParams.set('preview', '1');
  document.querySelector('#frame').src = preview.href;
  document.querySelector('#collection').href = 'collections/week-' + week.value + '.json';
  document.querySelector('#open').href = url.href;
  document.querySelector('.screen').classList.toggle('camera', cameraScenes.has(active));
  document.querySelector('#current').textContent = sceneList.find(([id]) => id === active)[1];
  document.querySelector('#status').textContent = '';
  for (const button of list.children) button.setAttribute('aria-current', String(button.dataset.id === active));
  const state = new URL(location.href);
  state.searchParams.set('scene', active);
  state.searchParams.set('week', week.value);
  try {history.replaceState(null, '', state);} catch {}
}
week.addEventListener('change', update);
document.querySelector('#copy').addEventListener('click', async () => {
  const url = document.querySelector('#open').href;
  const status = document.querySelector('#status');
  try {await navigator.clipboard.writeText(url); status.textContent = 'OBS scene URL copied.';}
  catch {status.textContent = 'Copy this scene URL: ' + url;}
});
update();