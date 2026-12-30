/**
 * 모바일 앱 Tailwind(NativeWind) 설정
 * - 토큰 정의 원본은 `tailwind.theme.cjs` 하나뿐이며 여기서는 그 theme만 가져다 쓴다
 * - 디자인시스템 컴포넌트는 `src/shared/ui`로 들어왔으므로 content는 앱 내부만 보면 된다
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  ...require('./tailwind.theme.cjs'),
};
