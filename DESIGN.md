---
name: StoryOps
description: 장편 원고의 문장과 정본 근거를 한눈에 대조하는 교정지
colors:
  blue: "#0649ed"
  blue-hover: "#0439bf"
  ink: "#101931"
  muted: "#53617b"
  paper: "#ffffff"
  canvas: "#eff3fa"
  tint: "#edf3ff"
  line: "#d1dced"
  edge: "#bccbe0"
  field-border: "#a8b7d0"
  button-border: "#a0b1d0"
  focus: "#2954c5"
  conflict: "#c94a00"
  conflict-mark: "#fee7d2"
  conflict-number: "#ba4100"
  context: "#813ad7"
  context-mark: "#eee1ff"
  context-number: "#7130b7"
  evidence: "#ebf2fc"
  evidence-border: "#cfdefa"
  selected: "#dbe7ff"
  danger: "#af3117"
  good: "#07624d"
  good-tint: "#e2f5ef"
typography:
  headline:
    fontFamily: "Pretendard Variable, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 790
    lineHeight: 1.35
    letterSpacing: "-.035em"
  title:
    fontFamily: "Pretendard Variable, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 740
    lineHeight: 1.35
    letterSpacing: "-.025em"
  body:
    fontFamily: "Pretendard Variable, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: ".9375rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-.015em"
  label:
    fontFamily: "Pretendard Variable, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "12px"
    fontWeight: 650
    lineHeight: 1.55
    letterSpacing: "-.015em"
  manuscript-title:
    fontFamily: "Noto Serif KR Variable, AppleMyungjo, Batang, serif"
    fontSize: "1.75rem"
    fontWeight: 720
    lineHeight: 1.5
    letterSpacing: "-.04em"
  manuscript:
    fontFamily: "Noto Serif KR Variable, AppleMyungjo, Batang, serif"
    fontSize: "1.25rem"
    fontWeight: 520
    lineHeight: 1.95
    letterSpacing: "-.025em"
rounded:
  mark: "4px"
  chip: "5px"
  marker: "6px"
  control: "7px"
  evidence: "8px"
  surface: "12px"
  dialog: "14px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  gutter: "clamp(24px, 2.35vw, 48px)"
  panel-gap: "clamp(16px, 1.45vw, 24px)"
  panel-padding: "clamp(16px, 1.55vw, 26px)"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "8px 15px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.blue-hover}"
    textColor: "{colors.paper}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 15px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.danger}"
    rounded: "{rounded.control}"
    padding: "8px 15px"
    height: "40px"
  button-icon:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    size: "40px"
  text-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
    height: "42px"
  nav-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.blue}"
  filter-selected:
    backgroundColor: "{colors.selected}"
    textColor: "#102851"
    rounded: "{rounded.control}"
    height: "37px"
    padding: "0 18px"
  surface:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.surface}"
  conflict-marker:
    backgroundColor: "{colors.conflict}"
    textColor: "{colors.paper}"
    rounded: "{rounded.marker}"
    size: "26px"
  context-marker:
    backgroundColor: "{colors.context}"
    textColor: "{colors.paper}"
    rounded: "{rounded.marker}"
    size: "26px"
  evidence:
    backgroundColor: "{colors.evidence}"
    textColor: "{colors.ink}"
    rounded: "{rounded.evidence}"
    padding: "10px 15px 8px"
---

# Design System: StoryOps

## Overview

**Creative North Star: "문장 교정지"**

차분한 청색 산수화 아래 흰 종이를 펼치고, 작성한 문장과 확정된 설정을 대조한다. 장시간 작업을 고려하여 글을 읽는 영역은 명조체로, 명령과 판정은 고딕체로 조판한다. 주황과 보라의 번호는 원고와 검수 목록을 잇는 주석이다.

공통 화면은 문서 편집 도구의 밀도와 구분선을 유지한다. 청색은 실행과 선택, 이동 가능한 근거를 지시한다. 산수화는 화면 표제에서 작품의 창작 분위기를 전달하며 넓은 작업면은 차분한 흰색으로 유지한다.

