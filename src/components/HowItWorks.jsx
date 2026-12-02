/*
  Student Names: Sapargali Aisha, Syzdyk Araylym, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

// Данные для блока «Как это работает» — массив, который выводим через map()
const STEPS = [
  { title: "Форма", text: "Введи имя и город назначения" },
  { title: "Поиск города", text: "Мы найдём расстояние от Алматы" },
  { title: "Расчёт", text: "Превратим километры во время учёбы" },
  { title: "Путешествие", text: "Учись и двигайся к цели" }
];

export default function HowItWorks() {
  return (
    <section className="card how" id="how" aria-labelledby="how-title">
      <h2 id="how-title">Как это работает</h2>
      <ol className="how-steps">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <span className="how-num">{index + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
