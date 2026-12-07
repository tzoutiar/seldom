// POST { subscription } → sends one test notification to that phone.
// Needs the VAPID_PRIVATE_KEY environment variable in Vercel.
import { createRequire } from 'node:module'

// web-push is an older CommonJS package
const webpush = createRequire(import.meta.url)('web-push')

const PUBLIC_KEY = 'BM-NNKE-wM7yhfjY8IGSMAq9SW5oYJa7Gl75Xj-uBSr-E_H5uX3rE5OXvx0-OKj_JJql3wkUXGcByffSHC0ZQIc'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!privateKey) return res.status(500).json({ error: 'VAPID_PRIVATE_KEY is not set' })

  const subscription = req.body && req.body.subscription
  if (!subscription || !subscription.endpoint) return res.status(400).json({ error: 'No subscription' })

  webpush.setVapidDetails('https://seldom-lake.vercel.app', PUBLIC_KEY, privateKey)
  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({ title: 'Seldom', body: "Notifications are on. I'll remind you when it's time." }),
    )
    return res.status(200).json({ ok: true })
  } catch (err) {
    return res.status(502).json({ error: 'Push failed', status: err.statusCode })
  }
}
