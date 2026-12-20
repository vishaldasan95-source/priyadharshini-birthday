# A Little Universe Called Priyadharshini

A romantic, interactive, English-only birthday surprise website built with Python Flask, HTML5, CSS3, and Vanilla JavaScript.

## Project Structure

```
birthday-website/
    app.py
    requirements.txt
    Procfile
    render.yaml
    .python-version
    .gitignore
    README.md
    templates/
        index.html
    static/
        css/
            style.css
        js/
            script.js
        images/
            hero-universe.jpg
            finale-sky.jpg
        audio/
            romantic-melody.wav
            envelope-open.wav
            celebration-chime.wav
```

## Run Locally

```bash
cd birthday-website
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000` in your browser.

## Features

- **Cinematic Introduction** — Swirling nebula backdrop, twinkling stars, falling rose petals, glowing entrance CTA.
- **Interactive Birthday Cake** — Click individual candles or the celebration button to blow them out with curling smoke, confetti, sparkles, rising hearts, and chime SFX.
- **Animated Envelope & Heartfelt Letter** — 3D-feel wax-sealed envelope that unseals with a soft sound effect and reveals the complete birthday letter.
- **Forever in My Heart Sanctuary** — Poetic English-only second love message with an interactive floating heart sender.
- **Things I Love About You** — Seven interactive 3D-tilt glassmorphism cards with pointer-tracked glow.
- **A Special Apology** — Sincere apology sanctuary with promise badges and an interactive fresh-start response.
- **Golden Fireworks Finale** — Live canvas fireworks, glowing birthday cake, rose-petal backdrop, and replay controls.
- **Original Romantic Audio** — User-initiated background music loop with animated ON/OFF toggle and soft interaction sound effects.

## Deploy on Render (Free Web Service)

This repository includes `requirements.txt`, `Procfile`, `render.yaml`, and `.python-version` (`3.11.9`).

- **Service name:** `priyadharshini-birthday`
- **Runtime:** Python 3
- **Build command:** `pip install -r requirements.txt`
- **Start command:** `gunicorn app:app --bind 0.0.0.0:$PORT`
- **Health check path:** `/health`
- **Environment variables:**
  - `FLASK_DEBUG=false`
  - `PYTHON_VERSION=3.11.9`

> **Note:** On Render's Free plan, the service may spin down after 15 minutes of inactivity and take ~30–60 seconds to wake up on the next visit.

## Updating the Website Later

After making any edits locally:

```bash
git add .
git commit -m "Update birthday website"
git push origin main
```

Render will automatically rebuild and redeploy the live site whenever changes are pushed to `main`.
