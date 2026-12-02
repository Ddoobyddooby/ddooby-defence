import type { NextConfig } from "next";
import pkg from "./package.json" with { type: "json" };

const nextConfig: NextConfig = {
  // MOB-01: Android 앱(Capacitor)은 정적 파일(out/)을 앱에 넣어 실행한다. 서버 기능은 쓰지 않는다.
  output: "export",
  // REL-01a: 앱 버전은 package.json 한 곳에서 관리한다(크레딧 화면 표시·Gradle versionName이 같은 값을 읽는다).
  env: { NEXT_PUBLIC_APP_VERSION: pkg.version },
  // cacheComponents·partialPrefetching(PPR)는 정적 내보내기와 함께 쓸 수 없어 제거(사용처 없음).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
