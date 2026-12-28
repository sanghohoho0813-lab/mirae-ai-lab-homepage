// 샘플 모음 페이지의 제목 · 설명 — routeMeta.ts 와 같은 쓰임(화면 + 빌드)
import { AX_PLATFORM_SAMPLES, PORTFOLIO_SAMPLES, SAMPLE_TOTAL } from './portfolioSamples'
import type { RouteMeta } from './routeMeta'

export const SAMPLES_META: RouteMeta = {
  path: '/business-services/samples',
  title: `직접 만든 샘플 화면 ${SAMPLE_TOTAL}개 | 미래AI랩`,
  desc: `미래AI랩이 직접 기획하고 만든 샘플 화면 ${SAMPLE_TOTAL}개를 한곳에 모았어요. 업종별 AX 화면 ${AX_PLATFORM_SAMPLES.length}개와 아이디어 MVP ${PORTFOLIO_SAMPLES.length}개를 직접 눌러 보세요.`,
}
