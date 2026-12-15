# Рефлексия — 11. Анализ CI/CD

Работали в Cursor по циклу Research → Plan → Implement → Verify. Вместо копипаста шаблонов 1–5 из обучающего материала вызывали Skill `ci-pipeline-analysis` и давали ссылки на GitHub Actions run (коннектор забирал YAML и полные логи). Это адаптация шаблонов «диагностика падения», «сравнение green/red», «улучшения пайплайна» и «тикет».

## Что делали в чате

1. **Research / Plan / Implement** — разбор red [49526972619](https://github.com/KsenjA3/AI-training/actions/runs/49526972619) vs green [49508119672](https://github.com/KsenjA3/AI-training/actions/runs/49508119672). Отчёт: `docs/p11/analize logs ci/2026-12-15-49526972619.md`. Диагноз: шаг Lint, `npm run lintt`, скрипта нет.
2. **Verify (одно изменение)** — в тестовой ветке `p11` только `lintt` → `lint` в `.github/workflows/playwright.yml`. Пакет YAML из пункта (c) (два job, cache, pin Node) не вносили.
3. Повторный прогон: Lint зелёный. Когда задали секреты стенда, e2e реально пошёл и упал уже на тестах — red [49547517405](https://github.com/KsenjA3/AI-training/actions/runs/49547517405).
4. Второй разбор vs green e2e на `main` [49547002953](https://github.com/KsenjA3/AI-training/actions/runs/49547002953). Отчёт: `docs/p11/analize logs ci/2026-12-15-49547517405.md`. Диагноз: ACC-01 ждёт `/orders`, AUTH-01 — хардкод email.
5. **Verify** — только ассерты: URL `/dk/account/profile`, email — `customer.email`. Timeout/retry/`continue-on-error` не трогали. Push `expect` → run [49550094947](https://github.com/KsenjA3/AI-training/actions/runs/49550094947): шаг Run Playwright tests **success** (браузеры ставились, e2e не skipped).

## Что получилось хорошо

- Полный лог + YAML + green того же job, а не хвост и не «очевидная» одна причина.
- Четыре категории гипотез; timeout/skip/retry явно как маскировка, не как корень.
- После Lint skill сразу пометил сломанные ассерты как скрытый риск (ещё до red с e2e).
- Правки в коде — ровно то, что в (e), без маскировки.

## Где скорректировали вывод

Диагнозы по логам (опечатка `lintt`; Expected ≠ Received в ACC-01/AUTH-01) совпали с повторными run, формулировку причины не меняли.

Скорректировали **объём предложения**: в (c) сразу шёл набор улучшений YAML (разнести lint и e2e, cache, pin `lts/*`). Если применить пачку вместе с фиксом, повторный run не доказал бы корень. Оставили одно изменение на прогон — как в шаге 4 задания.

Неточность green vs red в первом разборе: «последний success» [49508119672](https://github.com/KsenjA3/AI-training/actions/runs/49508119672) был без e2e (`SESSION_URL` пустой). Для `lintt` этого хватило; для проверки тестов это false-green. Тот же SHA после фикса Lint ещё раз «зеленел» на [49542073227](https://github.com/KsenjA3/AI-training/actions/runs/49542073227), пока Playwright был skipped. Во втором разборе сравнивали уже с run, где e2e реально прошёл.

Технически: первый запрос логов отдал хвост (~500 строк). Для e2e-падения начало job и шаг install не попали бы в выборку — запросили полный лог ещё раз.

## Что изменить в промпте / Skill в следующий раз

- Явно: «green того же job, где упавший step тоже исполнялся» (не success из‑за skip `if:`).
- «Полный лог job, не tail»; не применять (c), пока человек не выбрал одно изменение для Verify.
- Инструмент — Cursor + Skill + GitHub MCP, не Claude; шаблоны из материала сработали через Skill, отдельно в чат их не копировали.
