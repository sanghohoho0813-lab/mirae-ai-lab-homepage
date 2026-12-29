/** 작게 보이는 자리용 그림 — 같은 이름 뒤에 -sm 을 붙여 함께 둔다(상품 배너 640px · 가로 서류 720px · 세로 서류 336px).
 *  큰 그림을 바꾸면 작은 그림도 같이 바꿔야 한다. 빠진 파일은 e2e 의 seo 테스트가 알려 준다. */
export const smallImage = (src: string) => src.replace(/\.webp$/, '-sm.webp')
