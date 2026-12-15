# P9. Plan — локатор `handleValue`

Элемент: значение Handle (`/sweatshirt`) на карточке продукта в Admin (`/app`).

Старый локатор (`pages/admin/admin-product.page.ts`):

```ts
page
  .getByText('Handle', { exact: true })
  .locator('..')
  .getByRole('paragraph')
  .filter({ hasNotText: 'Handle' })
```

Поломка из Research: лишний `div` только вокруг `<p>Handle</p>`. `.locator('..')` поднимается в обёртку, соседний `<p>/sweatshirt</p>` в ней нет. Ошибка: `element(s) not found` (`docs/p9/run1.log`).

Рамка стратегий: `docs/p5/decision.md` важнее теории. Admin — без `data-testid`, не выдумывать; `getByRole` + accessible name, иначе `getByPlaceholder` / `getByLabel`. Запрещены XPath и порядковые индексы (`nth` / `.first()`). CSS-цепочки вроде `#app > div:nth-child(2)` — нет (`.cursor/rules/locators.mdc`).

Устойчивость — все четыре пункта сразу (P9 / `locators.mdc`): ровно одно совпадение на странице; не зависит от структуры DOM; не зависит от авто-генерируемых значений; не зависит от текста интерфейса и локализации.

Во фрагменте `docs/p9/admin-product.dom.html` у значения нет `data-testid`, `aria-label`, `aria-labelledby`, `name`, стабильного `id`. `id="radix:…"` — авто-генерируемые, не брать. Классы — Tailwind, не семантический признак.

DevTools на всей карточке продукта: вариант 1 — `aria-label` пустой (0 для `getByRole({ name })`); 2 — **1**; 3 — **57**; 4 — **1** (`P`); 5 — **1** (`/sweatshirt`); 6 — **1** (`/sweatshirt`).

## 1. Роль + имя

```ts
page.getByRole('paragraph', { name: '/sweatshirt', exact: true })
```

Соответствует приоритету Admin: `getByRole` с `name`. DevTools: один `<p>` с текстом `/sweatshirt`, `aria-label` пустой (`null`). Accessible name нет — `getByRole({ name: '/sweatshirt' })` узел не возьмёт. У `<p>Handle</p>` та же картина (P5: в snapshot `paragraph: Handle` — текст, не name).

`getByPlaceholder` / `getByLabel` здесь не к чему привязать: это не поле ввода.

| Пункт P9 | |
|---|---|
| Одно совпадение | Нет: name пустой, совпадений 0. Узлов `<p>/sweatshirt</p>` на странице 1, но `getByRole({ name })` их не берёт. |
| Без структуры DOM | Да. |
| Без авто-id | Да. |
| Без текста / локализации | Нет: `name` — это `/sweatshirt`. |

## 2. Текст (стабильного атрибута нет)

```ts
page.getByText('/sweatshirt', { exact: true })
```

Стабильного атрибута во фрагменте нет, `data-testid` не выдумываем. Остаётся видимый текст значения. README / `decision.md` текст для Admin не запрещают; теория против привязки к тексту — для кода приоритет у README.

DevTools: `p` с `textContent.trim() === '/sweatshirt'` — **1**.

| Пункт P9 | |
|---|---|
| Одно совпадение | Да: **1**. |
| Без структуры DOM | Да: обёртка `<p>Handle</p>` из Research не ломает. |
| Без авто-id | Да. |
| Без текста / локализации | Нет: ищет slug, тот же текст, что `toHaveText('/sweatshirt')`. Перевод «Handle» не влияет; смена handle ломает. |

## 3. Относительное положение

Не `locator('..')` и не `locator('+ p')` (внутренний `+ p` в Playwright ищет потомка, не CSS-соседа; P5). Без XPath и `nth`.

```ts
page
  .locator('div')
  .filter({ has: page.getByText('Handle', { exact: true }) })
  .getByRole('paragraph')
  .filter({ hasNotText: 'Handle' })
```

Якорь — подпись поля, значение — `<p>` в том же контейнере, который **содержит** «Handle», а не прямой родитель лейбла. Обёртка только `<p>Handle</p>` оставляет `/sweatshirt` в том же `div` строки.

DevTools: любой `div`, в котором есть `<p>Handle</p>`, затем все вложенные `<p>` без `Handle` — **57** узлов (`Default Store`, `Search`, `Orders`, `Products`, `Collections`, `Categories`, …). Якорь «содержит Handle» захватывает предков до лейаута, не строку поля.

