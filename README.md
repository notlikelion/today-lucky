# today-lucky

GitHub Actions를 수동 실행해 Gemini로 오늘의 운세를 만들고, 로또 6/45 번호를 추첨해 GitHub Issue로 발행하는 프로젝트입니다.

## 실행 방법

1. 저장소의 **Settings → Secrets and variables → Actions**에서 아래 항목을 등록합니다.
2. **Actions → 오늘의 운세 생성 → Run workflow**를 선택해 수동 실행합니다.
3. 실행이 완료되면 저장소의 Issues에서 오늘의 운세와 로또 번호를 확인합니다.

### Repository secrets

| 이름 | 설명 |
| --- | --- |
| `GEMINI_API_KEY` | Google Gemini API 키 |
| `GITHUB_TOKEN` | 별도 등록 불필요. Actions가 자동 제공하는 토큰을 사용합니다. |

### Repository variables

| 이름 | 설명 | 예시 |
| --- | --- | --- |
| `GEMINI_MODEL` | 사용할 Gemini 모델 ID | `gemini-2.5-flash` |
| `GEMINI_PROMPT` | 운세 생성의 기본 지시문 | `친절하고 현실적인 오늘의 운세를 작성해 주세요.` |

`GITHUB_TOKEN`은 workflow의 `issues: write` 권한으로 Issue를 생성합니다. 별도 PAT를 만들 필요가 없습니다.

## 동작 흐름

```mermaid
flowchart TD
    A[Actions 탭에서 Run workflow] --> B[Node.js 환경 준비]
    B --> C[로또 추첨 테스트]
    C --> D[Gemini API 호출]
    D --> E[운세 제목 및 본문 생성]
    E --> F[Node crypto로 1~45 중 중복 없는 6개 추첨]
    F --> G[GitHub Issues API로 Issue 생성]
    G --> H[운세와 로또 번호 확인]
```

## 로또 추첨 규칙

- 1~45 사이의 숫자 6개를 중복 없이 추첨합니다.
- Node.js 내장 `crypto.randomInt`를 사용합니다.
- 결과는 오름차순으로 정렬해 표시합니다.
- 로또 번호는 무작위 결과이며 당첨을 보장하지 않습니다.

## 로컬 테스트

Node.js 22 이상에서 실행합니다.

```bash
node --test
```

실제 Issue 발행은 GitHub Actions에서 실행하도록 구성되어 있습니다. API 키나 토큰을 코드에 직접 작성하지 마세요.
