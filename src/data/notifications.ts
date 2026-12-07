/** Web push: ask permission, subscribe this phone, send a test notification */

export const VAPID_PUBLIC_KEY =
  'BM-NNKE-wM7yhfjY8IGSMAq9SW5oYJa7Gl75Xj-uBSr-E_H5uX3rE5OXvx0-OKj_JJql3wkUXGcByffSHC0ZQIc'

const ASKED_KEY = 'seldom.notifications.asked'

/** iPhone only allows notifications when Seldom is opened from the home screen icon */
export function canAskForNotifications() {
  return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window && Notification.permission === 'default'
}

export function wasAsked() {
  try {
    return localStorage.getItem(ASKED_KEY) === '1'
  } catch {
    return true
  }
}

export function markAsked() {
  try {
    localStorage.setItem(ASKED_KEY, '1')
  } catch {
    // ignore
  }
}

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
}

function keyToBytes(base64: string) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
}

export type EnableResult = 'on' | 'denied' | 'failed'

/** Must start inside a tap: iPhone only shows the permission prompt then */
export async function enableNotifications(): Promise<EnableResult> {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return 'denied'
  try {
    const reg = await navigator.serviceWorker.register('/sw.js')
    await navigator.serviceWorker.ready
    const subscription =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(VAPID_PUBLIC_KEY) }))
    try {
      localStorage.setItem('seldom.push.subscription', JSON.stringify(subscription))
    } catch {
      // ignore
    }
    const res = await fetch('/api/test-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription }),
    })
    return res.ok ? 'on' : 'failed'
  } catch {
    return 'failed'
  }
}
