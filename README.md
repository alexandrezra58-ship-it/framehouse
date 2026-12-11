# Frame House

Website for Frame House: shop, cart, sign in / sign up (Firebase) and a bargaining chat.

## 1. Upload to GitHub
In your repository: **Add file > Upload files**, select all the files, then **Commit changes**.
Files with the same names are replaced, so download a copy of your old site first.
GitHub Pages: **Settings > Pages > Deploy from a branch > main / (root)**.

## 2. Connect Firebase
1. In the Firebase console, open your project (or create one) and add a **Web app**.
2. Copy its values into `firebase-config.js`. If your old site already has them, reuse those.
3. **Authentication > Sign-in method**: enable **Email/Password** and **Google**.
4. **Authentication > Settings > Authorized domains**: add `alexandrezra58-ship-it.github.io`.
5. **Firestore Database**: create it, open **Rules**, paste in `firestore.rules`, then **Publish**.
   If you already have rules for other data, merge them instead of replacing them.

## 3. See orders and offers
Firebase console > Firestore Database > `orders` and `offers`.
You are not notified automatically, so check them daily.

## Notes
- Edit prices and products in `products.js`.
- The chat replies automatically (accepts offers from 90% of the price). Anyone who views the
  site code can see this, and the site does not enforce agreed prices, so confirm every price yourself.
- The product pictures were cut from a screenshot and are low quality. Replace them with your
  original photos using the same file names.
