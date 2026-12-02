/*
  Student Names: [Ай — полное имя], [Ар — полное имя], [Ул — полное имя]
  Student IDs: [ID], [ID], [ID]
  Course: PED 379 — Web Programming
  Section: [Section number]
  Assignment: Midterm 2 Project
*/

import { useState, useRef, useEffect } from "react";
import { runAgent, hasAgentKey } from "../agent.js";

// Подписи для действий агента, которые показываем в чате
const ACTION_LABELS = {
  plan_route: "🧭 построил маршрут",
  start_timer: "▶️ запустил таймер",
  pause_timer: "⏸️ поставил на паузу",
  reset_timer: "🔄 сбросил таймер"
};

// Примеры запросов — по клику подставляются в поле ввода
const EXAMPLES = [
  "Я Айша, хочу на велосипеде в Рим, демо-режим",
  "Запусти таймер",
  "Поставь на паузу"
];

// Карточка 3: чат с ИИ-агентом. tools — функции приложения из App
export default function AgentChat({ tools }) {
  const [messages, setMessages] = useState([
    { role: "agent", text: "Привет! Напиши, куда хочешь «поехать» и как — я сам построю маршрут и запущу таймер." }
  ]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState("");
  const historyRef = useRef([]);   // история для Gemini (между сообщениями)
  const listRef = useRef(null);

  // Прокручиваем чат вниз при новом сообщении
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isThinking]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = input.trim();
    if (text === "") {
      setError("Напиши сообщение агенту.");
      return;
    }
    if (!hasAgentKey) {
      setError("Нет API-ключа: создай файл .env (см. README).");
      return;
    }

    setError("");
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setIsThinking(true);

    try {
      const result = await runAgent(historyRef.current, text, tools);
      historyRef.current = result.history;
      setMessages((prev) => [...prev, { role: "agent", text: result.reply, actions: result.actions }]);
    } catch (err) {
      console.warn("Ошибка агента:", err.message);
      setError("Проблема с подключением к интернету, попробуйте ещё раз");
    } finally {
      setIsThinking(false);
    }
  }

  return (
    <section className="card agent" id="agent" aria-labelledby="agent-title">
      <h2 className="card-title" id="agent-title">
        <span className="step-badge">3</span> ИИ-агент
      </h2>
      <p className="agent-hint">Не хочешь заполнять форму? Просто напиши агенту — он сделает всё сам.</p>

      <div className="agent-messages" ref={listRef} aria-live="polite">
        {messages.map((msg, index) => (
          <div key={index} className={"agent-msg agent-msg-" + msg.role}>
            {msg.actions && msg.actions.length > 0 && (
              <p className="agent-actions">
                {msg.actions.map((action) => ACTION_LABELS[action] || action).join(" · ")}
              </p>
            )}
            <p>{msg.text}</p>
          </div>
        ))}
        {isThinking && <div className="agent-msg agent-msg-agent agent-thinking">Агент думает…</div>}
      </div>

      <div className="agent-examples">
        {EXAMPLES.map((example) => (
          <button type="button" key={example} className="agent-chip" onClick={() => setInput(example)}>
            {example}
          </button>
        ))}
      </div>

      <form className="agent-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="agent-input" className="visually-hidden">Сообщение агенту</label>
        <input
          type="text"
          id="agent-input"
          placeholder="Например: я Ар, хочу пешком в Стамбул"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={isThinking}
        />
        <button type="submit" className="btn btn-primary" disabled={isThinking}>
          Отправить
        </button>
      </form>
      <p className="field-error" aria-live="polite">{error}</p>
    </section>
  );
}
