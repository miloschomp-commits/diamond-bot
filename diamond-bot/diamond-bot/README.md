# Diamond Bot

A full-featured Discord economy bot.

## Deploying to Railway

1. Push this folder to a new GitHub repository
2. Go to [railway.app](https://railway.app) and create a new project
3. Click **Deploy from GitHub repo** and select your repository
4. Go to **Variables** and add:
   - `DISCORD_BOT_TOKEN` — your bot token from the Discord Developer Portal
   - `SESSION_SECRET` — any random string (e.g. `abc123xyz`)
5. Railway will automatically build and start the bot

## Running Locally

```bash
npm install
cp .env.example .env
# Edit .env with your bot token
npm start
```
