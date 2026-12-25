# StoryOps 시연 가이드

[▶ 한 문장, 두 가지 판정 · 1분 54초](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4) · [시간대별 대본](demo/demo-narration.txt) · [저장소의 MP4](demo/storyops-demo.mp4)

[StoryOps](https://internalforces.github.io/StoryOps/)에서 상단의 **시연 영상**을 누르면 현재 작업 위에 플레이어가 열립니다. 영상 아래의 **눈 색 검수**, **창문 검수**, **판정 비교**를 눌러 해당 장면부터 볼 수 있습니다. 화면 높이가 낮을 때는 재생 막대로 이동하세요. 닫기 버튼이나 Esc를 누르면 영상이 멈추고 작업 화면으로 돌아옵니다.

[데스크톱 재생 화면](demo/redesign/video-desktop.png) · [모바일 재생 화면](demo/redesign/video-mobile.png)

| 영상 구간 | 확인할 내용 |
| --- | --- |
| [00:00](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4) | 한 문장에 걸린 두 설정 찾기 |
| [00:12](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=12) | 2번 눈 색과 1화 근거 대조, 오류 승인 |
| [00:29](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=29) | 3번 창문과 2화 근거 대조, 작가의 의도에 따른 오탐 처리 |
| [00:51](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=51) | 두 판정 비교, 재검사와 새로고침 후 복원 |
| [01:04](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=64) | 기억나침반 문장의 과거 시점 확인 |
| [01:13](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=73) | 윤슬의 정본 눈 색, 충돌 표현과 근거 회차 |
| [01:20](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=80) | 별도 환경에서 120화·240버전 불러오기와 회차 검색 |
| [01:37](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=97) | 70개 합성 사례로 두 엔진 비교하기 |

## 직접 따라 하기

[라이브 데모](https://internalforces.github.io/StoryOps/)를 새 브라우저 프로필에서 엽니다. 기본 합성 작품 「황혼의 기록관」만 사용합니다. 파일을 가져오거나 계정을 만들 필요가 없습니다.

## 1. 한 문장에서 두 후보 판단하기

![번호로 연결한 원고와 검수 결과](demo/redesign/decisions.png)

1. 첫 화면에서 **충돌 4건**과 **문맥 1건**을 확인합니다. 원고 3문단의 **검은 눈**을 누릅니다.
2. [1화 근거 본문](https://internalforces.github.io/StoryOps/demo/storyops-demo.mp4#t=20)에서 윤슬의 눈이 은빛이라는 표현을 찾습니다. 눈 색을 바꿀 의도가 없었다면 창을 닫고 **오류 승인**을 선택합니다.
3. 같은 문장의 3번을 눌러 [2화 근거 본문](demo/redesign/evidence.png)을 확인합니다. 남쪽 탑에는 창문이 없습니다. 이번에는 윤슬에게만 보이는 환영을 작가가 의도했다고 가정해 **오탐 처리**합니다. 2번의 오류 승인이 유지되는지 확인합니다.
4. **문맥** 필터에서 기억나침반의 과거 설정을 읽고 **문맥 확인**을 선택합니다. **전체**로 돌아가 검수 수가 3/5인지 확인합니다. 상단에 **로컬 저장**이 표시된 뒤 새로고침하면 세 판정이 유지됩니다.

모바일에서는 [검사 원고](demo/redesign/mobile.png)와 [검사 결과](demo/redesign/mobile-review.png)를 전환합니다. 원문 번호를 누르면 해당 후보의 판정 근거가 열립니다.

## 2. 원고와 설정 바꿔 보기

**원고 편집**에서 아래 두 문장을 입력하고 **검사 실행**을 누릅니다. 키보드로는 Ctrl+Enter 또는 ⌘+Enter를 사용합니다.

```text
달의 문은 한낮에 열렸다.
사기꾼은 기억나침반이 항상 북쪽을 향한다고 말했다.
```

첫 문장은 월문의 별칭을 통해 개방 시간 설정에 연결됩니다. 두 번째 문장은 화자의 의도 때문에 문맥 확인이 필요합니다. **인물과 설정**에서 월문을 검색해 [별칭과 판정 규칙](demo/redesign/lore.png)을 확인합니다. 설정 편집에서는 [여러 근거 회차](demo/redesign/lore-evidence.png)를 연결할 수 있습니다.

검사창의 변경은 자동 저장되지 않습니다. **검사 원고 → 초안으로 저장**에서 회차 번호와 제목을 입력하고 **저장**을 누릅니다. **비공개 초안 저장됨**이 표시되면 **회차 불러오기**에서 새 초안을 확인하세요. 같은 번호로 다시 저장하면 이전 초안과 구분할 수 있도록 초안에 순서가 표시됩니다. 기존 회차를 직접 수정하려면 **작품과 회차**에서 [회차 편집](demo/redesign/mobile-editor.png)을 엽니다.

## 3. 두 엔진의 예측 대조하기

[평가 리포트](https://internalforces.github.io/StoryOps/#evaluation)에서 **평가 다시 실행**을 누릅니다. **원고 검사**는 문장에서 문맥을 추론하고 **문맥 제공**은 v2에 사례별 단서를 추가로 전달합니다. 기본 설정의 합성 회귀셋에서는 rule-v1이 14/70, rule-v2가 70/70을 통과합니다. 유형을 선택해 [문장별 예측과 검색 순위](demo/redesign/cases.png)를 대조하세요. 설정을 편집하면 결과가 바뀔 수 있습니다.

## 4. 120화 원고에서 특정 버전 찾기

> [!WARNING]
> 여기서부터는 현재 작품과 검수 기록을 교체합니다. 검사 중인 원고를 초안으로 저장하고 [데이터 관리](demo/redesign/data.png)에서 **백업 다운로드**를 눌러 파일을 보관하세요.

1. **데이터 관리 → 120화 규모 데모**를 선택하고 교체를 확인합니다.
2. [작업 현황](demo/redesign/scale.png)에서 120화와 240개 버전을 확인합니다.
3. **작품과 회차**에서 `120화`를 검색합니다. [초안과 정본](demo/redesign/scale-search.png) 중 하나를 선택하고 **원고 검사**를 누릅니다.
4. 기본 합성 예시로 돌아갈 때는 **데이터 관리 → 합성 데모 초기화**를 선택합니다. 이전에 다운로드한 작업은 **데이터 관리 → 백업 복원**에서 파일을 선택하고 날짜와 항목 수를 확인한 뒤 복원합니다.

## 참고 자료

공개 합성 원고를 실제 브라우저에서 검사하고 검수한 장면을 사용했습니다. 이해를 돕기 위해 화면을 확대하고 포인터, 밑줄, 한국어 자막을 덧붙였습니다. 내레이션은 로컬에서 Supertonic 3로 합성했습니다. 창문을 환영으로 해석하는 것은 작가의 판단을 보여 주기 위한 시연용 가정입니다.

[화면별 검증 기록](REDESIGN.md)과 [평가 지표의 해석](EVALUATION.md)을 함께 볼 수 있습니다.
