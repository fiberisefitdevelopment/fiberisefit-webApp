import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const envText = fs.readFileSync(path.join(root, '.env'), 'utf8')
const match = envText.match(/FIREBASE_SERVICE_ACCOUNT_KEY='(\{[\s\S]*?\})'/)
if (!match) {
  console.error('FIREBASE_SERVICE_ACCOUNT_KEY not found in .env')
  process.exit(1)
}

const serviceAccount = JSON.parse(match[1])
if (serviceAccount.private_key) {
  serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n')
}

if (getApps().length === 0) {
  initializeApp({ credential: cert(serviceAccount) })
}

const db = getFirestore()
const reviews = JSON.parse(fs.readFileSync(path.join(root, 'data/packReviews.json'), 'utf8'))

for (const review of reviews) {
  await db.collection('productReviews').doc(review.id).set(
    {
      productSlug: review.productSlug,
      rating: review.rating,
      comment: review.comment,
      authorName: review.authorName,
      authorId: null,
      createdAt: new Date(review.createdAt),
      curated: true,
    },
    { merge: true }
  )
  console.log(`upserted ${review.id} (${review.productSlug})`)
}

console.log(`done: ${reviews.length} reviews`)
process.exit(0)
