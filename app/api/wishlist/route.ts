import { NextRequest, NextResponse } from 'next/server'
import { adminAuth, adminDb, isAdminInitialized, getInitError } from '@/lib/firebase/admin'
import { mergeWishlistItems, normalizeWishlistItem, type WishlistItem } from '@/lib/wishlist'

export const dynamic = 'force-dynamic'

async function getPhone(request: NextRequest) {
  if (!isAdminInitialized() || !adminAuth || !adminDb) return { error: getInitError()?.message || 'Unavailable' }
  const authHeader = request.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) return { error: 'Unauthorized' }
  try {
    const decoded = await adminAuth.verifyIdToken(authHeader.slice('Bearer '.length))
    const phone = decoded.phone_number as string | undefined
    if (!phone) return { error: 'Phone required' }
    return { phone }
  } catch {
    return { error: 'Unauthorized' }
  }
}

function readItems(data: { wishlist?: unknown } | undefined): WishlistItem[] {
  const raw = data?.wishlist
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeWishlistItem).filter((item): item is WishlistItem => item !== null)
}

export async function GET(request: NextRequest) {
  const auth = await getPhone(request)
  if ('error' in auth || !auth.phone || !adminDb) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 })
  }
  const doc = await adminDb.collection('users').doc(auth.phone).get()
  return NextResponse.json({ items: readItems(doc.data()) })
}

export async function PUT(request: NextRequest) {
  const auth = await getPhone(request)
  if ('error' in auth || !auth.phone || !adminDb) {
    return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 })
  }
  const body = await request.json().catch(() => ({}))
  const incoming = Array.isArray(body.items)
    ? (body.items as unknown[])
        .map(normalizeWishlistItem)
        .filter((item): item is WishlistItem => item !== null)
    : []
  const userRef = adminDb.collection('users').doc(auth.phone)
  const existing = await userRef.get()
  const merged = mergeWishlistItems(incoming, readItems(existing.data()))
  await userRef.set(
    {
      phone: auth.phone,
      wishlist: merged,
      updatedAt: new Date(),
      createdAt: existing.data()?.createdAt ?? new Date(),
    },
    { merge: true }
  )
  return NextResponse.json({ items: merged })
}
