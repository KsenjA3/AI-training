# P5. Verify — правки к выдаче модели

Прогоны: `run1.log` — 8 passed (первая выдача `handleValue`/`statusBadge`); `run2.log` / `run3.log` — падение ADM-03 на `handleValue`; `run4.log` — 8 passed.

Стратегия: `decision.md`. Приоритет у README: Admin — роль / имя / placeholder; запрет XPath и индексов; состояние — локатор, `expect` в спеке.

## Было → стало → почему → ограничение в промпте

1. **statusBadge**  
   было: `page.getByText('Published', { exact: true })`  
   стало: `page.getByRole('heading', { level: 1 }).locator('..').locator('span')`  
   почему: локатор совпадал с текстом статуса; Draft оставил бы бейдж, но сломал бы поиск. Текст остаётся в `expect` (`run4`).  
   ограничение: не ищи элемент по отображаемому статусу; найди узел по роли/структуре, текст проверяй в тесте.

Пункты 2–4 — одна цепочка по `handleValue`. В коде сейчас только итог пункта 4 (как в `run1` / `run4`). Пункты 2–3 в класс не остались.

2. **handleValue (ревью, промежуточно)**  
   было: рабочий `getByText('Handle', { exact: true }).locator('..').getByRole('paragraph').filter({ hasNotText: 'Handle' })`  
   стало (не финал): `getByRole('paragraph', { name: 'Handle', exact: true }).locator('+ p')`  
   почему: в ревью казалось, что роль+имя и соседний `p` устойчивее `getByText`.  
   ограничение: не меняй зелёный локатор на `getByRole({ name })` без accessibility tree; `locator('+ p')` не брать как соседа.

3. **handleValue (`run2.log`, промежуточно)**  
   было: `.locator('+ p')`  
   стало (ещё не финал): тот же `getByRole({ name: 'Handle' })`, но значение через `locator('..')` и `filter({ hasNotText: 'Handle' })`  
   почему: в Playwright `locator('+ p')` ищет потомка, не CSS-соседа; элемент не найден, timeout 5s.  
   ограничение: не используй `locator('+ p')` и XPath для соседа; сосед — через родителя `locator('..')`, без `nth`.

4. **handleValue (`run3.log` → финал в классе)**  
   было: `getByRole('paragraph', { name: 'Handle', exact: true })`  
   стало: `getByText('Handle', { exact: true }).locator('..').getByRole('paragraph').filter({ hasNotText: 'Handle' })`  
   почему: в snapshot `paragraph: Handle` — это текст, не accessible name; `getByRole({ name })` пустой. Вернулись к первой выдаче; `run4.log` — 8 passed.  
   ограничение: `getByRole({ name })` только если в дереве доступности у узла есть name; иначе `getByText`.

5. **goto**  
   было: в плане `goto(productId: string)` и путь с id  
   стало: `goto(productName)` → `/app/products` → `getByRole('link', { name: productName, exact: true })`  
   почему: в снятом DOM и в URL карточки id не было; выдумывать `prod_…` нельзя.  
   ограничение: нет id в DOM/URL — не выдумывай его; открой запись со списка по видимому имени.

6. **sidebar**  
   было: в плане поле `sidebar` как в `AdminOrdersPage`  
   стало: в классе нет `sidebar`  
   почему: ADM-03 sidebar не использует; в карточке его нет.  
   ограничение: в POM только поля сценария; не копируй соседний класс целиком.
