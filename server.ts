import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'node:path';
import { GoogleGenAI, Content } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;

function formatKoreanTime(date = new Date()): string {
  return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = req.body as {
      message?: unknown;
      history?: Array<{ role?: unknown; content?: unknown; lead?: unknown }>;
      userContext?: { name?: unknown; studyGoal?: unknown };
    };
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 2000) {
      res.status(400).json({ error: '질문 내용은 1~2000자 이내로 입력해 주세요.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API 키가 설정되지 않았습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.',
      });
      return;
    }

    const userName =
      typeof body.userContext?.name === 'string' ? body.userContext.name.trim().slice(0, 50) : '';
    const studyGoal =
      typeof body.userContext?.studyGoal === 'string'
        ? body.userContext.studyGoal.trim().slice(0, 200)
        : '';

    const studentContext = userName
      ? `\n현재 상담 중인 학습자 정보:\n- 이름: ${userName}\n- 주요 학습 목표: ${studyGoal || '기초 개념 다지기 및 학습 루틴 형성'}`
      : '';

    const systemInstruction = `당신은 웹 서비스 '물음표노트'의 1:1 학습 상담사입니다.
학생이 공부하다 막히는 개념, 문제 풀이 방향, 주간 학습 계획에 대해 질문하면 친절하고 구조적으로 안내해 주세요.
답변 작성 원칙:
1. 한국어로 자연스럽고 격려하는 어조로 답변하세요.
2. 첫 문장은 핵심 비유나 결론을 한 문장으로 짚어주세요.
3. 이어지는 설명은 실생활 비유, 핵심 포인트, 다음 학습 단계를 포함하여 2~4문장으로 간결하게 작성하세요.
4. 불필요한 마크다운 기호(#, **, \`\`\`) 남용을 피하고 읽기 좋은 평문 문단으로 답변하세요.${studentContext}`;

    const rawHistory = Array.isArray(body.history) ? body.history : [];

    const contentsHistory: Content[] = rawHistory
      .slice(-12)
      .filter(
        (item) =>
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.content === 'string' &&
          item.content.trim().length > 0
      )
      .map((item) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [
          {
            text:
              typeof item.lead === 'string' && item.lead.trim()
                ? `${item.lead}\n${item.content}`
                : String(item.content),
          },
        ],
      }));

    try {
      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        config: {
          systemInstruction,
        },
        history: contentsHistory,
      });

      const response = await chat.sendMessage({ message });
      const replyText = (response.text ?? '').trim();

      if (!replyText) {
        res.status(502).json({ error: '상담사 응답을 생성하지 못했습니다. 다시 시도해 주세요.' });
        return;
      }

      const nowTime = formatKoreanTime();
      const lines = replyText
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean);

      res.json({
        userMessage: {
          role: 'user',
          content: message,
          timestamp: nowTime,
        },
        assistantMessage:
          lines.length > 1
            ? {
                role: 'assistant',
                lead: lines[0],
                content: lines.slice(1).join('\n\n'),
                timestamp: nowTime,
              }
            : {
                role: 'assistant',
                content: replyText,
                timestamp: nowTime,
              },
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error('Gemini API error:', errorMessage);
      if (errorMessage.includes('PERMISSION_DENIED') || errorMessage.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error:
            'Gemini API 인증에 실패했습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.',
        });
        return;
      }
      if (errorMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: '요청 한도를 초과했습니다. 잠시 후 다시 질문해 주세요.',
        });
        return;
      }
      res.status(502).json({
        error: '학습 상담 응답을 가져오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`물음표노트 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
