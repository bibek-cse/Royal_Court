# Royal_Court

Katha Court is a mobile-friendly cartoon player with three original animated shorts, 43 YouTube catalogue entries from four channels and a browser-based dubbing studio.

## Watch or download

Tap **The Yawn Tax**, **The Mango Thief** or **The Fastest Boat**. Choose বাংলা, हिन्दी or English to change the voice and on-screen dialogue. The player remembers the language on this device and switches at approximately the same percentage of the story.

Playback uses Full HD. Choose **Full HD (1920 × 1080)** or **Mobile (1024 × 576)** before downloading the MP4. All 18 files are in [docs/media](docs/media). They contain H.264 video and AAC audio. The animations feature original dialogue, a crowned Katha Court credit and synthetic voices. Review the [voice model cards](credits/) before commercial use. Some cards list noncommercial training datasets. Commercial rights have not been verified.

## YouTube catalogue

Search by title or channel and filter by language. Each entry opens an embedded YouTube player with an external link in case embedding is restricted. The available language buttons reflect linked editions in the catalogue, including the Hindi and Bengali editions of Ghatkali. The site does not copy, translate or download YouTube videos. Each row of [list.json](docs/list.json) stores a video ID, display title, duration, channel, language and source title.

## Dub studio

Supply your own video and a complete translated audio recording, including any music, within two seconds of the video duration. The browser replaces the soundtrack and adds your chosen channel credit. Keep the tab active while it records. MP4 or WebM availability depends on your browser. Use material you have permission to adapt and distribute.

## Development and hosting

Run `python3 -m http.server 8080 --directory docs` and open [the local site](http://localhost:8080/). No build step is needed. For GitHub Pages choose **Settings → Pages → Deploy from a branch → main → /docs**.
