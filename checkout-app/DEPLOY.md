# Free preview on Render and Upstash

The root `render.yaml` uses Render Free compute. Upstash Redis stores products, categories and orders outside the web service so they survive restarts. The local app still uses files when Upstash is not configured.

## Steps

1. Upload the updated `render.yaml` and `checkout-app` folder to the repository root. Exclude `checkout-app/data` and `node_modules`.
2. Create a Free Redis database at https://console.upstash.com/. Copy its REST URL and REST token from the database's REST connection details.
3. In Render, create a Blueprint from the GitHub repository. Enter the URL and token when prompted for `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. Open the Render URL for the shop and append `/seller` for the seller workspace.

If you already created the Render service, update its environment variables and ensure the compute plan is Free. Remove any previously configured paid disk before expecting a free deployment. Review the proposed resources before applying changes.

## Limitations

Free Render services sleep after inactivity and have usage limits. Seller orders refresh every 30 seconds while the tab is visible. Upstash has its own free-tier limits. The storage starts empty.

The seller workspace currently has no sign-in or access restrictions. Use fictional information for previews only. This app is not ready to accept real customer orders publicly.

# Netlify deployment

The repository root contains `netlify.toml`. It builds from `checkout-app`, publishes its `public` folder and routes API requests through `checkout-app/netlify/functions/app.mjs`.

1. Commit the latest project files to GitHub, including `netlify.toml`, `checkout-app/netlify/functions/app.mjs`, `checkout-app/server.mjs` and `checkout-app/public/seller.js`.
2. Create a free Upstash Redis database. In Netlify, import the GitHub repository.
3. In Netlify project environment variables, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` using the database's REST connection values. Deploy again after adding them.
4. Open the Netlify URL for the shop and append `/seller` for the seller workspace.

Never upload the local `data` directory or paste the token into source files. Without Upstash configured, serverless instances cannot retain orders or products reliably.

The app has no seller sign-in or access restrictions. Use fictional data for previews only until the app is ready for real customer information. Netlify and Upstash free plans have usage limits.

## Seller Telegram alerts

1. In Telegram, message @BotFather with /newbot and follow the prompts. Keep the bot token private.
2. Open your new bot and press Start.
3. From the local checkout-app directory, run the following PowerShell commands to find your private chat ID.

```powershell
$env:TELEGRAM_BOT_TOKEN = Read-Host "Paste your bot token"
node scripts/telegram-chat-id.mjs
Remove-Item Env:TELEGRAM_BOT_TOKEN
```

4. In Netlify's production Functions environment variables, set `TELEGRAM_BOT_TOKEN` to the bot token and `TELEGRAM_CHAT_ID` to the printed chat ID.
5. Redeploy. Place a fictional test order to check the alert.

The message contains the order reference only. A failed Telegram request does not discard the saved order. Failures are logged and are not automatically retried.
