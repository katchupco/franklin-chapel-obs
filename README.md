# Franklin Chapel Cinematic Noir Package

## Homecoming OBS package

The separate `homecoming-obs-pack` folder contains the complete **150 Years • Homecoming • Legacy In Motion** OBS theme, its installation guide, and an OBS 32-native scene collection import file.

- Package launcher: `homecoming-obs-pack/index.html`
- Installation guide: `homecoming-obs-pack/INSTALL-GUIDE.html`
- Scene collection: `homecoming-obs-pack/obs-scene-collection/Franklin-Chapel-Homecoming-OBS.json`

This package uses the selected Cinematic Noir broadcast identity: full-bleed Franklin Chapel worship photography, deep black overlays, editorial typography, restrained purple accents, and thin white framing.

Every full-screen scene uses different current Franklin Chapel website media selected for its purpose:

- Welcome: church fellowship video
- Starting Soon and Five Minute Countdown share 47 different photos. Both open
  with a recent image from [Franklin Chapel on Facebook](https://www.facebook.com/franklinchapelnc/photos/).
  Each pass mixes 19 December photos with 28 from the existing gallery, then
  reshuffles after 6 minutes and 16 seconds. Each image stays for eight seconds.
  The Facebook photos are saved in `assets/facebook/` by photo ID so playback
  does not depend on Facebook access.
- Scripture: the Word being shared in the sanctuary
- Announcements: church family video with three automatically updated events
- Offering: a current ministry and recognition moment
- Be Right Back: pastor video
- Service Ending: official First Family portrait with a custom purple gradient

Live Worship keeps the camera feed transparent with the church name at the
upper left and a white FC mark at the lower right. The mark has a soft shadow
and floats gently unless reduced motion is enabled.

The five-minute countdown starts at `05:00` whenever its browser source loads,
uses the randomized 2026 photo rotation, displays a randomly selected Bible
verse beneath the timer, and holds at `WORSHIP BEGINS NOW`.

The Announcements scene reads the next three events from Franklin Chapel’s public
event feed when it opens and refreshes every 15 minutes. If the internet or website
is unavailable, three built-in event cards remain visible.

For **04A Camera Announcements**, place `04a-camera-announcements.html` above the
camera and frame the presenter in the left 60%. The right panel shows one full
flyer every eight seconds. A lower third across the bottom of the frame shows the
date, event, time and location alongside a fixed calendar QR code. It refreshes
the church feed every 15 minutes and shows Sunday worship details if no current
events are available. The gallery adds `?preview=1` for a sample camera photo.
Leave that parameter off in OBS.

The Narrated Announcement Reel uses the nine current event graphics in date order,
with timed voiceovers, continuous background music, and automatic music ducking.
Its full-size browser preview includes a **START AUDIO** button when autoplay is blocked.

The Offering scene displays Website, Cash App, PayPal, and Givelify with local,
scannable QR codes containing the official giving links listed on the church website.

The transparent Giving Overlay is designed for use above the live camera. It lists
Cash App (`$FRANKLINCHAPELNC`), PayPal (`PAYPAL.ME/FRANKLINCHAPEL`), and online
giving (`FRANKLINCHAPEL.ORG/GIVE`) in a modern animated lower-third.

## Add to Streamlabs

1. Add a **Browser Source**.
2. Enable **Local file** and choose the numbered scene file you want.
3. Set the source to 1920 × 1080.
4. Add one Browser Source to each matching Streamlabs scene.

## Installation guides

- Main theme update: `MAIN-OBS-UPDATE-GUIDE.html`
- One Night of Revival: `revival-obs-pack/INSTALL-GUIDE.html`

## Scenes

- `00-welcome.html`
- `01-starting-soon.html`
- `11-five-minute-countdown.html`
- `02-live-worship.html`
- `03-scripture.html`
- `04-announcements.html`
- `04a-camera-announcements.html`
- `04c-announcement-reel.html`
- `05-offering.html`
- `05a-giving-overlay.html`
- `06-be-right-back.html`
- `07-service-ending.html`
- `08-pastor-lower-third.html`
- `09-sermon-lower-third.html`
- `10-scripture-lower-third.html`

For the **Live Worship** scene, place this browser source above the camera source. Its central area is transparent.

The three lower-third files are transparent and animated. Add them above the live camera source, then show or hide them as needed during worship.

The lower thirds use the supplied white Franklin Chapel church mark in `assets/franklin-lower-third-mark.png`.

## OBS six-preset controller

The `obs-tool` folder contains an OBS Custom Browser Dock that manages six lower-third presets from one panel. See `obs-tool/README.md` for setup.

To change the speaker, sermon title, scripture text, or reference, open the matching numbered HTML file in a text editor and replace the placeholder text in its `src=` line.

## Pastor Appreciation Sunday — October 25, 2026

The new `pastor-appreciation-obs-pack` contains 18 matching purple/silver scenes, a native OBS import, camera overlays, both guest-speaker titles, countdown, giving graphics, and the fixed five-item Sunday reel.

- Preview: `pastor-appreciation-obs-pack/index.html`
- Guide: `pastor-appreciation-obs-pack/START-HERE.html`
- Import: `pastor-appreciation-obs-pack/obs-scene-collection/Pastor-Appreciation-OBS.json`
