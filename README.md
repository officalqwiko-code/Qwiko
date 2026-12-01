# Qwiko (Stage 2: accounts and roles)

Sign-up, login and password reset with Firebase. Roles: customer, business owner (staff and admin are set by you).

## Run on your computer
1. Install Node.js (nodejs.org, LTS version).
2. In this folder run: `npm install` then `npm run dev`.

## Deploy free on Vercel
1. Upload this folder to a new GitHub repository.
2. On vercel.com choose Add New, then Project, import the repository, and press Deploy.
3. IMPORTANT: copy your Vercel address (for example qwiko.vercel.app). In Firebase go to Authentication, Settings, Authorized domains, Add domain, and paste it. Without this, login will fail.

## Make yourself admin (once)
Sign up in the app first. Then in Firebase open Firestore, users, your document, and change the `role` field to `admin`.

## Security
`firestore.rules` is already published in your Firebase project. Do not put secret keys in this code. Razorpay secrets come later and live only on the server.
