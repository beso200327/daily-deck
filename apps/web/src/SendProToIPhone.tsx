import { useState } from 'react'
import { getSupabaseClient, supabaseConfiguration } from './supabase'

const messages: Record<string, string> = {
  sign_in_required: 'Sign in to the same Daily Deck account on the web and iPhone.',
  no_device: 'Open Daily Deck on your iPhone, sign in, and allow notifications.',
  rate_limited: 'Wait a minute before sending another notification.',
  sent: 'Notification sent. Check your iPhone.',
}

export function SendProToIPhone() {
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')

  async function send() {
    setSending(true)
    setMessage('')
    try {
      const config = supabaseConfiguration
      const client = await getSupabaseClient()
      const session = await client?.auth.getSession()
      const token = session?.data.session?.access_token
      if (config.status !== 'configured' || !token) {
        setMessage(messages.sign_in_required)
        return
      }
      const response = await fetch(config.url + '/functions/v1/pro-push', {
        method: 'POST',
        headers: { apikey: config.key, Authorization: 'Bearer ' + token },
        signal: AbortSignal.timeout(15_000),
      })
      const result: { status: string } = await response.json()
      const status = response.ok ? result.status : result.status === 'sent' ? '' : result.status
      setMessage(messages[status] ?? 'Could not send the notification. Try again later.')
    } catch {
      setMessage('Could not send the notification. Try again later.')
    } finally {
      setSending(false)
    }
  }

  return <>
    <button type="button" className="primary full" disabled={sending} onClick={() => void send()}>
      {sending ? 'Sending…' : 'Send to iPhone'}
    </button>
    {message && <p role="status">{message}</p>}
  </>
}