**Key Characteristics:**

- 흰 종이와 옅은 청회색 바탕, 가는 구분선
- 본문용 한글 명조체와 조작용 한글 고딕체
- 대응하는 번호와 주석으로 이어지는 문장과 근거
- 공통 상단 탐색, 산수화 표제와 작품 전환

## Colors

### Primary

- 선명한 청색 (`blue`)은 검사, 저장, 추가, 활성 탐색과 근거 링크에 쓴다. 실행 버튼은 호버·활성 상태에서 진한 `blue-hover`로 바뀐다.
- 옅은 청색 계열 (`tint`, `selected`, `evidence`)은 선택 목록, 필터, 근거 인용에 쓴다.

### Secondary

- 충돌은 주황 (`conflict`, `conflict-mark`, `conflict-number`), 문맥 확인은 보라 (`context`, `context-mark`, `context-number`)로 표현한다. 본문에는 옅은 밑칠과 번호, 검수 행에는 진한 번호표를 쓴다.
- 처리 성공은 `good`과 `good-tint`, 실패와 삭제는 `danger`로 표시한다. 리포트는 라벨이 있는 청색·회청색 비교 막대와 정본·초안 색상을 사용한다.

### Neutral

- `paper`는 작업면과 입력, `canvas`는 앱 배경과 일부 표·인용의 바탕이다. `ink`는 본문과 명령, `muted`는 메타데이터, `line`과 `edge`는 내부 구분선과 외곽선이다.
- 조작 가능한 윤곽에는 `field-border`, `button-border`를 쓰고 키보드 포커스에는 `focus`를 쓴다.

**The Annotation Rule.** 충돌과 문맥은 색, 대응 번호, 판정 텍스트를 함께 사용한다. 같은 문장의 후보마다 고유 번호를 유지한다.

## Typography

Pretendard Variable은 탐색, 명령, 목록, 통계에 사용한다. Noto Serif KR Variable은 원고 제목·문장, 회차 본문, 정본 인용에 사용한다. 두 가변 폰트는 로컬 자산으로 제공하며 시스템 한글 글꼴을 대체 글꼴로 둔다.

- 화면 표제는 34px·790, 공통 섹션 제목은 20px·740, 조작용 본문은 15px·400이 기본이다. 상태 라벨과 보조 정보는 주로 12–14px에 배치한다.
- 교정지 제목은 28px·720, 원고 본문은 20px·520에 행간 1.95다. 1500px부터 본문은 23px·480, 좁은 화면(590px 이하)에서는 17px로 조정한다.
- 한글은 어절 단위로 줄을 바꾸며, 긴 식별자는 잘리지 않게 줄바꿈한다. 수량, 번호, 통계에는 폭이 일정한 숫자를 사용한다.

## Layout

- 데스크톱 공통 컨테이너는 최대 1570px, 좌우 여백은 `gutter`, 작업면 간격은 `panel-gap`을 기준으로 한다. 외곽에 1px 선을 두고 내부는 대개 16–24px 여백을 사용한다.
- 비교 작업대는 원고와 검수 목록을 1.42:1 비율로 나란히 펼친다. 1000px 이하는 1.15:1, 859px 이하는 원고와 결과를 전환하는 단일 작업면이다. 데스크톱 원고와 검수 목록은 각각 스크롤하며, 모바일은 페이지 스크롤을 사용한다.
- 회차·설정 색인은 목록과 선택된 상세를 나누고, 800px 이하는 목록과 상세 사이를 돌아가기 버튼으로 오간다. 리포트도 800px 이하에서 한 열로 정리하며 문장별 평가 표를 문장과 세 개의 판정 칸으로 재배치한다.
- 859px 이하에서 다섯 도구를 하단 고정 탐색으로 옮기고 화면 안전 영역을 반영한다. 590px 이하의 공통 여백은 12px, 주요 버튼 높이는 44px 이상이다.

## Elevation & Depth

