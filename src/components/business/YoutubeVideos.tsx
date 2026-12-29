// 유튜브 '펭귄메이커 김팀장' 영상 — 서비스 선택 첫 화면 바로 아래, Full AX 화면 위에 작게(대표님 방향 2026-12-24).
// 썸네일은 유튜브 원본(1280×720)을 720×405로 줄여 public/assets/youtube/ 에 둔다(다른 사이트 그림을 끌어오지 않게).
// '영상으로 더 자세히' 제목은 뺐다(대표님 요청 2026-12-24) — 작은 꼬리표와 썸네일만. 누르면 유튜브 새 탭. 폰은 옆으로 넘기는 한 줄(세로를 덜 차지), 넓은 화면은 세 칸.
// ⚠️ 썸네일 글자도 사이트 표현 규칙을 따른다 — '벤처인증' · 단정적인 세금 문구가 든 썸네일은 넣지 않는다.
import { consultLinks } from '../../config/businessInfo'

const VIDEOS = [
  { id: 'HloVuIsp8ic', title: '2027년 정책자금부터 이거 모르시면 절대 안 됩니다 · 신보 뉴본펭귄 선정 사례', time: '15:54' },
  { id: 'tX3CMMWMrao', title: "요즘 정책자금 잘 받는 제조업체들은 '이것'이 달랐습니다 · 제조업 10곳 분석과 팁 3가지", time: '15:04' },
  { id: 'wVKuVS5aMvo', title: "아무도 주목하지 않던 '일상의 불편함'이 비즈니스 기회가 되는 법", time: '13:37' },
] as const

export default function YoutubeVideos() {
  return (
    <section id="videos" data-youtube aria-labelledby="videos-label" className="border-t border-[#E7E1D8] bg-white py-8 sm:py-11">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0 sm:gap-x-3">
          <div>
            <p id="videos-label" className="flex items-center gap-2 whitespace-nowrap text-[0.76rem] font-bold uppercase tracking-[0.1em] max-[374px]:tracking-[0.02em] text-[#8A6534] sm:text-[0.8rem] sm:tracking-[0.2em]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#E0362C]" fill="currentColor" aria-hidden>
                <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z" />
              </svg>
              YouTube · 펭귄메이커 김팀장
            </p>
          </div>
          <a
            href={consultLinks.youtube}
            target="_blank"
            rel="noopener noreferrer"
            data-youtube-channel
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap text-[0.92rem] font-bold text-[#171B20] underline decoration-[#D8A871] decoration-2 underline-offset-[6px] hover:text-[#8B5A2B]"
          >
            채널 전체 보기 <span aria-hidden>↗</span>
          </a>
        </div>

        <ul className="-mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:grid sm:snap-none sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
          {VIDEOS.map((v, i) => (
            <li key={v.id} className="w-[58%] shrink-0 snap-start sm:w-auto">
              <a
                href={`https://www.youtube.com/watch?v=${v.id}`}
                target="_blank"
                rel="noopener noreferrer"
                data-youtube-video={v.id}
                aria-label={`${v.title} (유튜브, 새 탭에서 열림)`}
                className="group block"
              >
                <span className="relative block aspect-video overflow-hidden rounded-xl bg-[#171B20] shadow-[0_8px_18px_-10px_rgba(23,27,32,0.45)] ring-1 ring-black/5">
                  <img
                    src={`/assets/youtube/${v.id}.webp`}
                    srcSet={`/assets/youtube/${v.id}-sm.webp 480w, /assets/youtube/${v.id}.webp 720w`}
                    // 폰(3배 화면)은 480px 그림이면 충분하다 — 실제 폭 208px 로 적으면 720px 을 받는다
                    sizes="(min-width: 640px) 272px, 160px"
                    alt=""
                    width={720}
                    height={405}
                    // 폰 첫 화면에 보이는 두 장은 바로 받는다(기다렸다 받으면 첫 화면이 그만큼 늦게 완성된다)
                    loading={i < 2 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : undefined}
                    decoding="async"
                    className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-2 line-clamp-2 min-h-[2.75em] break-keep text-[0.9rem] font-bold leading-snug text-[#171B20] group-hover:text-[#8B5A2B] sm:text-[0.95rem]">
                  {v.title}
                </span>
                {/* 썸네일 위에 재생 단추 · 시간을 얹으면 썸네일 글자를 가려서 아래 한 줄로 */}
                <span className="mt-1 flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#5B636D]">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#E0362C]" fill="currentColor" aria-hidden>
                    <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z" />
                  </svg>
                  유튜브에서 보기 · <span className="tabular-nums">{v.time}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
