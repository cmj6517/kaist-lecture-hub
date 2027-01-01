# 🎓 KAIST 통합 인강 허브 — KAIST 창업원 최명재 교수

지금까지 제작·배포한 **온라인 강의 포털 7개 과정(56개 강의 · 874장 슬라이드 · 총 12시간 58분 49초)** 을 한 곳에서 검색하고, 과정을 펼쳐 **강의를 클릭하면 바로 들을 수 있는** 통합 강의 허브입니다. (가톨릭대학교 창업특강은 허브에서 제외 — 별도 사이트로만 운영)

- **화이트 바탕 · KAIST 블루 `#004191` · 우측 상단 KAIST 공식 로고 · 강사 표기 `KAIST 창업원 최명재 교수`**
- **프리미엄 모션 리뉴얼(2027-01-01)** — 3D 플로팅 히어로 쇼케이스 · KPI 카운트업 · 듀얼 티커 리본 · 스크롤 리빌 · 3D 틸트/스포트라이트 · 스크롤 진행 바. 외부 라이브러리 없이 순수 CSS GPU 가속 + Vanilla JS(IntersectionObserver·requestAnimationFrame)만 사용
- 정적 사이트(Vercel · GitHub Pages). 빌드 단계 없음.
- **데이터 파일 하나(`assets/courses.js`)만 고치면** 새 강의(예: Contracts, 1인 창업가 2주차)를 한 항목 추가로 확장할 수 있습니다.

## 배포 주소

| 구분 | 주소 |
|---|---|
| **Vercel 프로덕션** | https://kaist-lecture-hub.vercel.app/ |
| **GitHub Pages (백업)** | https://cmj6517.github.io/kaist-lecture-hub/ |
| **GitHub 저장소** | https://github.com/cmj6517/kaist-lecture-hub (public · `main` 푸시 시 자동 배포) |

## 포함된 7개 과정 (실제 파일 기준 집계 · 표시 순서)

