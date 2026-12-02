/*
  Student Names: [Ай — полное имя], [Ар — полное имя], [Ул — полное имя]
  Student IDs: [ID], [ID], [ID]
  Course: PED 379 — Web Programming
  Section: [Section number]
  Assignment: Midterm 2 Project
*/

/*
  ИИ-агент на Gemini API с вызовом функций (function calling).
  Агент не просто отвечает текстом: он сам решает, какой «инструмент»
  приложения вызвать (построить маршрут, запустить таймер и т.д.),
  получает результат и пишет ответ пользователю.
*/

import { geminiRequest, hasApiKey } from "./api.js";
const MAX_STEPS = 5; // сколько раз подряд агент может вызвать инструменты

// Инструкция для агента: кто он и как себя вести
const SYSTEM_PROMPT =
  "Ты — ИИ-агент приложения Study Journey. Приложение превращает учёбу в путешествие из Алматы " +
  "в выбранный город: чем дальше город, тем дольше нужно учиться. " +
  "Ты управляешь приложением через инструменты. " +
  "Чтобы построить маршрут, нужны имя пользователя, город назначения и способ передвижения: " +
  "ходьба/пешком = walk, бег = run, велосипед = bike. " +
  "Если чего-то не хватает, коротко спроси. Не придумывай имя за пользователя. " +
  "Если пользователь просит быстрый/демо-режим или «для презентации», ставь demo = true. " +
  "После построения маршрута назови расстояние и время учёбы и предложи запустить таймер. " +
  "Если инструмент вернул ошибку, объясни её простыми словами. " +
  "Отвечай по-русски, коротко и дружелюбно (1–3 предложения). " +
  "Помогай только с этим приложением и мотивацией к учёбе.";

// Описание инструментов, которые агент может вызывать
const TOOLS = [
  {
    functionDeclarations: [
      {
        name: "plan_route",
        description: "Заполняет форму и строит маршрут из Алматы в указанный город.",
        parameters: {
          type: "object",
          properties: {
            name: { type: "string", description: "Имя пользователя" },
            city: { type: "string", description: "Город назначения" },
            mode: {
              type: "string",
              enum: ["walk", "run", "bike"],
              description: "Способ передвижения: walk — ходьба, run — бег, bike — велосипед"
            },
            demo: { type: "boolean", description: "Демо-режим: 1 минута = 1 секунда" }
          },
          required: ["name", "city", "mode"]
        }
      },
      { name: "start_timer", description: "Запускает таймер учёбы (кнопка «Старт»)." },
      { name: "pause_timer", description: "Ставит таймер на паузу." },
      { name: "reset_timer", description: "Сбрасывает таймер к началу маршрута." }
    ]
  }
];

export const hasAgentKey = hasApiKey;

// Один запрос к Gemini со всей историей диалога
async function callGemini(contents) {
  return geminiRequest({
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    tools: TOOLS
  });
}

/*
  Главный цикл агента:
  1) отправляем сообщение пользователя;
  2) если модель просит вызвать инструмент — вызываем его и отправляем результат обратно;
  3) повторяем, пока модель не ответит обычным текстом.
  handlers — объект с функциями приложения: { plan_route, start_timer, ... }
*/
export async function runAgent(history, userText, handlers) {
  const contents = [...history, { role: "user", parts: [{ text: userText }] }];
  const actions = []; // какие инструменты вызвал агент (показываем в чате)

  for (let step = 0; step < MAX_STEPS; step++) {
    const data = await callGemini(contents);
    const content = data.candidates?.[0]?.content;
    if (!content || !content.parts) throw new Error("Пустой ответ модели");

    // Сохраняем ответ модели целиком (так требует Gemini для следующих шагов)
    contents.push({ ...content, role: "model" });

    const calls = content.parts.filter((part) => part.functionCall);

    // Инструменты не нужны — значит, это финальный текстовый ответ
    if (calls.length === 0) {
      const reply = content.parts
        .filter((part) => part.text && !part.thought)
        .map((part) => part.text)
        .join("")
        .trim();
      return { reply: reply || "Готово!", history: contents, actions };
    }

    // Выполняем каждый запрошенный инструмент и собираем результаты
    const results = [];
    for (const part of calls) {
      const { name, args, id } = part.functionCall;
      const handler = handlers[name];
      const result = handler
        ? await handler(args || {})
        : { ok: false, error: "Неизвестный инструмент" };
      actions.push(name);
      results.push({ functionResponse: { ...(id ? { id } : {}), name, response: result } });
    }
    contents.push({ role: "user", parts: results });
  }

  return {
    reply: "Не получилось выполнить за несколько шагов. Попробуй сформулировать иначе.",
    history: contents,
    actions
  };
}
