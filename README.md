# UI E2E-тесты для TestBoard (Playwright)

Автоматизированные end-to-end тесты на Playwright (JavaScript) для проверки публикации объявлений и работы с избранным на платформе TestBoard.

## Требования
- Node.js версии `22.15` или выше
- Учётная запись учебного пользователя на TestBoard

## Архитектура проекта
- `configs/` — загрузка и валидация `BASE_URL` и учётных данных из `.env`
- `helpers/` — API-хелперы для авторизации (`auth.js`) и управления тестовыми объявлениями (`advertisements.js`)
- `fixtures/` — Playwright-фикстуры для чистой сессии (`authedPage`), подготовки данных через API (`testAd`, `twoTestAds`) и гарантированной очистки (`registerAdForCleanup`) с проверкой владельца (`user_id`)
- `pages/` — классы Page Object Model (локаторы по `data-marker` и действия на страницах)
- `tests/create/` — 5 тестов публикации и валидации формы создания объявления
- `tests/favorites/` — 5 тестов работы с избранным от лица гостя (включая локальное сохранение и поиск)

## Настройка проекта

1. Установите зависимости:
   ```bash
   npm ci
   ```

2. Установите браузер Chromium для Playwright:
   ```bash
   npx playwright install chromium
   ```

3. Создайте локальный файл `.env` на основе `.env.example` и укажите данные учебного пользователя:
   ```env
   BASE_URL=https://testboard.avito.com
   E2E_USER_EMAIL=your-email@example.com
   E2E_USER_PASSWORD=your-password
   ```

## Запуск тестов

- Запуск всех тестов проекта:
  ```bash
  npx playwright test
  ```

- Запуск тестов лабораторной работы:
  ```bash
  npx playwright test tests/create tests/favorites
  ```

- Проверка стабильности (прогон каждого теста 3 раза подряд):
  ```bash
  npx playwright test tests/create tests/favorites --repeat-each=3
  ```

## Просмотр отчёта

Для просмотра HTML-отчёта и разбора падений через trace выполните:
```bash
npx playwright show-report
```
