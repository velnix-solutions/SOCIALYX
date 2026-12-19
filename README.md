# SOCIALYX

SOCIALYX is a React and TypeScript workspace for social media planning, brand management, content creation, publishing calendars, and team collaboration.

The application uses:

- React 19 and TypeScript
- Vite 8
- Firebase Authentication and Cloud Firestore
- Express for the application server
- Tailwind CSS
- Gemini API integration for AI-assisted features

## Requirements

- Node.js 22.12 or newer; Node.js 24.12 or newer is recommended for the current Firebase packages
- npm 10 or newer
- A Firebase project with Authentication and Cloud Firestore enabled
- A Gemini API key for AI features (optional)

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file:

   Windows:

   ```bash
   copy .env.example .env
   ```

   macOS or Linux:

   ```bash
   cp .env.example .env
   ```

3. Add your Firebase configuration and optional Gemini key to `.env`.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open:

   ```text
   http://localhost:3000
   ```

## Environment variables

The application reads the following variables from `.env`.

### Firebase

Copy the values from **Firebase Console → Project settings → General → Your apps**.

```env
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_APP_ID="your-web-app-id"
VITE_FIREBASE_API_KEY="your-firebase-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project-id.firebaseapp.com"
VITE_FIREBASE_FIRESTORE_DATABASE_ID="(default)"
VITE_FIREBASE_STORAGE_BUCKET="your-project-id.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-messaging-sender-id"
VITE_FIREBASE_MEASUREMENT_ID=""
```

The Firebase web API key is included in the browser bundle by design. Protect data with Firebase Authentication, Firestore rules, and authorized domains.

### Application and Gemini

```env
APP_URL="http://localhost:3000"
GEMINI_API_KEY="your-gemini-api-key"
```

- `APP_URL` is deployment metadata and is not currently referenced by the application code.
- `GEMINI_API_KEY` is optional. AI features remain unavailable when this value is absent or still set to `MY_GEMINI_API_KEY`.

## Firebase setup

### Authentication

In **Firebase Console → Authentication → Sign-in method**:

1. Enable **Email/Password**.
2. Enable **Google** if Google sign-in is required.

In **Authentication → Settings → Authorized domains**, add:

- `localhost` for local development
- Your Vercel domain for production
- Your custom domain, if applicable

### Firestore

Create the Firestore database configured by `VITE_FIREBASE_FIRESTORE_DATABASE_ID`.

The repository includes [firestore.rules](./firestore.rules). Publish these rules to the same database in Firebase Console:

1. Open **Firestore Database**.
2. Select the configured database.
3. Open **Rules**.
4. Paste the contents of `firestore.rules`.
5. Click **Publish**.

The repository also includes [firebase.json](./firebase.json) and [.firebaserc](./.firebaserc) for Firebase CLI deployments.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server at `http://localhost:3000` |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run TypeScript validation |
| `npm start` | Run the Express server; set `NODE_ENV=production` to serve `dist/` |

## Production build

Create and verify the production build:

```bash
npm run build
set NODE_ENV=production
npm start
```

The production server uses `dist/` and listens on `http://localhost:3000`.

Set `PORT` to use another port:

```bash
set PORT=3001
npm start
```

On macOS or Linux:

```bash
NODE_ENV=production PORT=3001 npm start
```

## Deploy to Vercel

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import it into Vercel.
3. Add every Firebase variable from `.env` under **Project → Settings → Environment Variables**.
4. Set `APP_URL` to the deployed URL, without a trailing slash.
5. Add `GEMINI_API_KEY` if AI features are required.
6. Deploy the project.

After deployment:

- Add the Vercel domain to Firebase **Authorized domains**.
- Confirm the Firebase project and database values match the deployed environment.
- Publish the Firestore rules to the configured database.

## Troubleshooting

### `auth/unauthorized-domain`

Add the current hostname to **Firebase Authentication → Settings → Authorized domains**.

For local development, add `localhost`. For Vercel, add the deployed `*.vercel.app` domain.

### Email verification message does not arrive

- Check Spam, Promotions, and All Mail.
- Confirm the account exists under **Firebase Authentication → Users**.
- Confirm **Email address verification** is configured under **Authentication → Templates**.
- Use **Resend Verification Email** once and wait several minutes.

### `Missing or insufficient permissions`

The Firestore rules are denying the request. Confirm that:

- The rules in Firebase Console match `firestore.rules`.
- The rules were published to the database selected by `VITE_FIREBASE_FIRESTORE_DATABASE_ID`.
- The signed-in user has a verified email address.
- The user owns or has an active membership in the workspace being accessed.

### Dependency conflict

If npm reports an `ERESOLVE` conflict, do not use `--force`. Run:

```bash
npm install
```

The repository uses a Vite-compatible esbuild version.