| # | 과정 | 분류 | 강의 | 슬라이드 | 재생 시간(실측) | 사이트 |
|---|---|---|---|---|---|---|
| 1 | 다크 팩토리 & 피지컬 AI 10강 | AI·테크 | 10 | 120 | 1시간 46분 48초 | [Vercel](https://kaist-dark-factory-physical-ai.vercel.app/) · [Pages](https://cmj6517.github.io/kaist-dark-factory-physical-ai/) |
| 2 | AI 리터러시 & 실전 프롬프트 3강 | AI·테크 | 3 | 36 | 31분 35초 | [Vercel](https://kaist-ai-literacy-3.vercel.app/) · [Pages](https://cmj6517.github.io/kaist-ai-literacy-3/) |
| 3 | AI 마케팅 자동화 시스템 3강 | AI·테크 | 3 | 36 | 32분 13초 | [Vercel](https://kaist-ai-marketing-lecture.vercel.app/) · [Pages](https://cmj6517.github.io/kaist-ai-marketing-lecture/) |
| 4 | AI 에이전트로 비즈니스 모델 만들기 20강 (국문) | 창업·BM | 20 | 390 | 5시간 50분 10초 | [Pages](https://cmj6517.github.io/ai-agent-bm/) |
| 5 | Building Business Models with AI Agents — 10 Lectures (영문) | 영문 | 10 | 170 | 2시간 39분 50초 | [Pages](https://cmj6517.github.io/ai-agent-bm-en/) |
| 6 | 1인 창업가 과정 · 1주차 4강 | 창업·BM | 4 | 50 | 40분 34초 | [Vercel](https://solopreneur-week1.vercel.app/) |
| 7 | 미국 변호사시험 Torts 6강 | 법·시험 | 6 | 72 | 57분 39초 | [Vercel](https://kaist-us-bar-torts-6.vercel.app/) · [Pages](https://cmj6517.github.io/kaist-us-bar-torts-6/) |
| | **합계** | | **56** | **874** | **12시간 58분 49초** | |

> 2027-01-01: 미국 변호사시험 Torts 6강을 과정 목록 **맨 마지막(7번째)** 으로 이동(삭제 아님, KPI·구성 그대로). `assets/courses.js`의 `courses` 배열 순서가 카드 그리드 순서이며, 히어로 쇼케이스·티커 리본에서도 Torts 항목이 맨 뒤에 놓입니다.

**집계 기준** — 강의 수·슬라이드 수는 각 과정 포털의 실제 데이터 파일(`data/course.js`)과 슬라이드 파일 개수를, 재생 시간은 강의별 통짜 오디오 트랙의 **실측 길이(ffprobe)** 를 합산했습니다(오디오 56편, 합계 46,729.17초). 모든 강의는 음성 오디오 트랙이 포함된 강의입니다. 모든 수치는 2027-01-01 작업 시점의 실제 파일 기준입니다.

## iframe 임베드 실측 결과 (실제 Chromium 테스트)

| 과정 사이트 | Vercel 도메인 iframe | GitHub Pages 미러 iframe | 허브의 처리 |
|---|---|---|---|
| Torts 6강·다크 팩토리·AI 리터러시·AI 마케팅 (Vercel) | **차단** — 응답 헤더 `X-Frame-Options: SAMEORIGIN` | **가능** | 내장 뷰어는 GitHub Pages 백업에서 재생, 모달 상단에 안내 표시, `새 창에서 열기`는 Vercel 원본으로 연결 |
| AI 에이전트 BM 20강(국문)·영문 10강 (GitHub Pages) | 해당 없음 | **가능** | 내장 뷰어 그대로 재생 |
| 1인 창업가 과정 1주차 (Vercel) | **가능** (X-Frame-Options 없음) | 해당 없음 | 내장 뷰어 그대로 재생 |

- 차단 4개 과정은 `assets/courses.js`의 `urls`에서 `frame:false`(Vercel, `primary:true`)와 `frame:true`(GitHub Pages)로 표시하고, 앱이 `frame:true` 주소를 iframe에 넣습니다. 임베드를 허용하는 주소가 없는 사이트는 `frame` 항목이 없으면 모달에 안내를 띄우고 **즉시 새 창**으로 엽니다(`window.open`).
- `urls[].frame` 값은 추정이 아니라 Playwright(Chromium)로 실제 iframe을 넣어 문서 제목·본문이 읽히는지 확인한 결과입니다(`qa/kaist_lecture_hub/test_iframe.json`).

## 기능

| 기능 | 설명 |
|---|---|
| 상단 KPI 바 | 강좌 7 · 강의 56 · 슬라이드 874장 · 총 재생 시간 12시간 58분 49초(오디오 56편) — 기준·출처를 KPI 아래에 명시 |
| 검색 | 과정명·요약·태그 + 강의 제목·설명·키워드 + **슬라이드 제목**(874장)까지 실시간 검색. 검색어를 `<mark>`로 강조, 일치한 슬라이드 제목 표시, 검색 시 일치 과정 자동 펼침 |
| 카테고리 필터 | 전체(7) / AI·테크(5) / 창업·BM(3) / 법·시험(1) / 영문(1) — 검색어와 조합 가능, 칩에 개수 표시. 과정이 0개인 카테고리(예: 제외된 특강)는 칩에서 자동으로 숨김 |
| 과정 카드 + 펼침 | 카드에서 `강의 목록 펼치기` → 1강~N강 목록(번호·제목·설명·실제 길이·슬라이드 장수·PDF·새 창 링크·완료 체크). 펼친 카드는 그리드 전체 폭 사용 |
| 개별 강의 클릭 재생 | 강의 행(또는 ▶ 버튼·제목)을 클릭 → **내장 강의 뷰어 모달(iframe)** 이 각 포털의 해시 딥링크로 바로 열림 (`#/lec3/1`, `#lec7`, `#lec2`, …) |
| 뷰어 모달 | `새 창에서 열기 ↗`(원본 사이트 딥링크) · `PDF 열기` · `PDF 다운로드`(그 강의 PDF가 실제 있을 때만) · 이전/다음 강의 · 완료로 표시 · Esc/배경 클릭으로 닫기(iframe을 `about:blank`로 돌려 소리 중지) |
| 최근 시청 / 이어 듣기 | `localStorage`(`kaist-lecture-hub.v1`)에 마지막 강의·최근 6건·완료 표시 저장. 상단 `이어 듣기` 카드 + 최근 강의 칩, 카드별 `완료 n / N` 진행률 |
| 딥링크 | `#/view/<과정 id>/<강의 번호>` 예: `…/#/view/ai-agent-bm-en/7` 로 바로 뷰어 열기 |
| 프리미엄 모션 | 외부 라이브러리 없이 CSS GPU 가속(`transform`/`opacity`) + Vanilla JS `IntersectionObserver`/`requestAnimationFrame`만으로 구현 — ① 오로라·그리드 메쉬가 흐르는 화이트 히어로 + **7개 과정 3D 플로팅 쇼케이스**(마우스 패럴랙스·스크롤 패럴랙스·호버 시 앞으로 튀어나옴, 클릭하면 해당 과정 펼침) ② 헤드라인·서브카피·CTA 스태거 등장 + `지금 바로 수강하기` / `전체 강의 둘러보기` CTA ③ KPI **카운트업**(`0 → 7 · 56 · 874 · 12시간 58분 49초`) — 실제 값은 DOM에 항상 그대로 두고 표시만 롤러 레이어로 굴린다 ④ 과정·키워드 **듀얼 티커 리본**(양방향 흐름·호버 일시정지·클릭 시 해당 과정 열기) ⑤ 과정 카드 **스크롤 리빌**(IntersectionObserver 스태거) + 데스크톱 **3D 틸트·KAIST 블루 스포트라이트** + 썸네일 호버 시 재생 아이콘·줌인 ⑥ 상단 **스크롤 진행 바** + 스크롤 시 블러·쉐도우가 진해지는 스티키 글래스 헤더 |
| 모션 안정성 | `prefers-reduced-motion: reduce`에서 모든 모션·숨김 상태 해제(카드 100% 즉시 표시, 카운트업·리본 정지). JS/IO가 없거나 `html.motion-ok`가 없으면 숨김 스타일을 아예 적용하지 않고, IntersectionObserver와 별개로 스크롤·rAF 백업 리빌이 있어 `opacity: 0` 상태로 멈추지 않는다 |
| 반응형 | 데스크톱 1440×900 · 모바일 390×844 (가로 넘침 0). 모바일은 카드 1열·뷰어 전체 화면, 3D 쇼케이스는 축소(0.64배)해 스택 |
| 접근성 | 시맨틱 헤더/내비게이션, `aria-expanded`·`aria-selected`·`role=dialog`, 키보드(Enter/Space로 열기, `Esc` 닫기, `←`/`→` 강의 이동, `/` 검색 포커스), `prefers-reduced-motion` (장식용 쇼케이스·리본은 `aria-hidden` + `tabindex=-1`, 같은 기능을 아래 과정 카드에서 키보드로 모두 제공) |

## 폴더 구조

```
projects/kaist-lecture-hub/
├── index.html                 # 셸(헤더·진행 바·히어로 3D 쇼케이스·KPI·티커 리본·이어 듣기·검색/필터·카드 그리드·뷰어 모달·푸터)
├── assets/
│   ├── courses.js             # ★ 단일 데이터 파일 (window.HUB_DATA) — 과정 7개·강의 56개·슬라이드 제목 874개
│   ├── app.js                 # 검색·필터·펼침·뷰어 모달·딥링크·최근 시청/완료(localStorage)·HubNav.openCourse
│   ├── motion.js              # 프리미엄 모션: 진행 바·히어로 패럴랙스·KPI 카운트업·티커 리본·스크롤 리빌·3D 틸트
│   ├── styles.css             # 화이트 + KAIST 블루(#004191) 디자인 시스템, 모션·반응형
│   ├── kaist-logo.png         # KAIST 공식 로고 (kaist-us-bar-torts-6에서 복사)
│   ├── fonts/PretendardVariable.woff2
│   └── covers/*.jpg           # 과정 대표 커버 7장(첫 슬라이드, 640×360) — 카드·히어로 쇼케이스에 사용
├── vercel.json · .nojekyll
└── README.md
```

## 새 강의 추가하는 법 (한 항목만 추가)

`assets/courses.js`의 `courses` 배열 끝에 객체 하나를 추가합니다.

```js
{
  id: 'contracts',                         // 고유 id (딥링크 #/view/contracts/1 에 사용)
  title: '미국 변호사시험 Contracts 6강',
  short: 'Contracts 6강',
  cat: ['law'],                            // all / ai / startup / law / english 중 해당 분류(과정 0개인 분류는 자동 숨김)
  lang: 'ko',
  summary: '한 줄 소개',
  desc: '목록·검색에 쓰는 상세 소개',
  tags: ['Contracts', '계약법'],
  cover: 'assets/covers/contracts.jpg',
  urls: [
    { label: 'Vercel', url: 'https://…vercel.app/', primary: true, frame: false },
    { label: 'GitHub Pages', url: 'https://cmj6517.github.io/…/', primary: false, frame: true }
  ],
  frameNote: 'Vercel 도메인은 … iframe 임베드를 차단합니다…',   // frame:false 사이트가 있을 때만
  extras: [],
  lectures: [
    { no: 1, label: '제1강', title: '…', sec: 568.64, slides: 12,
      link: '#/lec1/1', pdf: 'pdf/lec1.pdf', desc: '…', kw: '', slideTitles: ['…'] }
  ]
}
```

- `urls[].frame:true` 인 주소가 내장 뷰어(iframe)에 쓰이고, `primary:true` 주소가 `새 창에서 열기`·PDF 링크의 기준이 됩니다. 새 사이트를 붙일 때는 실제 브라우저에서 iframe 로드 여부를 먼저 확인하세요(`qa/kaist_lecture_hub/test_iframe.py`).
- KPI·필터 개수·진행률·총 재생 시간은 모두 이 데이터에서 자동 계산되므로 다른 파일은 고칠 필요가 없습니다.

## QA (Playwright)

- 스크립트: `qa/kaist_lecture_hub/qa_hub.py`
  - 로컬: `LD_LIBRARY_PATH=/workspace/.pw-libs/usr/lib/x86_64-linux-gnu python3 qa/kaist_lecture_hub/qa_hub.py`
  - 라이브: `… qa_hub.py https://kaist-lecture-hub.vercel.app` / `… qa_hub.py https://cmj6517.github.io/kaist-lecture-hub`
- 검사 범위: KPI 수치, 카드 7개(제목·커버·메타·차단 안내), 필터 5종(개수·결과·특강 칩 없음), 검색 6종+가톨릭대 0건(결과·강조·슬라이드 일치), 빈 결과, 필터+검색 조합, 과정 7개 펼침과 **56개 강의 전수 행 내용·클릭(모달 제목·iframe src·새 창 링크·PDF 링크)**, 과정별 **iframe 실제 로드 7/7**, 뷰어 이전/다음·완료·Esc·iframe 정지, 최근 시청/이어 듣기·새로고침 유지·기록 지우기, 딥링크, **PDF 55종 HEAD 200**, 대표 사이트 7개 GET 200, 콘솔/페이지/요청/4xx 오류 0, 가로 넘침 0.
- 결과 리포트: `qa/kaist_lecture_hub/report_{local,vercel,pages}.json`
- 모션 검증: `qa/kaist_lecture_hub/check_motion.py` — 카운트업(롤러 동작 중에도 실제 DOM 값은 최종값)·진행 바·헤더 글래스·스크롤 리빌·3D 틸트/스포트라이트·리본 복제/호버 정지/클릭 → 과정 열기·쇼케이스 클릭 → 과정 열기·`prefers-reduced-motion: reduce` 18/18 PASS
- 최종 스크린샷 생성: `qa/kaist_lecture_hub/make_shots.py [BASE_URL]`
- 집계 데이터 추출: `qa/kaist_lecture_hub/extract_courses.py` → `extracted.json`, `build_courses_js.py` → `assets/courses.js`
- iframe 임베드 실측: `qa/kaist_lecture_hub/test_iframe.py` → `iframe_test.json`

### 최종 QA 결과 (2027-01-01 · 프리미엄 모션 리뉴얼 후)

| 환경 | 결과 | 리포트 |
|---|---|---|
| 로컬 (`http.server`, 데스크톱 1440×900 + 모바일 390×844) | **185 / 185 PASS** | `qa/kaist_lecture_hub/report_local.json` |
| **Vercel 라이브** https://kaist-lecture-hub.vercel.app | **185 / 185 PASS** | `qa/kaist_lecture_hub/report_vercel.json` |
| **GitHub Pages 라이브** https://cmj6517.github.io/kaist-lecture-hub | **185 / 185 PASS** | `qa/kaist_lecture_hub/report_pages.json` |

- KPI **7개 과정 · 56개 강의 · 874장 · 12시간 58분 49초(오디오 56편)**, 필터 칩 `전체 7 · AI·테크 5 · 창업·BM 3 · 법·시험 1 · 영문 1` (특강 칩 없음)
- 가톨릭대 창업특강 카드·문구 없음, 검색 “가톨릭대” → 0개 과정(빈 상태)
- 56개 강의 전수 클릭 → 모달 제목 · iframe src(딥링크) · 새 창 링크 · PDF 링크 **56/56 일치**
- 과정별 내장 iframe 실제 로드 **7/7** (iframe 문서 제목·본문 확인)
- PDF **55종 HEAD 200** (`application/pdf`), 과정 대표 사이트 7개 GET 200
- 콘솔 오류(허브·내장 iframe) **0** · 페이지 오류 **0** · 요청 실패 **0** · 4xx/5xx **0** · 가로 넘침 **0**
- 모션: 로컬 `check_motion.py` **18 / 18 PASS** (reduced-motion 포함), 히어로·리본·카드 모션 추가 후에도 가로 넘침 0(데스크톱 1440 · 모바일 390)
  - 참고: `qa_hub.py`의 “로딩 표시 종료” 검사는 iframe `load` 이벤트가 본문 파싱보다 늦게 오는 경우를 대비해 최대 3.75초까지 상태를 기다리도록만 보완(검사 의미 동일)
- 스크린샷(라이브 Vercel 기준): `downloads/kaist-lecture-hub-motion-hero.png`(1440×900 히어로 첫 화면), `downloads/kaist-lecture-hub-motion-desktop.png`(1440px 전체), `downloads/kaist-lecture-hub-motion-mobile.png`(390px @2x 전체)

### Torts 맨 마지막 이동 후 QA (2027-01-01 · 커밋 `cd9cab7`)

| 환경 | 결과 | 리포트 |
|---|---|---|
| 로컬 (`http.server`) | **185 / 185 PASS** | `qa/kaist_lecture_hub/report_local.json` |
| **Vercel 라이브** https://kaist-lecture-hub.vercel.app | **185 / 185 PASS** | `qa/kaist_lecture_hub/report_vercel.json` |
| **GitHub Pages 라이브** https://cmj6517.github.io/kaist-lecture-hub | **185 / 185 PASS** | `qa/kaist_lecture_hub/report_pages.json` |

- 카드 그리드 순서(라이브 2곳 실측): 다크 팩토리 → AI 리터러시 → AI 마케팅 → AI 에이전트 BM 20강 → AI Agent BM (English) → 1인 창업가 1주차 → **미국 변호사시험 Torts 6강(7번째, 맨 마지막)**
- KPI **7개 과정 · 56개 강의 · 874장 · 12시간 58분 49초** 유지, 모션 `check_motion.py` **18 / 18 PASS**
- 스크린샷: `downloads/kaist-lecture-hub-torts-last-grid.png`(1440px 전체), `downloads/kaist-lecture-hub-torts-last-bottom.png`(맨 아래 Torts 카드 뷰포트)

---

KAIST 창업원 최명재 교수 — 「KAIST 통합 인강 허브」. 본문의 사례·수치는 각 강의 자료를 따릅니다.
