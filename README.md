# Royal_Court

Katha Court is a mobile-friendly story catalogue and browser-based dubbing studio. It includes 43 YouTube links from four channels and an original short, *The Yawn Tax*, in Bengali, Hindi and English.

## Run locally

From the repository root, run `python3 -m http.server 8080 --directory docs` and open [the local website](http://localhost:8080/). Use a web server so the browser can load the JSON catalogue.

## Publish later

When ready, open **Settings → Pages**. Select **Deploy from a branch**, choose **main** and **/docs**, then save. The website uses relative paths and requires no build step.

## Files and media

- `docs/index.html` contains the layout and styling. `docs/app.js` handles search, filters, the video player and the local studio.
- Each `docs/list.json` row holds the YouTube video ID, display title, duration, channel, language and source title. The catalogue links to other channels. Their videos are not included.
- `docs/bn.mp4`, `docs/hi.mp4` and `docs/en.mp4` are synthetic voice previews. See [voice model cards](credits/). Check the relevant permissions before commercial use.
- The studio replaces a video's audio with a translated track supplied by the user. It does not translate automatically. Use material you have permission to adapt. Keep the browser active until export finishes. Supported browsers export MP4 or WebM.

