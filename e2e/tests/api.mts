// 서버 함수(api/*) 입력 검사 — 실제 메일·DB 없이 함수만 불러 확인한다(환경변수 없음 = 메일 키 없음)
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import inquiry from '../../api/inquiry.ts'
import consult from '../../api/consult.ts'
import phone from '../../api/phone-verification.ts'

let pass = 0, fail = 0
const ok = (n: string, c: boolean, x = '') => { c ? pass++ : fail++; console.log(`  ${c ? '✓' : '✗'} ${n}${x && !c ? ' — ' + x : ''}`) }
for (const k of ['RESEND_API_KEY', 'SMS_PROVIDER', 'SMS_API_KEY', 'PHONE_VERIFICATION_DEV', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) delete process.env[k]

async function call(h: any, body: unknown) {
  let status = 0, out: any = null
  const res: any = { setHeader() {}, status(c: number) { status = c; return res }, json(b: any) { out = b; return res }, end() { return res } }
  const ce = console.error; console.error = () => {}
  try { await h({ method: 'POST', body, headers: {}, query: {} }, res) } finally { console.error = ce }
  return { status, out: out ?? {} }
}

console.log('\n■ /api/inquiry')
let r = await call(inquiry, { name: 1, contact: {}, repetitiveTask: [], message: 2 })
ok('문자열이 아닌 값 → 400 (멈추지 않음)', r.status === 400, JSON.stringify(r))
r = await call(inquiry, { name: '홍', contact: 'a@b.com', repetitiveTask: 'x', message: 'y', website: 'http://spam' })
ok('스팸 함정 칸 채움 → 200 · 메일 안 보냄', r.status === 200 && r.out.ok === true, JSON.stringify(r))
r = await call(inquiry, '{bad json')
ok('깨진 JSON → 400 · 내부 오류 원문(detail) 없음', r.status === 400 && !('detail' in r.out), JSON.stringify(r))
r = await call(inquiry, { name: '홍', contact: '010-1 / a@b.com', repetitiveTask: 'x', message: 'y'.repeat(10000) })
ok('메일 키 없음 → 안내 · 환경변수 이름 노출 없음', r.out.debugCode === 'no_env' && !/RESEND|환경변수/.test(r.out.message), JSON.stringify(r.out))

console.log('\n■ /api/consult')
r = await call(consult, { name: '홍길동', contact: '010-1234-5678 / a@b.com', message: '상담', page: 1 })
ok('page 가 숫자여도 멈추지 않음', r.out.debugCode === 'no_env' || r.status < 500, JSON.stringify(r))
ok('응답에 detail 없음 · 환경변수 이름 없음', !('detail' in r.out) && !/RESEND/.test(String(r.out.message)), JSON.stringify(r.out))
for (const c of ['010-', '010-1234-567', '02-123', 'a@b', '1588-123']) {
  r = await call(consult, { name: '홍길동', contact: c })
  ok(`연락할 수 없는 연락처(${c}) → 400 · 한국어 안내`, r.status === 400 && r.out.debugCode === 'bad_contact' && /연락처/.test(r.out.message), JSON.stringify(r))
}
for (const c of ['01012345678', '011-234-5678', '02-123-4567', '031-1234-5678', 'ceo@company.co.kr', '+82 10-1234-5678', '1588-1234', '1800-0000']) {
  r = await call(consult, { name: '홍길동', contact: c })
  ok(`정상 연락처(${c}) 는 통과`, r.out.debugCode === 'no_env', JSON.stringify(r))
}

console.log('\n■ 상담 알림 메일(실제로 보내지 않고 내용만 받아 본다)')
{
  const real = globalThis.fetch, sent: any[] = []
  let failFirst = false
  globalThis.fetch = (async (u: any, init: any) => {
    if (!String(u?.url ?? u).startsWith('https://api.resend.com/')) throw new Error('뜻밖의 주소: ' + u)
    sent.push({ ...JSON.parse(init.body), key: new Headers(init.headers).get('idempotency-key') })
    if (failFirst && sent.length === 1) return new Response(JSON.stringify({ name: 'internal_server_error', message: '잠깐 오류', statusCode: 500 }), { status: 500 })
    return new Response(JSON.stringify({ id: 'qa' }), { status: 200, headers: { 'content-type': 'application/json' } })
  }) as typeof fetch
  process.env.RESEND_API_KEY = 're_qa'
  const form = { name: '홍길동', contact: '010-1234-5678 / a@b.com', company: '<b>예시</b>정밀', message: '첫 줄\n둘째 줄 <script>x</script>' }
  r = await call(consult, form)
  ok('한 통이 나가고 신청은 성공', r.status === 200 && r.out.ok === true && sent.length === 1, JSON.stringify([r, sent.length]))
  ok('제목에 이름 · 회사, 답장은 신청자에게', /홍길동/.test(sent[0]?.subject) && JSON.stringify(sent[0]).includes('"reply_to":"a@b.com"'), JSON.stringify(sent[0])?.slice(0, 300))
  ok('전화번호를 누르면 전화가 걸린다', sent[0]?.html.includes('href="tel:01012345678"'))
  ok('적은 글은 코드로 실행되지 않는다', !/<script>|<b>예시/.test(sent[0]?.html ?? '<script>'))
  sent.length = 0
  failFirst = true
  r = await call(consult, form)
  ok('첫 발송이 실패하면 한 번 더 보낸다(같은 열쇠라 두 통이 되지 않게)', r.status === 200 && sent.length === 2 && !!sent[0].key && sent[0].key === sent[1].key, JSON.stringify([r, sent.map((x) => x.key)]))
  globalThis.fetch = real
  delete process.env.RESEND_API_KEY
}

console.log('\n■ 운영 서버에서 켜지는가')
{
  // 운영(Vercel)의 노드는 './_lib/x' 처럼 .js 를 뺀 주소를 못 찾아 켜지자마자 멈춘다 — 여기(tsx)서는 멀쩡해서 따로 본다
  const dir = fileURLToPath(new URL('../../api', import.meta.url))
  const bad = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.ts'))
    .flatMap((f) => [...readFileSync(join(dir, f), 'utf8').matchAll(/(?:from|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)].filter((m) => !m[1].endsWith('.js')).map((m) => `${f}: ${m[1]}`))
  ok('서버 코드끼리 부르는 주소가 모두 .js 로 끝남', bad.length === 0, bad.join(' / '))
}

console.log('\n■ /api/phone-verification')
r = await call(phone, { action: 'send', phone: '01012345678' })
ok('SMS 연동 전에는 닫혀 있음(503) · 인증번호 응답 없음', r.status === 503 && !('devCode' in r.out), JSON.stringify(r.out))

console.log(`\n통과 ${pass} · 실패 ${fail}`)
if (fail) process.exitCode = 1
