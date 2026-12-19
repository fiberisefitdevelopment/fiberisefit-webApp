#!/usr/bin/env node
// One-time Google sign-in for the consultation calendar.
// Reads GOOGLE_CALENDAR_OAUTH_CLIENT_ID / _SECRET from .env, opens Google sign-in,
// and saves GOOGLE_CALENDAR_REFRESH_TOKEN into .env (the token is never printed).
// Usage: node scripts/google-calendar-auth.mjs

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { exec } from 'node:child_process'

const envPath = path.join(process.cwd(), '.env')
if (!fs.existsSync(envPath)) {
  console.error('Run this from the fiberisefit-webApp folder (no .env found here).')
  process.exit(1)
}

function readEnv() {
  const values = {}
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line)
    if (match) values[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
  return values
}

function writeEnv(key, value) {
  let text = fs.readFileSync(envPath, 'utf8')
  const line = `${key}=${value}`
  const pattern = new RegExp(`^${key}=.*$`, 'm')
  text = pattern.test(text) ? text.replace(pattern, line) : `${text.replace(/\n?$/, '\n')}${line}\n`
  fs.writeFileSync(envPath, text)
}

const env = readEnv()
const clientId = env.GOOGLE_CALENDAR_OAUTH_CLIENT_ID
const clientSecret = env.GOOGLE_CALENDAR_OAUTH_CLIENT_SECRET
if (!clientId || !clientSecret) {
  console.error('Set GOOGLE_CALENDAR_OAUTH_CLIENT_ID and GOOGLE_CALENDAR_OAUTH_CLIENT_SECRET in .env first.')
  process.exit(1)
}

const PORT = 53682
const redirectUri = `http://127.0.0.1:${PORT}/callback`
const state = randomBytes(16).toString('hex')
const scopes = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.readonly',
]
const authUrl =
  'https://accounts.google.com/o/oauth2/v2/auth?' +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    login_hint: env.GOOGLE_CALENDAR_IMPERSONATE || 'developer@fiberisefit.com',
    state,
  })

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri)
  if (url.pathname !== '/callback') {
    res.writeHead(404).end()
    return
  }
  const finish = (message, ok) => {
    res.writeHead(ok ? 200 : 400, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(`<p style="font:18px sans-serif;padding:40px">${message}</p>`)
    console.log(ok ? `\n✅ ${message}` : `\n❌ ${message}`)
    server.close()
  }
  if (url.searchParams.get('state') !== state) return finish('Sign-in check failed. Run the script again.', false)
  if (url.searchParams.get('error')) return finish(`Google said: ${url.searchParams.get('error')}`, false)

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: url.searchParams.get('code') || '',
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
  })
  const body = await response.json().catch(() => ({}))
  if (!body.refresh_token) {
    return finish(`No refresh token returned (${body.error_description || body.error || response.status}).`, false)
  }
  writeEnv('GOOGLE_CALENDAR_REFRESH_TOKEN', body.refresh_token)

  // Quick check against the consultation calendar.
  const calendarId = readEnv().GOOGLE_CONSULT_CALENDAR_ID
  let check = 'Add GOOGLE_CONSULT_CALENDAR_ID to .env to finish.'
  if (calendarId) {
    const now = new Date()
    const fb = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
      method: 'POST',
      headers: { Authorization: `Bearer ${body.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timeMin: now.toISOString(),
        timeMax: new Date(now.getTime() + 86400000).toISOString(),
        items: [{ id: calendarId }],
      }),
    }).then((r) => r.json())
    const entry = fb.calendars?.[calendarId]
    check = entry && !entry.errors
      ? 'Calendar check passed: the consultation calendar can be read.'
      : `Calendar check FAILED for ${calendarId}: ${JSON.stringify(entry?.errors || fb.error || fb)}`
  }
  finish(`Google Calendar connected. Refresh token saved to .env. ${check} You can close this tab.`, true)
})

server.listen(PORT, '127.0.0.1', () => {
  console.log('Opening Google sign-in in your browser. Sign in as developer@fiberisefit.com and click Allow.')
  console.log(`If the browser does not open, copy this link:\n\n${authUrl}\n`)
  exec(`open "${authUrl}"`)
})
