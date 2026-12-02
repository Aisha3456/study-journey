/*
  Student Names: Sapargali Aisha, Syzdyk Araylym, Ulbala Abitay
  Student IDs: 240116079, 240116005, 240116060
  Course: PED 379 — Web Programming
  Section: 04-P
  Assignment: Midterm 2 Project
*/

import logo from "../../assets/images/logo.svg";

// Шапка сайта с логотипом и меню
export default function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#" className="logo">
          <img src={logo} alt="Логотип Study Journey: бегущий человек" width="44" height="44" />
          <span className="logo-text">Study Journey</span>
        </a>
        <nav className="main-nav" aria-label="Главное меню">
          <ul>
            <li><a href="#route">Маршрут</a></li>
            <li><a href="#journey">Путешествие</a></li>
            <li><a href="#how">Как это работает</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
