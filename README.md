# ASCII Portrait Studio

A mobile-responsive, browser-based photo-to-ASCII converter. Choose a photo from your device, adjust the character rendering, and export your portrait as plain text or PNG.

**No account, server upload, or build step is required.** Image conversion runs locally in the browser.

## Features

- Select JPG, PNG, or WEBP images from a phone gallery or desktop.
- Drag and drop images on desktop.
- Preview the selected image before conversion.
- Convert photos into monospaced ASCII portraits.
- Adjust output width, contrast, and brightness.
- Choose Classic, Dense, Minimal, or Block character sets.
- Invert image tones.
- Copy the generated ASCII text.
- Download the result as `.txt` or `.png`.
- Light and dark themes.
- Responsive layout for mobile, tablet, and desktop.
- Client-side processing: the selected image is not sent to a server.

## Run locally

This is a static web app and does not require Node.js or a package manager.

1. Clone the repository:
   ```bash
   git clone https://github.com/sanjay-devo/ASCII-PORTRAIT-CLI.git
   cd ASCII-PORTRAIT-CLI
   ```
2. Open `index.html` in a modern browser.

For a local development server, you can use Python:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## How to use

1. Open the app in your browser.
2. Tap **Choose image** (or drag a file into the upload area on desktop).
3. Select a JPG, PNG, or WEBP image up to 15 MB.
4. Set the output width, contrast, brightness, character set, and tone inversion.
5. Tap **Convert to ASCII**.
6. Copy the result or download it as TXT or PNG.

## Controls

| Control | Description |
| --- | --- |
| Output width | Sets the number of ASCII columns (40–180). |
| Contrast | Changes the separation between light and dark areas. |
| Brightness | Adjusts the overall image brightness. |
| Character set | Selects the character palette used to represent luminance. |
| Invert tones | Reverses the light-to-dark mapping. |

## Project structure

```text
ASCII-PORTRAIT-CLI/
├── index.html   # Accessible app structure and controls
├── styles.css   # Responsive monochrome UI and themes
├── app.js       # Image loading, ASCII conversion, and exports
└── README.md    # Project documentation
```

## Technology

- HTML5
- CSS3 (responsive layout, custom properties, light/dark theme)
- Vanilla JavaScript
- Browser File API, Canvas API, Clipboard API, and Blob downloads

No external runtime dependencies are used.

## Privacy and limitations

- Image pixels are read and processed locally using the browser Canvas API.
- The app does not upload selected photos to a remote service.
- Images larger than 15 MB and formats other than JPG, PNG, and WEBP are rejected.
- PNG export renders the generated text using a fixed monochrome style.
- Clipboard access may require HTTPS or localhost in some browsers.
- Very large output widths can take longer on low-powered mobile devices.

## License

No license file is currently included in this repository. Unless a license is added by the project owner, the source remains subject to the default copyright rules; do not assume it is open-source licensed.

## Contributing

Issues and pull requests are welcome. Please describe the browser/device tested and include reproduction steps for bugs.
