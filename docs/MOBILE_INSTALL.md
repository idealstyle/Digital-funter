# IDEAL SOURCE on a Mobile Phone

The frontend includes responsive layouts and a web-app manifest. Once the website is deployed to an HTTPS address, you can install it to your phone's home screen.

## Android (Chrome)
1. Open the deployed IDEAL SOURCE website in Chrome.
2. Tap the three-dot menu (⋮).
3. Choose **Install app** or **Add to Home screen**.
4. Confirm. The app shortcut opens in a standalone app-like window.

## iPhone (Safari)
1. Open the deployed HTTPS website in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen**.
4. Tap **Add**.

## Important
- This repository change makes the frontend responsive/installable; it does not itself host the website.
- The app needs a reachable backend API. The default API URL is localhost, which refers to the phone itself when accessed on a phone. For a hosted frontend, configure `NEXT_PUBLIC_API_BASE_URL` to the public HTTPS API URL and redeploy.
- Keep the API HTTPS and do not expose credentials in frontend environment variables.
- This is an early-stage MVP; installability and app behavior should be checked after deploying.
