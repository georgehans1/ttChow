import { NextRequest } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebaseAdmin';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, location, description, orderingDeadline, image } = body;

    if (!email || !name) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
    }

    // Ensure user exists or create
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(email);
    } catch {
      userRecord = await adminAuth.createUser({ email, emailVerified: false, disabled: false });
    }

    // Assign custom claims
    await adminAuth.setCustomUserClaims(userRecord.uid, { role: 'vendor' });

    // Create or update user profile doc
    const userDocRef = adminDb.collection('users').doc(userRecord.uid);
    await userDocRef.set({
      id: userRecord.uid,
      name,
      email,
      role: 'vendor',
      phone: phone || null,
      vendorId: userRecord.uid,
      createdAt: new Date().toISOString(),
    }, { merge: true });

    // Create or update vendor doc
    const vendorDocRef = adminDb.collection('vendors').doc(userRecord.uid);
    await vendorDocRef.set({
      id: userRecord.uid,
      name,
      phone: phone || '',
      location: location || '',
      email,
      isActive: true,
      orderingDeadline: orderingDeadline || '15:00',
      createdAt: new Date().toISOString(),
      image: image || null,
      description: description || '',
      rating: null,
      preparationTime: null,
    }, { merge: true });

    // Generate password reset link for the vendor
    const resetLink = await adminAuth.generatePasswordResetLink(email);

    return new Response(JSON.stringify({ uid: userRecord.uid, resetLink }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || 'Internal error' }), { status: 500 });
  }
} 