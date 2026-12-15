# Agent instructions

Playwright Test + TypeScript (strict). Писать как в существующем коде: новый POM, тест и фикстура повторяют эталон, а не внешнюю теорию.

## Раскладка

- Page Objects — в `pages/`.
- Тесты — в `tests/`. Setup — `tests/auth/*.setup.ts`. Storefront — проект `chromium`; `tests/admin/` — проект `admin`.
- POM подключать через `fixtures/` (`test` / `expect` оттуда, не из `@playwright/test`).
- Helpers не плодить: брать из `helpers/`. Данные — `data/`, email не хардкодить.

## Правила
Читать и соблюдать:

- Локаторы — `.cursor/rules/locators.mdc` (стратегия: `docs/p5/decision.md`)
- POM — `.cursor/rules/pages.mdc`
- Тесты — `.cursor/rules/tests.mdc`

Auth: setup пишет `storageState` в `playwright/.auth/`; логин-тесты — `test.use({ storageState: SESSION_STORAGE_STATE })`. Стенд один — не предлагать `fullyParallel` / больше `workers`.

## Секреты

Не читать и не коммитить `.env` и `playwright/.auth/`.

## Документация библиотек

Перед API Playwright — Context7: сначала `resolve-library-id`, затем `query-docs`. Библиотека: Playwright (`/websites/playwright_dev`).
