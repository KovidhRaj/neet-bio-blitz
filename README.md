# 🧬 NEET Bio Blitz

AI-powered NEET UG Biology quiz app with NCERT-based questions, two bunny companions (Sally & Koko), and a clean blue-white interface.

![Stack](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![Stack](https://img.shields.io/badge/Express-4-000?logo=express) ![Stack](https://img.shields.io/badge/Claude_API-Sonnet_4-D4A574?logo=anthropic) ![Stack](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)

## Features

- **31 NCERT chapters** — Class 11 + Class 12 Biology
- **AI-generated MCQs** — fresh questions every quiz, never repeated
- **NEET question patterns** — Standard, Assertion-Reasoning, Match-the-Following, Count-Based, Identify Correct/Incorrect
- **Medium-to-Tough difficulty** — competitive NEET level, not rote memorization
- **Sally** (white bunny) — quiz master who asks questions and calls you "Doc"
- **Koko** (brown bunny with glasses) — hint buddy who points to NCERT topics without spoiling
- **NEET-style scoring** — +4 correct, -1 incorrect, chapter-wise weakness analysis
- **No login required** — open and play

## Quick Start (Development)

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/neet-bio-blitz.git
cd neet-bio-blitz

# Set up environment
cp .env.example .env
# Edit .env and add your Anthropic API key

# Install dependencies
npm install

# Run dev server (Express + Vite concurrently)
npm run dev
```

App runs at `http://localhost:5173` with API proxied to port 3069.

## Deploy with Docker

```bash
# Build and run
cp .env.example .env
# Edit .env with your API key

docker compose up -d --build

# Verify
docker logs neet-bio-blitz
curl http://localhost:3069/api/health
```

App is served at `http://localhost:3069`.

## Nginx Reverse Proxy (for custom domain)

Add to your Nginx config:

```nginx
server {
    listen 80;
    server_name quiz.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3069;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then enable SSL with Certbot:

```bash
sudo certbot --nginx -d quiz.yourdomain.com
```

## Project Structure

```
neet-bio-blitz/
├── server.js              # Express API (question generation + static serve)
├── vite.config.js         # Vite dev config with API proxy
├── Dockerfile             # Multi-stage production build
├── docker-compose.yml     # One-command deployment
├── src/
│   ├── App.jsx            # Page router
│   ├── data.js            # Chapter lists
│   ├── components/
│   │   ├── Bunnies.jsx    # Sally & Koko SVG components
│   │   └── UI.jsx         # SpeechBubble, TypingDots, badges
│   ├── pages/
│   │   ├── WelcomePage.jsx
│   │   ├── ChapterSelectPage.jsx
│   │   ├── QuizPage.jsx
│   │   └── ResultsPage.jsx
│   └── styles/
│       └── global.css     # Blue-white theme, animations
└── index.html             # Entry point
```

## How Question Generation Works

The Express backend sends a carefully crafted prompt to Claude Sonnet 4 that:

1. **Enforces NCERT terminology** — uses exact textbook terms (Oxysomes, Casparian strip, etc.)
2. **Mixes question types** — rotates between standard MCQs, assertion-reasoning, match-the-following, count-based, and identify-correct/incorrect formats
3. **Creates plausible distractors** — wrong options are common NCERT misconceptions, not obviously wrong
4. **Generates NCERT-referenced hints** — Koko's hints point to specific chapters/sections without revealing answers
5. **Includes detailed explanations** — each answer explanation cites the relevant NCERT concept

Questions are generated fresh every quiz — your friend will never see the same set twice.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Claude API key |
| `PORT` | No | Server port (default: 3069) |

## License

MIT
