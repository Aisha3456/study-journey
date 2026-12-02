/*
  Student Names: [Ай — полное имя], [Ар — полное имя], [Ул — полное имя]
  Student IDs: [ID], [ID], [ID]
  Course: PED 379 — Web Programming
  Section: [Section number]
  Assignment: Midterm 2 Project
*/

import { useState, useEffect, useRef } from "react";
import Header from "./components/Header.jsx";
import RouteForm from "./components/RouteForm.jsx";
import Journey from "./components/Journey.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import AgentChat from "./components/AgentChat.jsx";
import Footer from "./components/Footer.jsx";
import { fetchCity, hasApiKey } from "./api.js";
import { ALMATY, SPEEDS, getDistanceKm, validateForm } from "./utils.js";

// Главный компонент: хранит общее состояние и передаёт его вниз через props
export default function App() {
  const [status, setStatus] = useState({ type: "info", text: "Заполни форму, чтобы построить маршрут." });
  const [isLoading, setIsLoading] = useState(false);
  const [trip, setTrip] = useState(null);       // данные маршрута
  const [elapsed, setElapsed] = useState(0);    // сколько секунд прошло
  const [isRunning, setIsRunning] = useState(false);
  const [prefill, setPrefill] = useState(null); // данные, которыми агент заполняет форму

  // Актуальные значения для агента (он работает асинхронно, поэтому храним их в ref)
  const tripRef = useRef(null);
  const elapsedRef = useRef(0);
  useEffect(() => { tripRef.current = trip; }, [trip]);
  useEffect(() => { elapsedRef.current = elapsed; }, [elapsed]);

  // Таймер: пока isRunning = true, каждую секунду увеличиваем elapsed
  useEffect(() => {
    if (!isRunning) return;
    const timerId = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timerId); // останавливаем при паузе
  }, [isRunning]);

  // Когда время вышло — останавливаем таймер
  useEffect(() => {
    if (trip && elapsed >= trip.totalSeconds) {
      setIsRunning(false);
    }
  }, [elapsed, trip]);

  // Строит маршрут: используется и формой, и ИИ-агентом. Возвращает результат для агента
  async function planRoute({ name, city, mode, demo }) {
    setTrip(null);
    tripRef.current = null;
    setElapsed(0);
    setIsRunning(false);

    if (!hasApiKey) {
      setStatus({ type: "error", text: "Нет API-ключа: создай файл .env (см. README)." });
      return { ok: false, error: "Нет API-ключа" };
    }

    setStatus({ type: "loading", text: "Ищем город…" });
    setIsLoading(true);

    try {
      const place = await fetchCity(city);

      if (!place.found) {
        setStatus({ type: "error", text: "Такой город не найден" });
        return { ok: false, error: "Такой город не найден" };
      }

      const distance = getDistanceKm(ALMATY, place);
      const minutes = Math.max(1, Math.round(distance / SPEEDS[mode].kmPerMinute));
      // Демо-режим: 1 минута = 1 секунда
      const totalSeconds = demo ? minutes : minutes * 60;

      const newTrip = { name, mode, place, distance, minutes, totalSeconds };
      setTrip(newTrip);
      tripRef.current = newTrip;
      setStatus({ type: "success", text: `Маршрут готов, ${name}! Нажми «Старт»` });
      return {
        ok: true,
        city: place.name,
        country: place.country,
        distance_km: distance,
        study_minutes: minutes,
        demo: Boolean(demo)
      };
    } catch (error) {
      console.warn("Ошибка запроса:", error.message);
      setStatus({ type: "error", text: "Проблема с подключением к интернету, попробуйте ещё раз" });
      return { ok: false, error: "Проблема с подключением к интернету" };
    } finally {
      setIsLoading(false);
    }
  }

  // Вызывается формой, когда валидация прошла успешно
  function handleValidSubmit(data) {
    planRoute(data);
  }

  function handleReset() {
    setIsRunning(false);
    setElapsed(0);
  }

  // Инструменты, которые может вызывать ИИ-агент
  const agentTools = {
    plan_route: async ({ name = "", city = "", mode = "", demo = false }) => {
      // Агент тоже проходит ту же валидацию, что и форма
      const errors = validateForm({ name: String(name), city: String(city), mode: SPEEDS[mode] ? mode : "" });
      if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
      }
      // Показываем в форме, что её заполнил агент
      setPrefill({ name: name.trim(), city: city.trim(), mode, demo: Boolean(demo), key: Date.now() });
      return planRoute({ name: name.trim(), city: city.trim(), mode, demo: Boolean(demo) });
    },
    start_timer: () => {
      const current = tripRef.current;
      if (!current) return { ok: false, error: "Сначала нужно построить маршрут" };
      if (elapsedRef.current >= current.totalSeconds) {
        return { ok: false, error: "Путешествие уже завершено, сначала сбрось таймер" };
      }
      setIsRunning(true);
      return { ok: true };
    },
    pause_timer: () => {
      setIsRunning(false);
      return { ok: true };
    },
    reset_timer: () => {
      if (!tripRef.current) return { ok: false, error: "Маршрут ещё не построен" };
      handleReset();
      return { ok: true };
    }
  };

  return (
    <>
      <Header />
      <main className="container">
        <section className="hero">
          <h1>Учись, чтобы добраться до города мечты</h1>
          <p>Выбери город — мы посчитаем расстояние от Алматы. Чем дальше город, тем дольше путь.</p>
        </section>

        <div className="cards">
          <RouteForm onValidSubmit={handleValidSubmit} isLoading={isLoading} prefill={prefill} />
          <Journey
            status={status}
            trip={trip}
            elapsed={elapsed}
            isRunning={isRunning}
            onStart={() => setIsRunning(true)}
            onPause={() => setIsRunning(false)}
            onReset={handleReset}
          />
        </div>

        <AgentChat tools={agentTools} />

        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
