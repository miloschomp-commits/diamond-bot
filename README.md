# Diamond Bot

The Discord bot for the Diamond Hunt server: economy and gambling, mining,
trivia, giveaways, moderation, raid protection, applications, and the ✅ rules
message. Written in TypeScript with discord.js 14.

It runs 24/7 on **bot-hosting.net** (free plan). The host pulls the code from
this GitHub repo every time the bot restarts.

---

## ⚠️ Every 4 days: renew the free plan

If you forget, the bot goes offline. After 3 more days it gets **deleted**.

1. Go to <https://bot-hosting.net/dash/billings>
2. Click **Renew free plan**, do the bot check, then click **Renew for 4 days**

The button only works once 3 days or less are left. They also email you a day
before anything happens.

---

## Restart the bot

bot-hosting.net → your deployment → **Console** → **Restart**.

## Change the bot's code

1. Change the files on GitHub, either in the browser (open a file, click the ✏️
   pencil, then **Commit changes**) or from your PC.
2. On bot-hosting.net, click **Restart**. On restart it downloads the newest
   code from GitHub and runs `npm install` by itself.
3. Look at the **Console**. You should see `Bot is online as ...`. A red error
   means something in your change is broken. Undo it on GitHub and restart.

## Change the bot token

If the token leaks, or you click "Reset Token" in the Discord Developer Portal:
bot-hosting.net → **Environment** → edit `DISCORD_BOT_TOKEN` → paste the new
token → Save. The bot restarts by itself.

**Never** put the token in a file on GitHub. This repo is public.

## Where the saved data is

Balances, applications, giveaways, warnings and settings are saved in the
`data/` folder **on the host** (bot-hosting.net → **Files** → `data`). It is not
on GitHub on purpose, and updating the code never touches it. To back it up,
use the folder's **Actions** menu, then download it as a ZIP.

---

## First-time setup on bot-hosting.net

1. Sign in at <https://bot-hosting.net/login> (the **Continue with Discord**
   button is easiest).
2. Click **New deployment** → **Application** → **GitHub**.
3. Paste `https://github.com/miloschomp-commits/diamond-bot`, branch `main`,
   and keep **Pull automatically at every restart** ticked.
4. Runtime: **Node.js**, version **24** (anything 20 or newer works).
5. Leave **Entry file** as `index.js` and the start command as **Default**.
6. Go to **Environment** → **Add variable**: Key `DISCORD_BOT_TOKEN`, Value =
   your bot token, tick **Secret**, then Save.
7. Start the bot and check the **Console** for `Bot is online as ...`.
8. Stop the old copy on Replit, so two copies of the bot aren't running at once.

## Running it on your own PC (optional)

You need Node.js 20 or newer from <https://nodejs.org>. Then:

```
npm install
copy .env.example .env
```

Put your token in `.env` after `DISCORD_BOT_TOKEN=`, then run `npm start`.
Stop the hosted copy first, because one token can only run one bot properly.

`npm run check` checks the code for mistakes without starting the bot.

---

## Admin commands worth knowing

- `/helpadmin`: shows every command.
- `/security-setup raid-mode`: what happens when lots of people join at once.
  The default is **alert mods only**, so a wave of real new players never
  locks the server. Choose **lock** if you'd rather lock all channels.
- `/security-setup show`: shows the current security settings.
- `/send-verify`: posts the rules message in the channel you choose (or the
  current one). Reacting ✅ gives **Member** and removes **Newbie**. Removing
  the ✅ takes Member away again. Only the newest rules message counts.
