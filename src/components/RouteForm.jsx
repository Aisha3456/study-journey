/*
  Student Names: Sapargali Aisha, Syzdyk Araylym, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

import { useState, useEffect } from "react";
import { SPEEDS, validateForm } from "../utils.js";

// Карточка 1: форма «Спланируй маршрут»
// onValidSubmit — функция из App, которую вызываем, когда данные верные
// prefill — данные от ИИ-агента: когда они приходят, форма заполняется сама
export default function RouteForm({ onValidSubmit, isLoading, prefill }) {
  // Значения полей (управляемые поля React)
  const [values, setValues] = useState({ name: "", city: "", mode: "", demo: false });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  // Когда агент прислал данные — показываем их в полях формы
  useEffect(() => {
    if (!prefill) return;
    setValues({ name: prefill.name, city: prefill.city, mode: prefill.mode, demo: prefill.demo });
    setErrors({});
    setMessage({ text: "Форму заполнил ИИ-агент ✨", type: "success" });
  }, [prefill]);

  // Один обработчик для всех полей: меняем нужное свойство по атрибуту name
  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setValues({ ...values, [name]: type === "checkbox" ? checked : value });
  }

  function handleSubmit(event) {
    event.preventDefault(); // не даём браузеру перезагрузить страницу

    const newErrors = validateForm(values);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setMessage({ text: "Исправь ошибки в форме.", type: "error" });
      return;
    }

    setMessage({ text: "Успешно! Данные приняты.", type: "success" });
    onValidSubmit({
      name: values.name.trim(),
      city: values.city.trim(),
      mode: values.mode,
      demo: values.demo
    });
  }

  return (
    <section className="card" id="route" aria-labelledby="route-title">
      <h2 className="card-title" id="route-title">
        <span className="step-badge">1</span> Спланируй маршрут
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="user-name">Твоё имя</label>
          <input
            type="text"
            id="user-name"
            name="name"
            placeholder="Например, Айша"
            autoComplete="given-name"
            value={values.name}
            onChange={handleChange}
            className={errors.name ? "invalid" : ""}
          />
          <p className="field-error" aria-live="polite">{errors.name}</p>
        </div>

        <div className="form-group">
          <label htmlFor="city">Город назначения</label>
          <input
            type="text"
            id="city"
            name="city"
            placeholder="Например, Париж"
            value={values.city}
            onChange={handleChange}
            className={errors.city ? "invalid" : ""}
          />
          <p className="field-error" aria-live="polite">{errors.city}</p>
        </div>

        <fieldset className="form-group modes">
          <legend>Способ передвижения</legend>
          <div className="mode-list">
            {Object.entries(SPEEDS).map(([key, speed]) => (
              <div key={key} className="mode-item">
                <input
                  type="radio"
                  id={"mode-" + key}
                  name="mode"
                  value={key}
                  checked={values.mode === key}
                  onChange={handleChange}
                />
                <label htmlFor={"mode-" + key} className="mode-card">
                  <span className="mode-icon" aria-hidden="true">{speed.icon}</span>
                  <span>
                    {speed.label} –<br />
                    {speed.kmPerMinute} км = 1 мин
                  </span>
                </label>
              </div>
            ))}
          </div>
          <p className="field-error" aria-live="polite">{errors.mode}</p>
        </fieldset>

        <div className="checkbox-row">
          <input
            type="checkbox"
            id="demo-mode"
            name="demo"
            checked={values.demo}
            onChange={handleChange}
          />
          <label htmlFor="demo-mode">Демо-режим: 1 минута = 1 секунда</label>
        </div>

        <button type="submit" className="btn btn-primary btn-wide" disabled={isLoading}>
          Найти маршрут
        </button>
        <p className={"form-message " + message.type} aria-live="polite">{message.text}</p>
      </form>
    </section>
  );
}
