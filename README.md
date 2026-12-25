# StoryOps

장편 소설의 새 원고를 정본 설정과 대조하는 한국어 집필 도구입니다. 의심스러운 표현을 선택하면 판정 이유와 근거 회차를 보여 줍니다. 작가가 최종 판정을 내리고, 원고와 검수 기록은 현재 브라우저에서 처리합니다.

[![CI](https://github.com/internalforces/StoryOps/actions/workflows/ci.yml/badge.svg)](https://github.com/internalforces/StoryOps/actions/workflows/ci.yml)
[![GitHub Pages](https://github.com/internalforces/StoryOps/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/internalforces/StoryOps/actions/workflows/deploy-pages.yml)

[**▶ 전체 시연 영상 보기 · 1분 54초**](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4) · [직접 사용하기](https://internalforces.github.io/StoryOps/) · [시연 가이드](docs/DEMO.md) · [화면 설계와 검증](docs/REDESIGN.md) · [평가 결과](docs/EVALUATION.md)

[![같은 문장에서 1화와 2화의 근거를 각각 열고, 2번 눈 색은 오류로 승인하고 3번 창문은 오탐으로 처리하는 과정. 선택하면 전체 영상이 열립니다.](docs/demo/review.gif)](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4)

18초 GIF를 누르면 전체 영상이 열립니다. [두 판정을 정지 화면으로 보기](docs/demo/redesign/decisions.png)

앱에서는 상단의 **시연 영상**을 눌러 현재 화면에서 바로 재생할 수 있습니다. 영상을 닫으면 입력 중인 원고와 검수 위치가 그대로 유지됩니다.

## 한 문장, 두 가지 판정

> 윤슬은 검은 눈으로 남쪽 탑의 창문을 열었다.

새 브라우저 프로필로 데모를 열면 합성 작품 「황혼의 기록관」을 자동 검사합니다. 같은 문장에서도 눈 색은 작가의 실수이고 창문은 윤슬에게만 보이는 환영이라면, 두 표현을 어떻게 다르게 처리할까요?

| 영상 구간 | 검수 과정 |
| --- | --- |
| [00:12 · 2번 눈 색](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=12) | 1화에서 윤슬의 은빛 눈을 확인하고 **검은 눈**을 오류로 승인합니다. |
| [00:29 · 3번 창문](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=29) | 2화에서 탑에 창문이 없음을 확인합니다. 영상에서는 환영을 묘사한 것으로 가정해 이 후보만 **오탐 처리**합니다. |
| [00:51 · 두 판정 확인](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=51) | 두 결과를 나란히 보고, 재검사와 새로고침 후에도 각각의 판정이 유지되는지 확인합니다. |
| [01:04 · 문맥 확인](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=64) | 기억나침반에 관한 문장에서 과거를 가리키는 단서를 살펴봅니다. |

영상에는 한국어 내레이션과 자막이 있습니다. [시간대별 대본](docs/demo/demo-narration.txt) · [원고와 전체 결과](docs/demo/redesign/continuity.png) · [근거 본문](docs/demo/redesign/evidence.png) · [모바일 원고](docs/demo/redesign/mobile.png) · [모바일 검수](docs/demo/redesign/mobile-review.png)

## 작업별 바로가기

| 작업 | 할 수 있는 일 |
| --- | --- |
| [연속성 검사](https://internalforces.github.io/StoryOps/#continuity) | 회차를 불러오거나 원고를 입력하고, 충돌과 문맥 후보를 근거별로 검수합니다. |
| [작품과 회차](https://internalforces.github.io/StoryOps/#content) | 작품을 전환하고 초안과 정본을 검색합니다. 본문, 개요, 공개 범위를 편집하고 선택한 버전을 검사합니다. |
| [인물과 설정](https://internalforces.github.io/StoryOps/#lore) | 인물과 정본 설정을 등록하고 별칭, 직접 충돌 표현, 의미 패턴과 여러 근거 회차를 연결합니다. |
| [작업 현황](https://internalforces.github.io/StoryOps/#overview) | 회차와 버전 수, 설정과 검수 기록, 최근 작업 및 자료 처리 내역을 확인합니다. |
| [평가 리포트](https://internalforces.github.io/StoryOps/#evaluation) | 원고 검사와 문맥 제공 조건을 전환해 7개 유형별 기대 결과와 두 엔진의 예측을 비교합니다. |

**120화·240버전 데모**는 상단의 **데이터 관리 → 120화 규모 데모**에서 엽니다. [120화 검색 예시](docs/demo/redesign/scale-search.png)처럼 같은 회차의 초안과 정본을 확인할 수 있습니다.

> [!WARNING]
> 백업 복원, 규모 데모, 합성 데모 초기화, 매니페스트 가져오기는 확인 후 모든 작품과 검수 기록을 교체합니다. 먼저 **데이터 관리 → 백업 다운로드**로 작업을 보관하거나 별도 브라우저 프로필에서 데모를 여세요.

## 원고와 저장 범위

- **검사 원고**에서 **초안으로 저장**을 누르고 회차 번호와 제목을 확인한 뒤 **저장**을 누르세요. 매번 현재 작품에 새 비공개 초안이 추가됩니다. 같은 번호의 정본과 이전 초안은 그대로 남습니다.
- **회차 불러오기**에서 저장한 초안을 다시 열 수 있습니다. 검사창의 변경 사항은 자동 저장되지 않으며 저장하지 않은 내용은 새로고침하면 사라집니다.
- 저장한 초안, 회차 편집에서 저장한 본문과 검수 기록은 이 브라우저의 IndexedDB에 보관합니다. 기존 `localStorage` 데이터를 이전하며 IndexedDB를 쓸 수 없을 때는 `localStorage`로 저장을 시도합니다. 사이트 데이터를 지우면 저장한 작업도 사라집니다.
- 검색과 판정은 브라우저에서 실행합니다. 원고를 외부 API로 전송하지 않으며 서체와 그래픽도 앱에 포함합니다. 다른 기기나 브라우저와 자동으로 동기화하지 않습니다.

## 백업과 복원

1. 검사창의 변경 사항을 **초안으로 저장**합니다. 저장하지 않은 검사창의 입력은 백업에 포함되지 않습니다.
2. [데이터 관리](docs/demo/redesign/data.png)에서 **백업 다운로드**를 누릅니다. 모든 작품과 회차 본문, 인물, 설정, 검수 기록을 담은 JSON 파일입니다. 비공개 원고도 암호화 없이 들어가므로 로컬의 안전한 위치에 보관하세요.
3. **백업 복원**에서 해당 파일을 선택합니다. 백업 날짜와 항목 수를 확인한 뒤 교체를 승인합니다. 취소하거나 파일 검증 또는 저장에 실패하면 현재 작업은 유지됩니다.

저장한 작업을 열 수 없으면 **다시 불러오기**를 먼저 시도하세요. [복구 화면](docs/demo/redesign/recovery-mobile.png)에서도 백업을 복원할 수 있습니다. 일부 기록만 읽었다는 경고가 나오면 편집 전에 최신 버전인지 확인하세요.

## 엔진 평가

기본 합성 설정에서 같은 70개 사례를 실행한 결과입니다. **원고 검사**는 검사창처럼 문장에서 문맥을 추론합니다. **문맥 제공**은 v2에 사례별 시점, 발화 유형, 신뢰도와 별칭을 전달합니다. 알려진 실패 유형의 회귀 검증이며, 실제 장편 소설에서의 정확도를 추정하는 수치로 사용할 수 없습니다.

| 지표 | rule-v1 | v2 원고 검사 | v2 문맥 제공 |
| --- | ---: | ---: | ---: |
| 전체 통과 | 14/70 | 70/70 | 70/70 |
| 충돌 재현율 | 5/21 | 21/21 | 21/21 |
| 정상 문장 오탐 | 10건 | 0건 | 0건 |
| 문맥 식별 | 0/30 | 30/30 | 30/30 |
| 검색 Hit@5 | 70/70 | 70/70 | 70/70 |
| 검색 MRR | 1.000 | 1.000 | 0.976 |

두 엔진은 한글 토큰과 2글자 단위 검색을 사용합니다. v2는 별칭과 의미 패턴, 시점, 화자의 의도, 기억의 신뢰도를 반영합니다. [평가 보고서](docs/EVALUATION.md)에서 입력 조건과 지표의 한계를 확인할 수 있습니다.

## 로컬 실행과 검증

React 19, TypeScript 7, Vite 8, npm을 사용합니다. CI와 같은 Node.js 22 환경을 권장합니다. 22.x에서는 22.12 이상을 사용하세요.

```bash
git clone https://github.com/internalforces/StoryOps.git
cd StoryOps
npm ci
npm run dev
```

터미널에 표시된 주소의 `/StoryOps/` 경로를 엽니다.

| 명령 | 용도 |
| --- | --- |
| `npm test` | Vitest 전체 테스트 실행 |
| `npm run evaluate` | 연속성 엔진의 회귀 테스트 실행 |
| `npm run build` | TypeScript 검사와 프로덕션 빌드 |
| `npm run preview` | 빌드한 `dist/`를 로컬에서 확인 |

풀 리퀘스트에서는 [CI](.github/workflows/ci.yml)가 테스트와 빌드를 수행합니다. `main`에 푸시하면 [Pages 워크플로](.github/workflows/deploy-pages.yml)가 별도로 테스트와 빌드를 거쳐 `dist/`만 GitHub Pages에 배포합니다.

## 비공개 매니페스트

공개 데모에는 실제 원고가 필요하지 않습니다. 별도 로컬 환경에서 상위 폴더의 `웹소설/`, `등장인물/`을 처리할 때만 다음 명령을 사용합니다.

```bash
npm run import:private -- ..
```

**데이터 관리 → 비공개 매니페스트 가져오기**에서 생성된 `private/data/manifest.private.json`을 직접 선택합니다. 작품·회차 메타데이터와 참고 문서 제목에서 만든 설정 후보를 가져옵니다. 매니페스트의 원문, 원본 파일명, 해시, 경로는 앱에 저장하지 않습니다. 제목에도 비공개 정보가 들어갈 수 있으므로 매니페스트와 생성물은 로컬에 보관하세요.

## 프로젝트 문서

- [제품 정의](PRODUCT.md) · [디자인 시스템](DESIGN.md) · [세 가지 시안과 실제 화면 검증](docs/REDESIGN.md)
- [120화 원고 구조화 사례](docs/CASE-STUDY.md) · [아키텍처](docs/ARCHITECTURE.md) · [데이터 관리 원칙](docs/DATA-GOVERNANCE.md)
- [시연 가이드](docs/DEMO.md) · [엔진 평가 보고서](docs/EVALUATION.md)

## 라이선스

프로젝트 코드에는 별도 오픈 소스 라이선스가 지정되어 있지 않습니다. 포함한 Pretendard와 Noto Serif KR의 저작권 및 라이선스는 [서체 라이선스](public/font-licenses.txt)에 있습니다.
