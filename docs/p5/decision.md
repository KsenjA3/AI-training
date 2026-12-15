# P5. Research — вариант Б

## Выбранный вариант

**Вариант Б** — со стартовым фреймворком.

Причина: репозиторий уже есть; новый Page Object нужно писать как в существующем коде (структура `pages/`, фикстуры, README), а не задавать стек и стиль с нуля.

Приоритет у README: стратегия ниже снята с него, расхождения с теорией записаны отдельно и на код не влияют.

## Стек + стратегия локаторов

Значения из README (раздел Tech Stack, Architecture Rules, Authentication).

```
стек: Playwright Test + TypeScript (strict)
первичный признак: data-testid (`getByTestId`); область — родитель (`this.root.getByTestId(...)`)
запасной признак: роль, имя или placeholder (`getByRole`, `getByPlaceholder`) — Medusa Admin (`/app`), где нет data-testid
запрещено: XPath и порядковые индексы; `waitForTimeout` (ждать элемент или URL)
```

## Где README расходится с теорией

Требование теории: один первичный признак (`data-testid`), запасной — роль и доступное имя; запрет индекса / длинного XPath / привязки к тексту; в POM — методы чтения состояния; без `waitForTimeout`.

| Требование теории | README | Расхождение |
|---|---|---|
| Один первичный признак `data-testid` на все страницы | Storefront: `getByTestId`. Admin: «нет `data-testid`», сразу роль / имя / placeholder | Две стратегии по поверхности, а не «сначала testid, иначе роль». Пример: `login.page.ts` — `getByTestId`; `admin-orders.page.ts` — `getByRole('heading', { name: 'Orders' })` как основной локатор |
| Запасной признак — только роль и имя | Admin: роль, **имя или placeholder** | Лишний признак: `getByPlaceholder` теория не называет |
| Запрет привязки к тексту | Запрещены XPath и индексы. Имя в `getByRole({ name })` для Admin — рабочий способ | README не запрещает текст/имя; теория запрещает привязку к отображаемому тексту |
| В POM методы чтения состояния (текст ошибки, видимость блока) | «Actions in POM, assertions in tests»: локаторы и действия в классе, `expect(...)` в спеке | Состояние не читается методами POM. В `login.page.ts` ошибка — локатор `errorMessage`, не метод вроде `errorText()` / `isErrorVisible()` |
| Без `waitForTimeout` | Нет `waitForTimeout`; ждать элемент или URL; ESLint | Совпадает, расхождения нет |
