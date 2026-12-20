"""A Little Universe Called Priyadharshini — Flask Application."""

import os
from flask import Flask, render_template, jsonify

app = Flask(__name__)

# Romantic birthday metadata (English only)
SITE_DATA = {
    "title": "A Little Universe Called Priyadharshini",
    "recipient": "Priyadharshini",
    "intro_lead": "Someone Special Was Born Today...",
    "intro_headline": "Happy Birthday, Priyadharshini",
    "intro_subtitle": (
        "Today isn't just your birthday. It's a celebration of the beautiful "
        "soul who makes my world special."
    ),
    "love_cards": [
        {
            "id": "smile",
            "title": "Your Beautiful Smile",
            "subtitle": "Pure morning light",
            "message": (
                "The instant warmth that turns even my heaviest days into "
                "something bright, calm, and effortlessly beautiful."
            ),
            "icon": "smile",
        },
        {
            "id": "anger",
            "title": "Your Cute Anger",
            "subtitle": "Secretly my favourite sight",
            "message": (
                "The way you scrunch your face and pretend to be upset—it is "
                "somehow the most adorable thing in the entire world."
            ),
            "icon": "spark",
        },
        {
            "id": "arguments",
            "title": "Your Little Arguments",
            "subtitle": "Our playful rhythm",
            "message": (
                "Our silly debates, playful teasing, and dramatic pauses that "
                "always remind me how alive, close, and real we are."
            ),
            "icon": "chat",
        },
        {
            "id": "kindness",
            "title": "Your Kindness",
            "subtitle": "Grace in quiet moments",
            "message": (
                "The gentle warmth you carry and the quiet compassion you show "
                "to everyone lucky enough to cross your path."
            ),
            "icon": "petal",
        },
        {
            "id": "heart",
            "title": "Your Beautiful Heart",
            "subtitle": "Rare and irreplaceable",
            "message": (
                "Pure, genuine, and deeply caring—a heart that feels every "
                "moment fully and makes the world softer just by being in it."
            ),
            "icon": "heart",
        },
        {
            "id": "happiness",
            "title": "The Happiness You Bring Into My Life",
            "subtitle": "My quiet magic",
            "message": (
                "The laughter, comfort, and unexpected peace you bring simply "
                "by walking into my thoughts every single day."
            ),
            "icon": "star",
        },
        {
            "id": "you",
            "title": "Simply, YOU",
            "subtitle": "My favourite universe",
            "message": (
                "Not a single list could ever capture it all. Everything you "
                "are, exactly as you are, is more than enough for me."
            ),
            "icon": "crown",
        },
    ],
    "promises": [
        {
            "title": "Listen Deeper",
            "detail": "To hear what your heart means, not just the words spoken in a hard moment.",
        },
        {
            "title": "Speak With Care",
            "detail": "To choose patience and kindness even when emotions run high.",
        },
        {
            "title": "Always Respect You",
            "detail": "To cherish your feelings and never let pride stand above what we share.",
        },
    ],
}


@app.route("/")
def index():
    """Render the main romantic birthday surprise experience."""
    return render_template("index.html", site=SITE_DATA)


@app.route("/health")
def health():
    """Lightweight health check endpoint for deployment."""
    return jsonify({"status": "ok", "app": SITE_DATA["title"]}), 200


@app.after_request
def add_headers(response):
    """Add sensible cache and security headers."""
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