| Пункт P9 | |
|---|---|
| Одно совпадение | Нет: **57**. |
| Без структуры DOM | Нет: контейнер `div`, который *содержит* лейбл. |
| Без авто-id | Да. |
| Без текста / локализации | Нет: якорь — подпись `Handle`. |

## 4. Роль `main` + текст значения

Не родитель лейбла и не `div`-фильтр. Лендмарк `main` в Admin стабилен (как `complementary` у сайдбара).

```ts
page.getByRole('main').getByText('/sweatshirt', { exact: true })
```

DevTools: в `main` узел с точным текстом `/sweatshirt` и без потомков — **1**, тег `P`. Сайдбар в `main` не входит.

| Пункт P9 | |
|---|---|
| Одно совпадение | Да: **1**. |
| Без структуры DOM | Частично: `main` — роль, не цепочка предков. Обёртка `<p>Handle</p>` не ломает. |
| Без авто-id | Да. |
| Без текста / локализации | Нет: тот же slug, что в варианте 2. |

## 5. Роль `paragraph` + шаблон slug

Без подписи «Handle» и без `locator('..')`. Во фрагменте с `/` начинается только значение Handle (Description — предложение, Subtitle/Material — `-`, Discountable — `True`).

```ts
page.getByRole('paragraph').filter({ hasText: /^\/[a-z0-9-]+$/ })
```

DevTools: `p` с `/^[a-z0-9-]+$/` после ведущего `/` — **1**, текст `/sweatshirt`.

| Пункт P9 | |
|---|---|
| Одно совпадение | Да: **1**. |
| Без структуры DOM | Да. Обёртка лейбла из Research не ломает. |
| Без авто-id | Да. |
| Без текста / локализации | Нет: шаблон — формат handle, не лейбл. Перевод «Handle» не ломает; другой slug/формат — да. |

## 6. Относительное, узкий контейнер строки

Вариант 3 дал 57, потому что якорь — любой `div`. Строка поля во фрагменте — `div` с `grid grid-cols-2`. Сайдбар такой сетки с «Handle» не содержит.

```ts
page
  .locator('div.grid.grid-cols-2')
  .filter({ has: page.getByText('Handle', { exact: true }) })
  .getByRole('paragraph')
  .filter({ hasNotText: 'Handle' })
```

DevTools: `div.grid.grid-cols-2`, внутри есть `<p>Handle</p>`, затем `<p>` без `Handle` — **1**, текст `/sweatshirt`. Tailwind-классы — не семантический атрибут.

| Пункт P9 | |
|---|---|
| Одно совпадение | Да: **1**. |
| Без структуры DOM | Нет: класс сетки + «содержит Handle». |
| Без авто-id | Да. |
| Без текста / локализации | Нет: якорь — «Handle». |

`data-testid` / `getByLabel` / `getByPlaceholder` / `getByTitle` / `getByAltText` для этого узла в DOM нет. Выдумать testid нельзя.

## Сводка P9

| | 1 совпадение | Без DOM | Без авто-id | Без текста / i18n |
|---|---|---|---|---|
| 1 роль+имя | нет (0) | да | да | нет |
| 2 `getByText('/sweatshirt')` | **1** | да | да | нет |
| 3 `div` ⊇ Handle | нет (**57**) | нет | да | нет |
| 4 `main` + slug | **1** | частично | да | нет |
| 5 `paragraph` + `/slug` | **1** | да | да | нет |
| 6 `grid-cols-2` + Handle | **1** | нет | да | нет |

Ни один кандидат не закрывает все четыре пункта: у `<p>/sweatshirt</p>` нет testid, name и стабильного атрибута.

## Выбор

Основной на Implement: **вариант 5** (`getByRole('paragraph').filter({ hasText: /^\/[a-z0-9-]+$/ })`).

DevTools: **1**. Нет оси родителя — обёртка Research не ломает. Нет `radix` и Tailwind. Нет подписи «Handle» (локализация лейбла не бьёт). Ассерт `toHaveText('/sweatshirt')` не совпадает с локатором один в один: ищем поле формата handle, проверяем конкретный slug.

Ни один кандидат не закрывает все четыре пункта P9 (нет testid / name). Из уникальных (2, 4, 5, 6) у пятого меньше привязок: не лейаут, не лейбл, не точная копия ассерта.

Не брать: 1 (0), 3 (57). 2 и 4 — tautology со slug. 6 — сетка + «Handle».

## Self-healing

Этому элементу **не нужен**.

Есть уникальный рабочий локатор (вариант 5). Self-healing — когда нет ни одного надёжного варианта. Вариант 3 (57) в цепочку не класть.