종이와 바탕의 색 차이, 1px 외곽과 내부 구분선으로 영역을 구별한다. 선택 행과 인용은 연한 청색으로 강조한다. 상호작용에는 짧은 색 전환(160ms, `cubic-bezier(.16, 1, .3, 1)`)을 사용한다. 시스템의 모션 감소 설정을 적용한다.

- 대화상자: `0 22px 64px rgb(12 29 74 / 18%)` 그림자와 `rgb(12 23 53 / 42%)` 배경 가림으로 작업 흐름 위에 배치한다.

## Shapes

큰 작업면은 12px, 대화상자는 14px 둥근 모서리다. 버튼과 입력은 7px, 내부 근거 블록은 8px, 주석과 상태표시는 4–6px이다. 행 목록은 사각 면과 얇은 구분선을 반복한다. 아이콘은 편집과 탐색의 의미를 전달하는 선형 Lucide를 사용한다.

## Components

### Buttons / Fields

- 기본 버튼은 청색 바탕에 흰 글자, 보조 버튼은 흰 바탕에 청회색 윤곽, 삭제 버튼은 적갈색 글자와 연한 적색 윤곽이다. 기본 최소 높이 40px, 버튼 제목 15px·600, 모바일 주요 버튼 44px이다.
- 아이콘 전용 버튼은 기본 40×40px로, 호버 시 옅은 청색 면을 사용하고 접근 가능한 이름을 제공한다. 비활성 버튼은 투명도 .55를 적용한다.
- 입력은 42px 최소 높이, 9px 12px 내부 여백, 1px 윤곽이다. 키보드 포커스는 일반 조작에 3px 외곽선과 3px 간격, 입력에 2px 외곽선과 1px 간격을 적용한다.

### Navigation / Filters

- 상단 탐색은 펼친 책 로고와 가로 도구 항목, 활성 항목의 3px 청색 밑줄로 구성한다. 모바일에서는 아이콘을 위, 짧은 도구 이름을 아래 배치하고 선택선을 상단으로 옮긴다.
- 교정지 결과 필터와 색인 필터는 실제 수량과 활성 상태를 표시한다. 선택된 결과 필터는 옅은 청색 면, 충돌과 문맥 필터는 각각 색점과 텍스트를 쓴다.

### Surfaces / Lists

- 큰 작업면은 흰 바탕과 1px 외곽선으로 구성한다. 행 목록은 호버에 바탕색, 선택 시 청색 틴트를 사용하고 제목과 메타데이터의 굵기와 색을 분명히 구별한다.
- 표와 리포트는 수량·단위·판정 이름을 함께 표시한다. 수평 막대와 정렬된 행으로 비교하며 선택 가능한 항목은 링크 또는 버튼으로 제공한다.

### Manuscript annotations / Evidence

- 원고의 어절에 옅은 주황 또는 보라 밑칠과 고딕 위첨자 번호를 붙인다. 고른 번호는 더 진한 밑칠과 밑줄로 표현하고 대응 검수 행을 연다.
- 검수 목록에는 26px 번호표와 설정명, 펼침 상태, 판정 근거를 배치한다. 펼친 행의 연청색 근거 블록에는 정본 제목, 설명 또는 인용, 근거 회차 링크가 이어진다. 승인·오탐 처리는 바로 아래에 둔다. 모바일 결과 패널은 해당 원문도 보여 준다.

## Do's and Don'ts

### Do

- **Do** 문장은 명조체, 조작과 통계는 고딕체를 사용한다.
- **Do** 색·번호·텍스트로 판정 종류와 선택 상태를 함께 전달한다.
- **Do** 넓은 종이 면, 정렬된 행, 1px 구분선으로 정보의 계층을 만든다.
- **Do** 실제 수량과 상태를 표시하고 근거 회차에 직접 연결한다.

### Don't

- **Don't** 근거를 가리는 장식 이미지나 겹치는 카드 그림자를 사용하지 않는다.
- **Don't** 주황과 보라를 일반 실행 버튼의 장식색으로 사용하지 않는다.
- **Don't** 합성 시안의 수량과 점수를 화면 값으로 고정하지 않는다.
