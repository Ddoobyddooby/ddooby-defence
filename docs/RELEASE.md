# RELEASE — 서명 APK 직접 배포 (REL-01a)

> 출시 방식(사용자 결정 2026-12-03): 스토어가 아니라 **릴리스 서명 APK를 직접 배포**. 앱 이름 "뚜디", 버전 1.0.0(첫 출시), 1.0.1(2026-12-04 GRID-01 격자 14×8).

## 1. 한눈에

- 결과물: `android/app/build/outputs/apk/release/app-release.apk`
- 빌드: `npm run android:release` (`next build` → `cap sync android` → `gradlew assembleRelease`). JDK 21·`ANDROID_HOME` 필요.
- minify는 끔(`minifyEnabled false`). 릴리스 빌드는 `debuggable=false`라 WebView 원격 디버깅이 꺼진다(Capacitor는 디버그 빌드에서만 켠다).

## 2. 키스토어 (가장 중요)

- 위치: **저장소 밖** `~/.ddooby-defence-release/keystore.properties`. 키 파일(`*.jks`)도 같은 폴더에 둔다.
  ```properties
  storeFile=/Users/<사용자>/.ddooby-defence-release/ddooby-release.jks
  storePassword=...
  keyAlias=...
  keyPassword=...
  ```
- 이 파일이 없으면 `assembleRelease`는 "릴리스 서명 설정이 없습니다"라는 메시지로 바로 실패한다(서명 없는 APK를 만들지 않는다).
- `.gitignore`가 `*.jks`·`*.keystore`·`keystore.properties`를 막는다. 키·비밀번호를 저장소·문서·메신저에 넣지 않는다.
- **백업 경고:** 키스토어와 비밀번호를 잃으면 같은 앱으로 업데이트할 수 없다(서명이 달라 덮어 설치 불가, 삭제 후 재설치 = 저장 기록 손실). 외장 저장소·비밀번호 관리자에 **두 곳 이상** 백업한다.
- 키스토어 생성은 사용자 확인 후 claude-main이 한다(이 문서의 범위 밖).

## 3. 빌드 순서

1. `npm run lint && npm run typecheck && npm test && npm run build` 모두 0 확인.
2. 버전 올리기(5절) 후 `npm run android:release`.
3. 서명 확인: `$ANDROID_HOME/build-tools/<버전>/apksigner verify --verbose --print-certs android/app/build/outputs/apk/release/app-release.apk` — `Verifies` 와 인증서 지문 확인.
4. 파일을 `뚜디-1.0.0.apk`처럼 버전을 붙여 보관(롤백용, 7절).

## 4. 설치

- adb: `adb install -r app-release.apk` (같은 키로 서명된 이전 버전 위에 덮어쓰기. 저장 기록 유지).
- 파일 전달(메신저·클라우드·USB): 받은 폰에서 APK를 열면 **"출처를 알 수 없는 앱 설치"** 허용을 요구한다. 해당 앱(파일·브라우저 등)에 한해 허용 후 설치. 설치 뒤 허용을 끄는 것을 권장.
- 디버그 APK(`app-debug.apk`)와 릴리스 APK는 서명이 달라 서로 덮어쓸 수 없다. 전환 시 기존 앱 삭제가 필요(저장 기록 손실).

## 5. 버전 올리는 법

- `package.json`의 `version`(+`package-lock.json` 상단 두 곳)을 올린다. Gradle `versionName`과 크레딧 화면의 버전 표시가 이 값을 읽는다.
- `android/app/build.gradle`의 `versionCode`는 **수동으로 1 증가**(업데이트 설치에 필수, 줄이면 설치 거부).
- 예: 1.0.1 → versionName 1.0.1, versionCode 2.

## 6. 체크리스트

- [ ] lint / typecheck / test / build 종료 코드 0
- [ ] `npm run android:release` 성공, `apksigner verify` 통과
- [ ] 홈 화면 이름 "뚜디", 크레딧 하단 버전 = package.json
- [ ] 실기기: 설치·실행·스테이지 1 플레이, 저장 기록 유지(업데이트 시)
- [ ] 키스토어·비밀번호 백업 확인
- [ ] 이전 APK 보관

## 7. 롤백

- 이전 버전 APK를 보관해 둔다. 새 버전에 문제가 있으면 이전 APK를 다시 배포한다.
- Android는 **versionCode가 낮은 APK를 덮어 설치하지 않는다**. 롤백은 (a) 고친 버전을 더 높은 versionCode로 다시 내거나, (b) 앱 삭제 후 이전 APK 설치(저장 기록 손실)로 한다. 그래서 (a)를 우선한다.
