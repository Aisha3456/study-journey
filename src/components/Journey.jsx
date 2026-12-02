/*
  Student Names: Aisha Sapargali, Arailym Syzdyk, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

import { SPEEDS, formatKm, formatTime, pluralMinutes } from "../utils.js";

// Карточка 2: «В путь» — статус API, данные маршрута, дорожка и таймер
export default function Journey({ status, trip, elapsed, isRunning, onStart, onPause, onReset }) {
  const share = trip ? Math.min(1, elapsed / trip.totalSeconds) : 0;
  const percent = share * 100;
  const isFinished = trip !== null && elapsed >= trip.totalSeconds;
  const timeLeft = trip ? trip.totalSeconds - Math.min(elapsed, trip.totalSeconds) : 0;
  const place = trip?.place;

  return (
    <section className="card" id="journey" aria-labelledby="journey-title">
      <h2 className="card-title" id="journey-title">
        <span className="step-badge">2</span> В путь
      </h2>

      {/* Состояния API: загрузка / успех / не найдено / ошибка */}
      <p className={"status status-" + status.type} aria-live="polite">{status.text}</p>

      <div className="info-grid">
        <InfoBox icon="📍" label="Откуда:" value="Алматы, Казахстан" />
        <InfoBox
          icon="🏁"
          label="Куда:"
          value={place ? (place.country ? place.name + ", " + place.country : place.name) : "—"}
        />
        <InfoBox icon="📏" label="Расстояние:" value={trip ? formatKm(trip.distance) : "—"} />
        <InfoBox icon="⏱️" label="Время учёбы:" value={trip ? trip.minutes + " мин" : "—"} />
      </div>

      {/* Дорожка с человечком */}
      <div className="track">
        <div className="track-labels">
          <span>Алматы</span>
          <span>{place ? place.name : "Город мечты"}</span>
        </div>
        <div className="track-road">
          <span className="runner" style={{ left: percent + "%" }} aria-hidden="true">
            {trip ? SPEEDS[trip.mode].icon : "🏃"}
          </span>
          <div className="track-line"></div>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label="Прогресс путешествия"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={Math.round(percent)}
        >
          <div className="progress-fill" style={{ width: percent + "%" }}></div>
        </div>
      </div>

      <div className="timer-block">
        <p className="timer">{formatTime(timeLeft)}</p>
        <p className="passed">Пройдено: {trip ? formatKm(trip.distance * share) : "0 км"}</p>
      </div>

      <div className="controls">
        <button type="button" className="btn btn-primary" onClick={onStart}
          disabled={!trip || isRunning || isFinished}>
          Старт
        </button>
        <button type="button" className="btn btn-dark" onClick={onPause} disabled={!isRunning}>
          Пауза
        </button>
        <button type="button" className="btn btn-outline" onClick={onReset} disabled={!trip}>
          Сброс
        </button>
      </div>

      <p className="finish-message" aria-live="polite">
        {isFinished &&
          `Ты добрался до ${place.nameGenitive}! Ты учился ${trip.minutes} ${pluralMinutes(trip.minutes)}.`}
      </p>
    </section>
  );
}

// Маленький компонент для одного информационного блока
function InfoBox({ icon, label, value }) {
  return (
    <div className="info-box">
      <span className="info-icon" aria-hidden="true">{icon}</span>
      <div>
        <p className="info-label">{label}</p>
        <p className="info-value">{value}</p>
      </div>
    </div>
  );
}
