# StoryOps

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

장편을 집필하며 수백 회차의 초안과 정본, 인물과 세계관을 오가는 한국어 작가가 매일 장시간 사용한다.

## Product Purpose

작가는 새 문장과 이미 확정한 사실을 대조한다. 한 문장에 후보가 여러 건이어도 각각의 근거 회차를 확인하고 오류, 문맥, 오탐을 직접 판단할 수 있어야 한다.

## Positioning

로컬 검색과 규칙 판정이 근거를 제시하며, 최종 판단은 사람이 한다. 설명 가능한 근거가 자동화의 범위보다 우선한다.

## Operating Context

회차와 설정 편집, 원고 검사, 근거 대조와 검수, 이전 판단 확인을 반복한다. 작업 현황에서 규모와 처리 상태를 살피고 평가 리포트에서 엔진의 한계를 확인한다.

## Capabilities and Constraints

React 19, TypeScript, Vite, npm, GitHub Pages의 정적 경로를 유지한다. 원고와 판정은 기기 안에서 처리하고 IndexedDB와 기존 localStorage의 데이터 및 고유 ID를 보존한다. 직접 고른 비공개 매니페스트의 허용된 메타데이터만 가져온다.

## Evidence on Hand

공개 합성 작품은 src/data/seed.ts, 120화·240버전은 src/data/scaleDemo.ts, 7유형 70건의 합성 회귀셋은 src/data/evaluation.ts에 있다. 회귀 통과율로 일반 원고 정확도를 추정할 수 없다.

## Product Principles

- 판단하는 동안 원문과 근거에 즉시 닿는다.
- 동일 문장의 여러 설정은 독립적으로 판정한다.
- 불확실성과 저장 상태를 드러낸다.
- 비공개 원고 없이 합성 데이터로 검증한다.

## Accessibility & Inclusion

데스크톱, 태블릿, 모바일에서 한글 가독성, 키보드 탐색, 포커스, 대비, 터치 영역과 스크린 리더 이름을 보장한다.
