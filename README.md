# GBS Research Floor

[![GBS Research Floor — 다섯 역할이 협업하는 3D 리서치 오피스](gbs-floor.png)](https://parkpython.github.io/gbs-research-floor/)

**100종목을 조사했는데 합계가 103이라면, 누가 발행을 멈출까?**

[3D 데모 실행](https://parkpython.github.io/gbs-research-floor/) · [English demo](https://parkpython.github.io/gbs-research-floor/?lang=en) · [실행 규칙](engine.js) · [테스트](engine.test.js)

GBS는 세 명이 함께 운영했던 투자 판단 지원 프로젝트입니다. 자료를 모으고, 해석하고, 검토한 내용을 팀이 읽을 보고서로 정리했습니다. 저는 개발과 운영을 맡아 에이전트 간 전달 규칙을 구체화하고, 각 단계의 결과물이 실제로 남았는지 확인했습니다.

이 저장소는 운영 과정에서 겪은 문제를 가상 데이터로 재구성한 인터랙티브 데모입니다. 원본 투자 전략, 운영 코드, 계좌, 메시지, 모델 호출은 포함하지 않습니다. 3D 데모 제작에 ChatGPT와 Codex를 활용했습니다.

## 세 가지 실행 경로

| 장면 | 확인할 동작 |
| --- | --- |
| [데이터 충돌과 재검수](https://parkpython.github.io/gbs-research-floor/?case=conflict) | 상승 61, 하락 34, 보합 8의 합계는 103입니다. 검수자가 발행을 막고 조사 담당이 중복 세 건을 수정합니다. |
| [정상 발행](https://parkpython.github.io/gbs-research-floor/?case=clean) | 자료, 판단, 최종 문서를 각각 검수합니다. 세 건의 승인과 문서가 모이면 발행합니다. |
| [중단 후 재개](https://parkpython.github.io/gbs-research-floor/?case=recovery) | 수집 작업이 성공해도 검수가 시작되지 않으면 발행할 수 없습니다. 마지막 집계를 유지한 채 검수부터 재개합니다. |

사무실을 드래그하면 회전합니다. 로봇이나 이름표를 선택하면 역할별 예시 지침을 읽을 수 있습니다. 실행 기록을 선택해 해당 단계로 이동하거나, 카메라 버튼으로 현재 구도의 표지 이미지를 저장할 수 있습니다.

## 역할과 검수

```mermaid
flowchart TD
  A[Main · 작업 배정] --> B[Research · 집계]
  B --> C{Red Team · 자료}
  C -->|반려| B
  C -->|통과| D[Judge · 해석]
  D --> E{Red Team · 판단}
  E -->|반려| D
  E -->|통과| F[Writer · 문서화]
  F --> G{Red Team · 문서}
  G -->|반려| F
  G -->|통과| H[Main · 발행]
```

위 그림은 설계상 전달 규칙입니다. 동일한 Red Team이 세 번 검토합니다. 화면에서는 자료 검수에서 되돌아가는 사례를 재현합니다. 판단과 문서 검수는 미리 구성한 통과 사례입니다.

### 운영하면서 달라진 두 가지

- **역할을 나눈 뒤에도 우회가 발생했습니다.** 메인 봇이 리포트를 혼자 작성하는 사례가 재발했습니다. 역할별 응답과 전달 기록을 대조하고, 문제가 생기면 원래 담당자에게 돌려보내는 규칙을 정했습니다.
- **작업 성공 표시와 최종 발행을 구분했습니다.** 수집 뒤에 멈춘 작업을 재개하면서 검수, 판단, 작성, 최종 문서까지 순서대로 확인했습니다. 데모에서는 이 차이를 단계별 승인 기록과 발행 조건으로 표현했습니다.

## 로컬 실행

저장소를 내려받고 [index.html](index.html)을 브라우저에서 열면 됩니다. WebGL 2 환경에서 3D 화면이 표시됩니다. 지원하지 않는 환경에서는 실행 기록과 지침을 볼 수 있습니다.

개발 환경은 Node.js 22와 npm입니다. 의존성을 설치한 뒤 소스를 변경하면 번들을 다시 만듭니다.

```sh
npm ci
npm test
npm run build
```

| 파일 | 담당 |
| --- | --- |
| [engine.js](engine.js) | 가상 집계 검증, 시나리오 상태, 발행 조건 |
| [floor.js](floor.js) · [art.js](art.js) | Three.js 장면, 인스턴싱, 캔버스 텍스처 |
| [main.js](main.js) | 재생, 탐색, 다국어, 보고서 열람 |
| [template.html](template.html) · [ui.css](ui.css) | 반응형 화면과 컨트롤 |
| [build.mjs](build.mjs) | HTML 한 파일로 묶는 esbuild 스크립트 |

## English

GBS Research Floor is a deterministic, bilingual 3D replay of an investment research workflow. Inspect five roles, follow a rejected handoff and check the publication conditions. Figures, prompts and timings are illustrative. The simulation runs locally without model calls, live market data, credentials or order execution.

Built with Three.js and esbuild. The bundled HTML includes the Three.js MIT license.
