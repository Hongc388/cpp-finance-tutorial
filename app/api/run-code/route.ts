import { NextRequest, NextResponse } from 'next/server'

const JUDGE0_BASE = 'https://judge0-ce.p.rapidapi.com'
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY ?? ''

const C17_LANGUAGE_ID = 54  // C++17 (GCC 7.4.0)
const MAX_WAIT_MS = 15000
const POLL_INTERVAL_MS = 800

async function submitCode(code: string): Promise<string> {
  const res = await fetch(`${JUDGE0_BASE}/submissions?base64_encoded=false&wait=false`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-RapidAPI-Key': RAPIDAPI_KEY,
      'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
    },
    body: JSON.stringify({
      source_code: code,
      language_id: C17_LANGUAGE_ID,
      stdin: '',
      cpu_time_limit: 5,
      memory_limit: 128000,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Judge0 submission failed: ${res.status} ${text}`)
  }

  const data = await res.json()
  return data.token as string
}

async function pollResult(token: string): Promise<unknown> {
  const deadline = Date.now() + MAX_WAIT_MS

  while (Date.now() < deadline) {
    const res = await fetch(`${JUDGE0_BASE}/submissions/${token}?base64_encoded=false`, {
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
      },
    })

    if (!res.ok) throw new Error(`Judge0 poll failed: ${res.status}`)

    const data = await res.json()
    // status.id > 2 means processing is done (3=Accepted, 4+=Error)
    if (data.status?.id > 2) return data

    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS))
  }

  throw new Error('Code execution timed out (15s)')
}

export async function POST(req: NextRequest) {
  if (!RAPIDAPI_KEY) {
    return NextResponse.json(
      { error: 'RAPIDAPI_KEY not configured. See README for setup instructions.' },
      { status: 503 }
    )
  }

  let code: string
  try {
    const body = await req.json()
    code = body.code
    if (!code || typeof code !== 'string') throw new Error('Missing code')
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  try {
    const token = await submitCode(code)
    const result = await pollResult(token)
    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
