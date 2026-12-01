/*
  Student Names: Aisha Sapargali, Arailym Syzdyk, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

/* Запрос к Gemini API: по названию города получаем его координаты в JSON */

// Настройки берутся из файла .env (он не загружается в GitHub)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = import.meta.env.VITE_GEMINI_MODEL || "gemini-3.8-flash";

export const hasApiKey = Boolean(API_KEY);

function buildPrompt(city) {
  return (
    'Ты — геокодер. Пользователь ввёл название города: "' + city + '". ' +
    "Если это реально существующий город, верни JSON: " +
    '{"found": true, "name": "название по-русски в именительном падеже", ' +
    '"nameGenitive": "название по-русски в родительном падеже (до чего? например: до Парижа)", ' +
    '"country": "страна по-русски", "lat": широта числом, "lon": долгота числом}. ' +
    'Если такого города нет, верни {"found": false}. Верни только JSON.'
  );
}

// Запрос к Google Gemini API
async function askGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0 }
    })
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  const data = await response.json();
  const parts = data.candidates?.[0]?.content?.parts || [];
  return parts.find((part) => part.text && !part.thought)?.text;
}

// Главная функция: возвращает { found: false } или данные города
export async function fetchCity(city) {
  const prompt = buildPrompt(city);
  const text = await askGemini(prompt);
  if (!text) return { found: false };

  const result = JSON.parse(text);

  // Проверяем, что координаты — настоящие числа
  const lat = Number(result.lat);
  const lon = Number(result.lon);
  const coordsOk =
    Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

  if (result.found !== true || !coordsOk) return { found: false };

  return {
    found: true,
    name: result.name || city,
    nameGenitive: result.nameGenitive || result.name || city,
    country: result.country || "",
    lat,
    lon
  };
}
