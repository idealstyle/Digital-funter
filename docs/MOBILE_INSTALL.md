# Digital Funter on a Mobile Phone

The frontend includes responsive layouts and a web-app manifest. Once deployed at an HTTPS address, you can add it to your phone's home screen for an app-like experience.

## Android (Chrome)
1. Open the deployed Digital Funter website in Chrome.
2. Tap the three-dot menu (⋮).
3. Choose **Install app** or **Add to Home screen**.
4. Confirm. The shortcut opens in a standalone app-like window.

## iPhone (Safari)
1. Open the deployed HTTPS website in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen**.
4. Tap **Add**.

## Deployment notes
- This repository provides the application source; it does not itself host the website.
- The frontend must reach a deployed backend API. Set `NEXT_PUBLIC_API_BASE_URL` to the public HTTPS API endpoint and rebuild/redeploy the frontend.
- The browser-facing API URL is public configuration, not a secret. Never expose backend API keys in frontend variables.
- Verify installability, chat, and theme behavior on the target devices after deployment.
