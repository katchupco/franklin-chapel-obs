# Franklin Chapel GitHub-Hosted OBS Controls

No local server is required.

## Custom Browser Docks

- Lower thirds:
  `https://katchupco.github.io/franklin-chapel-obs/obs-tool/control-panel.html`
- Scripture:
  `https://katchupco.github.io/franklin-chapel-obs/obs-tool/scripture-control.html`

## Operating the Noir docks

**Lower Thirds** — Select a preset name to edit its local draft and preview it.
The switch beside a name starts or stops that preset immediately. **Show lower
third** starts the selected preset for 15 seconds every minute. To change text
that is already looping, choose **Update on air**. **Hide all** stops the
lower-third loop without affecting the Bible verse dock.

**Scripture** — Choose a translation and book, then enter a verse or range
such as `3:16-18`. Use **Find scripture** to check the text before choosing
**Show scripture**. While on air, **Find and show** replaces the passage
immediately after a successful lookup. Use **Previous** and **Next** or let
auto-advance cycle through a range. **Hide** takes the verse off air.

## Browser Sources

- Lower-third overlay:
  `https://katchupco.github.io/franklin-chapel-obs/obs-tool/on-air-overlay.html`
- Scripture overlay:
  `https://katchupco.github.io/franklin-chapel-obs/obs-tool/scripture-overlay.html`
- Full-screen Scripture:
  `https://katchupco.github.io/franklin-chapel-obs/03-scripture.html`

Set every overlay Browser Source to **1920 × 1080**, leave **Local file**
unchecked, and keep overlays above the live camera.

All control and overlay pages use the same GitHub origin, allowing the docks to
communicate with the on-screen sources and restore the most recent state.


## Scripture lower third

In the lower-third dock, keep **Kicker** set to `SCRIPTURE`, enter the reference
in **Reference** and the verse in **Verse text**. This selects the wider
Scene 10 layout. The FC corner mark fades out while this preset is on air and
returns when the panel clears. The separate center Scripture overlay is unchanged.
