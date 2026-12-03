"use client";

import { useCallback, useState } from "react";
import { STR } from "./strings.ko";

/** 로고 이미지 경로. codex-design 시안이 들어오면 이 파일만 추가하면 된다. */
export const LOGO_SRC = "/assets/ui/logo.png";

/** 스테이지 선택 제목: 로고 이미지가 있으면 이미지(높이 약 36px), 없거나 로드 실패면 텍스트로 대체한다. */
export function TitleLogo() {
  const [failed, setFailed] = useState(false);
  // 하이드레이션 전에 이미 실패한 로드는 onError를 놓치므로, 붙을 때 한 번 더 확인한다.
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return (
    <h1 className="text-xl font-bold" data-testid="title-logo">
      {failed ? (
        STR.title
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- 정적 내보내기(앱 안 파일)라 next/image 최적화를 쓰지 않는다
        <img ref={ref} src={LOGO_SRC} alt={STR.title} className="h-9 w-auto max-w-[50vw] object-contain" onError={() => setFailed(true)} />
      )}
    </h1>
  );
}
