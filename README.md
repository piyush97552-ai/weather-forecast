# Skycast – Weather Forecast Website

A simple weather site built with plain HTML, CSS and JavaScript. No build step and no API key needed.

**Features:** city search, "My location" button, current conditions, 24-hour and 7-day forecast, °C/°F toggle, and a background that changes with the weather.

<img width="1920" height="1080" alt="Screenshot 2026-12-02 173607" src="https://github.com/user-attachments/assets/39e04e6a-2e0c-4aad-b94a-f35a441734f6" />


**Data:** [Open-Meteo](https://open-meteo.com) (free for non-commercial use).
<img width="1920" height="1080" alt="Screenshot 2026-12-02 174334" src="https://github.com/user-attachments/assets/b2768591-d0ac-4e1c-aed5-ce0f0ad6b638" />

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
