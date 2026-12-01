/*
  Student Names: Aisha Sapargali, Arailym Syzdyk, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

import { useState, useEffect } from "react";
import Header from "./components/Header.jsx";
import RouteForm from "./components/RouteForm.jsx";
import Journey from "./components/Journey.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import Footer from "./components/Footer.jsx";
import { fetchCity, hasApiKey } from "./api.js";
import { ALMATY, SPEEDS, getDistanceKm } from "./utils.js";

// Главный компонент: хранит общее состояние и передаёт его вниз через props
export default function App() {
  const [status, setStatus] = useState({ type: "info", text: "Заполни форму, чтобы построить маршрут." });
  const [isLoading, setIsLoading] = useState(false);
  const [trip, setTrip] = useState(null);       // данные маршрута
  const [elapsed, setElapsed] = useState(0);    // сколько секунд прошло
  const [isRunning, setIsRunning] = useState(false);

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

  // Вызывается формой, когда валидация прошла успешно
  async function handleValidSubmit({ name, city, mode, demo }) {
    setTrip(null);
    setElapsed(0);
    setIsRunning(false);

    if (!hasApiKey) {
      setStatus({ type: "error", text: "Нет API-ключа: создай файл .env (см. README)." });
      return;
    }

    setStatus({ type: "loading", text: "Ищем город…" });
    setIsLoading(true);

    try {
      const place = await fetchCity(city);

      if (!place.found) {
        setStatus({ type: "error", text: "Такой город не найден" });
        return;
      }

      const distance = getDistanceKm(ALMATY, place);
      const minutes = Math.max(1, Math.round(distance / SPEEDS[mode].kmPerMinute));
      // Демо-режим: 1 минута = 1 секунда
      const totalSeconds = demo ? minutes : minutes * 60;

      setTrip({ name, mode, place, distance, minutes, totalSeconds });
      setStatus({ type: "success", text: `Маршрут готов, ${name}! Нажми «Старт»` });
    } catch (error) {
      console.warn("Ошибка запроса:", error.message);
      setStatus({ type: "error", text: "Проблема с подключением к интернету, попробуйте ещё раз" });
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setIsRunning(false);
    setElapsed(0);
  }

  return (
    <>
      <Header />
      <main className="container">
        <section className="hero">
          <h1>Учись, чтобы добраться до города мечты</h1>
          <p>Выбери город — мы посчитаем расстояние от Алматы. Чем дальше город, тем дольше путь.</p>
        </section>

        <div className="cards">
          <RouteForm onValidSubmit={handleValidSubmit} isLoading={isLoading} />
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

        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
