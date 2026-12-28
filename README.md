# Mohan Gorai | The Underground Portfolio

Use Node 22.12 or newer. Run `npm ci` and `npm run build`, then `npx vite preview` for a local production preview. The static deployment directory is `dist`.

- `src/main.jsx` contains profile content, navigation and scroll timing.
- `src/Projects.jsx` contains three projects. The converter and study preview work locally. Only checklist selections are saved to browser storage.
- `src/scene.js` and `src/models.js` contain the tunnel, mascot, lettering, and avatar geometry. The depth readout is a visual progress indicator.
- `src/software.js` renders the animated meshes and tunnel when WebGL 2 is unavailable.
- `public/` contains the portrait, CV, project illustrations, entrance art, and icons.

The mine is an artistic environment. The miner and robot are original stylised characters. The portrait, résumé and project artwork are from Mohan’s previous portfolio.

Gyroscope uses local screen-relative tilt following a tap on a phone, with a mouse option on desktop. The Sonepur Bazari model uses 120 camera views from the original portfolio, loaded on demand. Drag, use the arrow keys, or select Auto spin. Reset also recalibrates active tilt. Run the sensor simulation tests with `node --test`.

## Music

The Sound control in `src/Sound.jsx` starts “Coalfield Dawn” on demand and pauses it at the current position. The original 32-bar loop uses synthesized instruments. The shipped MP3 needs no audio libraries or third-party services. To recreate it offline with NumPy, SciPy and FFmpeg installed, run

```sh
python3 score/coalfield.py /tmp/coalfield.wav
ffmpeg -i /tmp/coalfield.wav -c:a libmp3lame -b:a 160k -metadata title="Coalfield Dawn" -metadata album="The Underground Portfolio" -metadata genre="Electronic" -y public/audio/coalfield-dawn.mp3
```
