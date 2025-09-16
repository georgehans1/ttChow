import { NextRequest } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebaseAdmin';

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get('x-setup-secret');
    if (!process.env.ADMIN_SETUP_SECRET || secret !== process.env.ADMIN_SETUP_SECRET) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { email, name } = await req.json();
    if (!email) {
      return new Response(JSON.stringify({ error: 'Email is required' }), { status: 400 });
    }

    // Ensure user exists or create
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(email);
    } catch {
      userRecord = await adminAuth.createUser({ email, emailVerified: false, disabled: false, displayName: name || undefined });
    }

    // Set custom claims to admin
    await adminAuth.setCustomUserClaims(userRecord.uid, { role: 'admin' });

    // Write/merge Firestore profile doc
    await adminDb.collection('users').doc(userRecord.uid).set({
      id: userRecord.uid,
      email: userRecord.email,
      name: name || userRecord.displayName || 'Admin',
      role: 'admin',
      createdAt: new Date().toISOString(),
    }, { merge: true });

    return new Response(JSON.stringify({ ok: true, uid: userRecord.uid }), { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Internal error' }), { status: 500 });
  }
} 