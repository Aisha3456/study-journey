/*
  Student Names: [Ай — полное имя], [Ар — полное имя], [Ул — полное имя]
  Student IDs: [ID], [ID], [ID]
  Course: PED 379 — Web Programming
  Section: [Section number]
  Assignment: Midterm 2 Project
*/

/* Запрос к Gemini API: по названию города получаем его координаты в JSON */

// Настройки берутся из файла .env (он не загружается в GitHub)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODELS = [...new Set([import.meta.env.VITE_GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.8-flash"])];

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

// Оба интерфейса используют одни и те же правила повторов и выбора модели.
export async function geminiRequest(body) {
  let lastError;
  for (const model of MODELS) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
    for (let attempt = 0; attempt < 2; attempt++) {
      let response;
      try {
        response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(20000)
        });
        if (response.ok) return await response.json();
      } catch (error) {
        lastError = error;
        break;
      }

      const status = response.status;
      lastError = new Error("Gemini HTTP " + status);
      // Квота или недоступная модель: сразу пробуем запасную.
      if (status === 429 || status === 404) break;
      if (status < 500) throw lastError;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  throw lastError;
}

async function askGemini(prompt) {
  const data = await geminiRequest({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0 }
  });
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
