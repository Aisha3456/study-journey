/*
  Student Names: Aisha Sapargali, Arailym Syzdyk, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

/* Константы, валидация и расчёты — обычные функции без React */

// Координаты стартовой точки — Алматы
export const ALMATY = { lat: 43.2389, lon: 76.8897 };

// Скорость: сколько километров = 1 минута учёбы
export const SPEEDS = {
  walk: { label: "Ходьба", kmPerMinute: 80, icon: "🚶" },
  run: { label: "Бег", kmPerMinute: 120, icon: "🏃" },
  bike: { label: "Велосипед", kmPerMinute: 200, icon: "🚴" }
};

// Буквы латиницы, кириллицы и казахского алфавита
const LETTERS = "A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі";
const NAME_PATTERN = new RegExp(`^[${LETTERS}]+([ -][${LETTERS}]+)*$`);
const CITY_PATTERN = new RegExp(`^[${LETTERS}][${LETTERS} .'-]*$`);

function countLetters(text) {
  const matches = text.match(new RegExp(`[${LETTERS}]`, "g"));
  return matches ? matches.length : 0;
}

// Проверяет форму и возвращает объект с ошибками (пустой — значит всё верно)
export function validateForm({ name, city, mode }) {
  const errors = {};
  const cleanName = name.trim();
  const cleanCity = city.trim();

  // Имя: не пустое, только буквы
  if (cleanName === "") {
    errors.name = "Введи своё имя.";
  } else if (!NAME_PATTERN.test(cleanName)) {
    errors.name = "Имя должно содержать только буквы.";
  }

  // Город: не пустой, минимум 2 буквы, без цифр
  if (cleanCity === "") {
    errors.city = "Введи город назначения.";
  } else if (/\d/.test(cleanCity)) {
    errors.city = "Название города не должно содержать цифры.";
  } else if (countLetters(cleanCity) < 2 || !CITY_PATTERN.test(cleanCity)) {
    errors.city = "Город — минимум 2 буквы, без лишних символов.";
  }

  // Способ передвижения обязательно выбран
  if (!mode) {
    errors.mode = "Выбери способ передвижения.";
  }

  return errors;
}

// Расстояние между двумя точками на Земле (формула гаверсинусов), в км
export function getDistanceKm(from, to) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(to.lat - from.lat);
  const dLon = toRad(to.lon - from.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

// Правильное окончание: 1 минуту, 2 минуты, 5 минут
export function pluralMinutes(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "минуту";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "минуты";
  return "минут";
}

export function formatKm(km) {
  return Math.round(km).toLocaleString("ru-RU") + " км";
}

// Секунды → "MM:SS" или "H:MM:SS"
export function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
