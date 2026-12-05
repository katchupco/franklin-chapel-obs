/* The wick coordinates follow the original artwork, measured on a 1672 × 941 reference. */
const adventWeeks = [
  {label: 'Week 1 · Hope', title: 'The first Sunday of Advent', x: 977, y: 394},
  {label: 'Week 2 · Peace', title: 'The second Sunday of Advent', x: 1095, y: 317},
  {label: 'Week 3 · Joy', title: 'The third Sunday of Advent', x: 1364, y: 369},
  {label: 'Week 4 · Love', title: 'The fourth Sunday of Advent', x: 1486, y: 330},
  {label: 'Christmas · Christ candle', title: 'The light of Christ', x: 1232, y: 175}
];
const sceneList = [
  ['welcome', 'Welcome'], ['starting', 'Starting soon'], ['countdown', 'Five-minute countdown'],
  ['live', 'Live worship'], ['sermon', 'Sermon + presentation'], ['pip', 'Picture in picture'],
  ['split', 'Split-screen guest'], ['scripture', 'Scripture reading'], ['announcement', 'Announcements'],
  ['camera', 'Camera announcements'], ['reel', 'Announcement reel'], ['offering', 'Offering'],
  ['giving', 'Giving overlay'], ['brb', 'Be right back'], ['ending', 'Farewell'], ['transition', 'Branded transition']
];
const cameraScenes = new Set(['live', 'sermon', 'pip', 'split', 'camera', 'giving']);
const params = new URLSearchParams(location.search);
const sceneFrom = (value) => sceneList.some(([id]) => id === value) ? value : 'welcome';
const weekFrom = (value) => /^[1-5]$/.test(value || '') ? Number(value) : 2;
