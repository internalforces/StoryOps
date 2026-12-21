---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/Continuity.tsx","src/Library.tsx","src/Reports.tsx","src/styles.css"]
---

# 연속성 검사

장편 작가가 문장을 읽고, 겹치는 설정도 근거별로 각각 검수한다. 연표의 가로 탐색 부담과 색인의 주제 전환을 줄인 [문장 교정지](../mocks/option1.png)를 기준 시안으로 선택했다.

| 화면 요소 | 구현과 조판 |
| --- | --- |
| 첫 줄 | HTML 내비게이션 5개, 활성 밑줄, SVG 펼친 책과 StoryOps, 저장 상태, 데이터 메뉴 |
| 표제 | 한글 32px 굵은 고딕, 작품 전환, 청색 산수화는 독립 생성한 public/landscape.webp |
| 작업대 | 1586px 기준 양쪽 36px, 간격 22px, 비율 58.7 대 41.3, 모서리 12px, 얇은 1px 테두리와 평면 |
| 시안 표본 | 바탕 #eff3fa, 종이 #fefefe, 실행 #024df9, 충돌 #fee7d2, 근거 #ebf2fc |
| 원고 | 명조 20~22px, 제목 28~30px, 행 번호, 주황·보라 밑표시와 위첨자 버튼, 분량과 편집 |
| 검사 실행 | 파란 HTML 버튼과 Lucide ScanLine, 대기 및 실행 중을 구분 |
| 결과 | 필터와 검수 수, 번호순 접기 목록, 한 항목을 열면 문장·판정 이유·근거 회차·행동이 한 번에 보인다. 선택하면 본문의 해당 표현과 번호가 함께 강조된다. |
| 적응 | 좁은 화면은 하단 탐색, 원고와 결과 전환. 규칙 점수와 수량은 실시간 계산. 시안의 장식 숫자는 쓰지 않는다. |
