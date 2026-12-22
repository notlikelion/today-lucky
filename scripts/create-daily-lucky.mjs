import { drawLottoNumbers } from './lotto.mjs';

const requiredEnv = ['GEMINI_API_KEY', 'GEMINI_MODEL', 'GEMINI_PROMPT', 'GITHUB_TOKEN', 'GITHUB_REPOSITORY'];

function getKoreaDate() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function extractJson(text) {
  const cleaned = text.trim().replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/i, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) {
    throw new Error('Gemini 응답에서 JSON 객체를 찾을 수 없습니다.');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function generateFortune({ apiKey, model, prompt, date }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [{
          text: [
            prompt,
            '',
            `기준 날짜: ${date} (Asia/Seoul)`,
            '오늘의 운세를 한국어로 작성하세요.',
            '반드시 JSON 객체만 반환하세요. 형식: {"title":"이슈 제목","content":"마크다운 형식의 운세 본문"}',
            '제목은 짧고 날짜 또는 오늘의 운세를 포함하세요. 본문은 총운, 금전운, 애정운, 건강운, 오늘의 조언을 포함하되 과장된 확정 표현은 피하세요.',
          ].join('\n'),
        }],
      }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            content: { type: 'STRING' },
          },
          required: ['title', 'content'],
        },
        temperature: 0.8,
      },
    }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(`Gemini API 오류 (${response.status}): ${JSON.stringify(payload.error ?? payload)}`);
  }

  const generatedText = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!generatedText) {
    throw new Error('Gemini API가 텍스트 응답을 반환하지 않았습니다.');
  }

  const fortune = extractJson(generatedText);
  if (typeof fortune.title !== 'string' || !fortune.title.trim()
      || typeof fortune.content !== 'string' || !fortune.content.trim()) {
    throw new Error('Gemini 응답에 title 또는 content가 없습니다.');
  }

  return { title: fortune.title.trim(), content: fortune.content.trim() };
}

async function createIssue({ token, repository, title, body }) {
  const response = await fetch(`https://api.github.com/repos/${repository}/issues`, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, body, labels: [] }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(`GitHub Issue 생성 실패 (${response.status}): ${JSON.stringify(payload)}`);
  }
  return payload;
}

async function main() {
  for (const key of requiredEnv) {
    if (!process.env[key]?.trim()) {
      throw new Error(`필수 환경변수가 비어 있습니다: ${key}`);
    }
  }

  const date = getKoreaDate();
  const fortune = await generateFortune({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
    prompt: process.env.GEMINI_PROMPT,
    date,
  });

  const lottoNumbers = drawLottoNumbers();
  const body = [
    fortune.content,
    '',
    '## 🍀 오늘의 로또 번호',
    '',
    `**${lottoNumbers.map((number) => String(number).padStart(2, '0')).join(' · ')}**`,
    '',
    '> 로또 번호는 무작위 추첨 결과이며 당첨을 보장하지 않습니다. 재미로만 확인해 주세요.',
    '',
    `<sub>Generated at ${date} (Asia/Seoul) · GitHub Actions</sub>`,
  ].join('\n');

  const issue = await createIssue({
    token: process.env.GITHUB_TOKEN,
    repository: process.env.GITHUB_REPOSITORY,
    title: fortune.title,
    body,
  });

  console.log(`Issue 생성 완료: ${issue.html_url}`);
  console.log(`오늘의 로또 번호: ${lottoNumbers.join(', ')}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
