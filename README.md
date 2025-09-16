# ttChow

## Firebase Setup

Create a `.env.local` at the project root with the following keys:

```
# Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Admin SDK (Server only)
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Admin bootstrap
ADMIN_SETUP_SECRET=
```

Note: Ensure the private key keeps `\n` newlines as escaped sequences.

## Supabase Storage Setup (for images)
- Create a Supabase project (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- Create a public bucket, e.g. `images`.
- Add to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPABASE_BUCKET=images
```
- The app will upload to paths like `vendors/...` or `vendors/{vendorId}/menu/...` and use the public URL.

## Admin: Create Vendor Accounts
- The API `POST /api/admin/createVendor` creates the Firebase Auth user (if needed), assigns role `vendor`, creates Firestore docs in `users` and `vendors`, and returns a password reset link for the email provided.
- You can present the reset link to the admin to share with the vendor.

## Image Uploads
- Vendor and Menu item dialogs use Supabase Storage now via `uploadImageFile`.

Run dev:

```
npm install
npm run dev
```