# Skycast – Weather Forecast Website

A simple weather site built with plain HTML, CSS and JavaScript. No build step and no API key needed.

**Features:** city search, "My location" button, current conditions, 24-hour and 7-day forecast, °C/°F toggle, and a background that changes with the weather.![Uploading Screenshot 2026-12-02 173633.png…]()
![Uploading Screenshot 2026-12-02 173624.png…]()
![Uploading Screenshot 2026-12-02 173607.png…]()


**Data:** [Open-Meteo](https://open-meteo.com) (free for non-commercial use).

## Run locally

Open `index.html` in a browser, or run a local server:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Publish on GitHub Pages

1. Create a new repository on GitHub and upload these files (`index.html`, `README.md`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.
