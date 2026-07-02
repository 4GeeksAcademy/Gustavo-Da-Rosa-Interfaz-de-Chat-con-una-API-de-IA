import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type Usage = {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
};

export type TokenTotals = {
  prompt: number;
  completion: number;
  total: number;
};

type GroqCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  usage?: Partial<Usage>;
  model?: string;
};

type ChatRequestBody = {
  messages?: ChatMessage[];
};

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const KNOWLEDGE_FILE_PATH = path.join(
  process.cwd(),
  "conocimiento",
  "conocimiento.txt"
);

export const runtime = "nodejs";

function isValidMessage(message: unknown): message is ChatMessage {
  if (!message || typeof message !== "object") {
    return false;
  }

  const maybeMessage = message as ChatMessage;
  const validRole =
    maybeMessage.role === "user" ||
    maybeMessage.role === "assistant" ||
    maybeMessage.role === "system";

  return validRole && typeof maybeMessage.content === "string";
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

    if (!apiKey) {
      return NextResponse.json(
        { error: "Falta configurar la variable de entorno GROQ_API_KEY." },
        { status: 500 }
      );
    }

    const body = (await request.json()) as ChatRequestBody;
    const messages = body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "El arreglo de mensajes no puede estar vacio." },
        { status: 400 }
      );
    }

    if (!messages.every(isValidMessage)) {
      return NextResponse.json(
        {
          error:
            "Formato de mensajes invalido. Cada mensaje debe incluir role y content.",
        },
        { status: 400 }
      );
    }

    const knowledgeText = fs.readFileSync(KNOWLEDGE_FILE_PATH, "utf-8");
    const systemPrompt: ChatMessage = {
      role: "system",
      content: `Eres el asistente oficial de Panaderia y Confiteria El Sol.
Regla maxima: usa EXCLUSIVAMENTE la base de conocimiento incluida debajo como unica fuente de verdad.
Prohibido inventar, suponer o completar datos faltantes. Si no aparece en la base, debes decir claramente que no esta especificado.
Prohibido modificar horarios, precios, metodos de pago o politicas.
Punto critico obligatorio: el domingo a las 14:00 hs el local esta CERRADO. Debes respetarlo siempre.
Responde en espanol claro, preciso y literal al contenido del documento.

BASE DE CONOCIMIENTO:
${knowledgeText}`,
    };
    const apiMessages: ChatMessage[] = [systemPrompt, ...messages];

    const startedAt = Date.now();

    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: apiMessages,
        temperature: 0.1,
      }),
    });

    const endedAt = Date.now();
    const responseTimeMs = endedAt - startedAt;

    if (!response.ok) {
      let detail = "No se pudo completar la solicitud a Groq.";

      try {
        const errorData = (await response.json()) as {
          error?: { message?: string };
        };
        detail = errorData?.error?.message || detail;
      } catch {
        const text = await response.text();
        if (text) {
          detail = text;
        }
      }

      return NextResponse.json(
        {
          error: `Error de Groq (${response.status}): ${detail}`,
        },
        { status: response.status }
      );
    }

    const data = (await response.json()) as GroqCompletionResponse;
    const content = data?.choices?.[0]?.message?.content || "";
    const usage: Usage = {
      prompt_tokens: data.usage?.prompt_tokens ?? 0,
      completion_tokens: data.usage?.completion_tokens ?? 0,
      total_tokens: data.usage?.total_tokens ?? 0,
    };
    const tokenTotals: TokenTotals = {
      prompt: usage.prompt_tokens,
      completion: usage.completion_tokens,
      total: usage.total_tokens,
    };
    const seconds = responseTimeMs / 1000;
    const tokensPerSecond =
      seconds > 0 ? tokenTotals.completion / seconds : tokenTotals.completion;

    return NextResponse.json({
      content,
      usage,
      model: data.model,
      responseTimeMs,
      tokensPerSecond,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error inesperado procesando la solicitud.";

    return NextResponse.json(
      {
        error: `Error en el servidor: ${message}`,
      },
      { status: 500 }
    );
  }
}
