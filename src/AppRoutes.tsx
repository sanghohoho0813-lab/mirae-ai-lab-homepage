// 사이트의 모든 주소와 공용 껍데기(로그인 상태 · 스크롤 · 뒤로/앞으로 버튼).
// 브라우저(main.tsx)와 빌드 때 미리 그리기(entry-prerender.tsx)가 같은 것을 쓴다 — 둘이 다르면 이어받을 때 화면이 다시 그려진다.
import { Suspense } from 'react'
import { matchPath, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import AuthGuard from './components/auth/AuthGuard'
import GuestOnly from './components/auth/GuestOnly'
import RouteProgress from './components/RouteProgress'
import ScrollToTop from './components/ScrollToTop'
import CanonicalLink from './components/CanonicalLink'
import HistoryNav from './components/HistoryNav'
import BottomBarTint from './components/BottomBarTint'
import AppErrorBoundary from './components/AppErrorBoundary'
import RouteFallback from './components/RouteFallback'
import { lazyPage } from './lib/chunkRecovery'
import { warmFont } from './lib/notoFont'
import { TakenOver } from './lib/prerendered'
import { AX_START_PATH, SHOW_AX_GUIDE, axStartHashFor } from './lib/businessRoutes'

// ── 화면별 코드 분할 ─────────────────────────────────────────────────────
// 예전엔 어느 페이지로 들어오든 관리자·결제·마이페이지까지 한 파일(1.48MB)로 받았다.
// 이제 들어온 화면의 코드만 받는다. 배포 직후 파일 이름이 바뀌어 못 받으면 lazyPage 가 한 번 새로고침한다.
const App = lazyPage(() => import('./App.tsx'))
const LoginPage = lazyPage(() => import('./pages/LoginPage'))
const SamplesPage = lazyPage(() => import('./pages/SamplesPage'))
const SignupPage = lazyPage(() => import('./pages/SignupPage'))
const MyToolsPage = lazyPage(() => import('./pages/MyToolsPage'))
const ToolPassPage = lazyPage(() => import('./pages/ToolPassPage'))
const AdminPage = lazyPage(() => import('./pages/AdminPage'))
const AdminBusinessLeadsPage = lazyPage(() => import('./pages/AdminBusinessLeadsPage'))
const AdminMembersPage = lazyPage(() => import('./pages/AdminMembersPage'))
const AdminReviewsPage = lazyPage(() => import('./pages/AdminReviewsPage'))
const AdminPaymentsPage = lazyPage(() => import('./pages/AdminPaymentsPage'))
const CheckoutPage = lazyPage(() => import('./pages/CheckoutPage'))
const PaymentCompletePage = lazyPage(() => import('./pages/PaymentCompletePage'))
const MyOrdersPage = lazyPage(() => import('./pages/MyOrdersPage'))
const BusinessDiagnosisPage = lazyPage(() => import('./pages/BusinessDiagnosisPage'))
const BusinessDiagnosisResultsPage = lazyPage(() => import('./pages/BusinessDiagnosisResultsPage'))
const BusinessServicesPage = lazyPage(() => import('./pages/BusinessServicesPage'))
const AxStartPage = lazyPage(() => import('./pages/AxStartPage'))
const CaseMedwastePage = lazyPage(() => import('./pages/CaseMedwastePage'))
const ClientStoriesPage = lazyPage(() => import('./pages/ClientStoriesPage'))
const VentureMvpPage = lazyPage(() => import('./pages/VentureMvpPage'))
const BusinessAxGuidePage = lazyPage(() => import('./pages/BusinessAxGuidePage'))
const AxIndustryDetailPage = lazyPage(() => import('./pages/AxIndustryDetailPage'))
const BusinessServiceDetailPage = lazyPage(() => import('./pages/BusinessServiceDetailPage'))
const BusinessCatalogPage = lazyPage(() => import('./pages/BusinessCatalogPage'))
const GatewayPage = lazyPage(() => import('./pages/GatewayPage'))
const AuthCallbackPage = lazyPage(() => import('./pages/auth/AuthCallbackPage'))
const OnboardingPage = lazyPage(() => import('./pages/auth/OnboardingPage'))
const ForgotPasswordPage = lazyPage(() => import('./pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazyPage(() => import('./pages/auth/ResetPasswordPage'))
const MyPage = lazyPage(() => import('./pages/MyPage'))
const SavedItemsPage = lazyPage(() => import('./pages/SavedItemsPage'))
const TermsPage = lazyPage(() => import('./pages/legal/TermsPage'))
const PrivacyPolicyPage = lazyPage(() => import('./pages/legal/PrivacyPolicyPage'))
const RefundPolicyPage = lazyPage(() => import('./pages/legal/RefundPolicyPage'))
const BusinessInfoPage = lazyPage(() => import('./pages/legal/BusinessInfoPage'))
const MyProjectsPage = lazyPage(() => import('./pages/MyProjectsPage'))
const MyProjectDetailPage = lazyPage(() => import('./pages/MyProjectDetailPage'))
const NotFoundPage = lazyPage(() => import('./pages/NotFoundPage'))
const MyReportPage = lazyPage(() => import('./pages/MyReportPage'))

// 빌드 때 미리 그려 두는 공개 페이지 — 이어받기 전에 그 화면의 코드를 먼저 받아 둔다(그동안은 미리 그린 화면이 보인다).
// 어느 주소를 미리 그릴지는 data/previewMetas.ts 가 정한다. 여기 없는 화면은 지금처럼 브라우저에서만 그린다.
const PUBLIC_PAGES: [pattern: string, page: { preload: () => Promise<{ default: { name: string } }>; warm: () => Promise<unknown> }][] = [
  ['/', GatewayPage],
  ['/consultants', App],
  ['/business-services', BusinessServicesPage],
  ['/business-services/ax-start', AxStartPage],
  ['/business-services/venture-mvp', VentureMvpPage],
  ['/business-services/samples', SamplesPage],
  ['/business-services/cases/medical-waste', CaseMedwastePage],
  ['/business-services/stories', ClientStoriesPage],
  ['/business-services/all', BusinessCatalogPage],
  ['/business-services/:slug', BusinessServiceDetailPage],
  ['/ax-industries/:slug', AxIndustryDetailPage],
  ['/business-diagnosis', BusinessDiagnosisPage],
  ['/terms', TermsPage],
  ['/privacy', PrivacyPolicyPage],
  ['/refund-policy', RefundPolicyPage],
  ['/business-info', BusinessInfoPage],
]

const pageAt = (pathname: string) => PUBLIC_PAGES.find(([pattern]) => matchPath(pattern, pathname))?.[1]

/** 아직 누르지 않은 링크의 화면 코드 · 글꼴을 미리 받아 둔다(lib/warmLinks) */
export const warmRoute = async (pathname: string): Promise<unknown> => {
  const page = pageAt(pathname)
  return page && Promise.all([page.warm(), warmFont(pathname)])
}

/** 그 주소의 화면 코드를 미리 받고 화면 이름을 돌려준다. 공개 페이지가 아니면 null */
export async function preloadRoute(pathname: string): Promise<string | null> {
  const page = pageAt(pathname)
  return page ? (await page.preload()).default.name || 'page' : null
}

// AX 상세 안내(스토리 04~12)를 숨긴 동안 — 예전 링크(#portfolio·#faq 등)로 들어와도 AX 페이지의 같은 성격 구간으로 보낸다
function AxGuideHidden() {
  const { hash } = useLocation()
  return <Navigate to={`${AX_START_PATH}${axStartHashFor(hash)}`} replace />
}

export default function AppRoutes() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <ScrollToTop />
        <RouteProgress />
        <CanonicalLink />
        <HistoryNav />
        <BottomBarTint />
        <Suspense fallback={<RouteFallback />}>
          <TakenOver />
          <Routes>
            <Route path="/" element={<GatewayPage />} />
            <Route path="/consultants" element={<App />} />
            <Route path="/for-consultants" element={<Navigate to="/consultants" replace />} />
            <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
            <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/auth/onboarding" element={<OnboardingPage />} />
            <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
            <Route path="/welcome" element={<Navigate to="/auth/onboarding" replace />} />
            <Route path="/mypage" element={<MyPage />} />
            <Route path="/account" element={<Navigate to="/mypage" replace />} />
            <Route
              path="/my-tools"
              element={
                <AuthGuard role="consultant">
                  <MyToolsPage />
                </AuthGuard>
              }
            />
            <Route path="/dashboard" element={<Navigate to="/my-tools" replace />} />
            {/* 초대 링크 — 로그인 없이 들어오는 자리라 인증 가드를 두지 않는다 */}
            <Route path="/pass/:token" element={<ToolPassPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/business-leads" element={<AdminBusinessLeadsPage />} />
            <Route path="/admin/members" element={<AdminMembersPage />} />
            <Route path="/admin/reviews" element={<AdminReviewsPage />} />
            <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            <Route path="/checkout/:productSlug" element={<CheckoutPage />} />
            <Route path="/payment/complete" element={<PaymentCompletePage />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
            <Route path="/my-projects" element={<MyProjectsPage />} />
            <Route path="/my-projects/:linkId" element={<MyProjectDetailPage />} />
            <Route path="/my-projects/reports/:reportId" element={<MyReportPage />} />
            {/* 대표님 2-Track 선택 → ① AX 홈(ax-start) → AX 상세 안내(ax) / ② 기술사업·MVP(venture-mvp) — 모두 :slug 보다 먼저 */}
            <Route path="/business-services" element={<BusinessServicesPage />} />
            <Route path="/business-services/ax-start" element={<AxStartPage />} />
            <Route path="/business-services/venture-mvp" element={<VentureMvpPage />} />
            {/* 직접 만든 샘플 모아보기(산업별 AX + 아이디어 MVP) — 상품 페이지와 따로 둔 중립 페이지 */}
            <Route path="/business-services/samples" element={<SamplesPage />} />
            {/* 실제 프로젝트 1편 사례 기록(핵심 요약 + 자세히 보기) — AX 페이지 결과 상자의 [자세히 보기]에서 온다 */}
            <Route path="/business-services/cases/medical-waste" element={<CaseMedwastePage />} />
            {/* 고객사별로 자세히 보기 — 서비스 선택 아래 '고객사 이야기'에서 궁금한 분만 들어온다 */}
            <Route path="/business-services/stories" element={<ClientStoriesPage />} />
            {/* 스토리 04~12 + Preview·MVP·실제 프로젝트·FAQ — 잠시 숨김(SHOW_AX_GUIDE). 숨긴 동안에는 AX 페이지로 보낸다 */}
            <Route path="/business-services/ax" element={SHOW_AX_GUIDE ? <BusinessAxGuidePage /> : <AxGuideHidden />} />
            <Route path="/ax-industries/:slug" element={<AxIndustryDetailPage />} />
            <Route path="/saved" element={<SavedItemsPage />} />
            <Route path="/business-diagnosis" element={<BusinessDiagnosisPage />} />
            <Route path="/business-diagnosis/results" element={<BusinessDiagnosisResultsPage />} />
            <Route path="/business-diagnosis/results/:resultId" element={<BusinessDiagnosisResultsPage />} />
            {/* 예전 'AX 사업화·자금조달 프로그램' 상세(옛 가격·문구) — 두 상품에 집중하는 동안 숨기고 Full AX 구축으로 보낸다.
                페이지 파일(pages/business-details/FundingConsultingDetailPage)은 남겨 두었다 */}
            <Route path="/business-services/funding-consulting" element={<Navigate to={AX_START_PATH} replace />} />
            <Route path="/business-services/all" element={<BusinessCatalogPage />} />
            <Route path="/business-services/:slug" element={<BusinessServiceDetailPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/business-info" element={<BusinessInfoPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </AppErrorBoundary>
  )
}
