# StoryOps

장편 소설의 새 원고를 정본 설정과 대조하는 한국어 집필 도구입니다. 의심스러운 표현을 선택하면 판정 이유와 근거 회차를 보여 줍니다. 작가가 최종 판정을 내리고, 원고와 검수 기록은 현재 브라우저에서 처리합니다.

[![CI](https://github.com/internalforces/StoryOps/actions/workflows/ci.yml/badge.svg)](https://github.com/internalforces/StoryOps/actions/workflows/ci.yml)
[![GitHub Pages](https://github.com/internalforces/StoryOps/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/internalforces/StoryOps/actions/workflows/deploy-pages.yml)

[**라이브 데모 열기**](https://internalforces.github.io/StoryOps/) · [2분 사용 가이드](docs/DEMO.md) · [화면 설계와 검증](docs/REDESIGN.md) · [평가 결과](docs/EVALUATION.md)

![원고의 강조 표현과 같은 번호의 정본 설정 및 근거 회차가 나란히 표시된 연속성 검사](docs/demo/redesign/continuity.png)

## 한 문장에서 두 설정 검수하기

> 윤슬은 검은 눈으로 남쪽 탑의 창문을 열었다.

새 브라우저 프로필로 데모를 열면 합성 작품 「황혼의 기록관」의 원고를 자동 검사합니다. 위 문장에는 독립적인 검수 후보가 두 개 있습니다.

1. **검은 눈**을 선택하면 윤슬의 눈 색을 정한 1화로 연결됩니다. 정본 아래의 회차 제목을 눌러 본문을 확인합니다.
2. **창문을 열었다**에 붙은 번호를 선택하면 남쪽 탑에 창문이 없다는 2화의 설정이 열립니다.
3. 한 후보는 **오류 승인**, 다른 후보는 **오탐 처리**로 기록해 보세요. 같은 문장을 다시 검사하면 각 판정이 복원됩니다. 회상처럼 해석이 필요한 후보는 **문맥 확인**으로 기록합니다.

[복수 판정 예시](docs/demo/redesign/decisions.png) · [근거 본문](docs/demo/redesign/evidence.png) · [모바일 원고](docs/demo/redesign/mobile.png) · [모바일 검수](docs/demo/redesign/mobile-review.png)

## 작업별 바로가기

| 작업 | 할 수 있는 일 |
| --- | --- |
| [연속성 검사](https://internalforces.github.io/StoryOps/#continuity) | 회차를 불러오거나 원고를 입력하고, 충돌과 문맥 후보를 근거별로 검수합니다. |
| [작품과 회차](https://internalforces.github.io/StoryOps/#content) | 작품을 전환하고 초안과 정본을 검색합니다. 본문, 개요, 공개 범위를 편집하고 선택한 버전을 검사합니다. |
| [인물과 설정](https://internalforces.github.io/StoryOps/#lore) | 인물과 정본 설정을 등록하고 별칭, 직접 충돌 표현, 의미 패턴과 여러 근거 회차를 연결합니다. |
| [작업 현황](https://internalforces.github.io/StoryOps/#overview) | 회차와 버전 수, 설정과 검수 기록, 최근 작업 및 자료 처리 내역을 확인합니다. |
| [평가 리포트](https://internalforces.github.io/StoryOps/#evaluation) | 두 엔진을 재실행하고 7개 유형별 기대 결과와 실제 예측을 비교합니다. |

**120화·240버전 데모**는 상단의 **데이터 관리 → 120화 규모 데모**에서 엽니다. [120화 검색 예시](docs/demo/redesign/scale-search.png)처럼 같은 회차의 초안과 정본을 확인할 수 있습니다.

> [!WARNING]
> 규모 데모, 합성 데모 초기화, 매니페스트 가져오기는 확인 후 현재 작품과 검수 기록 전체를 교체합니다. 기존 작업을 유지하려면 데모를 별도 브라우저 프로필에서 열어 주세요.

## 원고와 저장 범위

- 회차 편집에서 저장한 본문과 검수 기록은 브라우저의 IndexedDB에 보관합니다. 기존 `localStorage` 데이터를 이전하며 IndexedDB를 쓸 수 없을 때는 `localStorage`로 저장을 시도합니다.
- **검사창에서 편집한 임시 원고는 새로고침하면 사라집니다.** 보관하려면 **작품과 회차**에서 해당 회차의 본문을 저장하세요. 사이트 데이터를 지우면 저장한 작업도 사라집니다.
- 검색과 판정은 브라우저에서 실행합니다. 원고를 외부 API로 전송하지 않으며 서체와 그래픽도 앱에 포함합니다. 다른 기기나 브라우저와 자동으로 동기화하지 않습니다.

## 엔진 평가

기본 합성 설정에서 같은 70개 사례를 실행한 결과입니다. 알려진 실패 유형의 회귀 검증이며, 실제 장편 소설에서의 정확도를 추정하는 수치로 사용할 수 없습니다.

| 지표 | rule-v1 | rule-v2 |
| --- | ---: | ---: |
| 전체 통과 | 14/70 | 70/70 |
| 충돌 재현율 | 5/21 | 21/21 |
| 정상 문장 오탐 | 10건 | 0건 |
| 문맥 식별 | 0/30 | 30/30 |
| 검색 Hit@5 | 70/70 | 70/70 |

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
