# Design Document

## Overview

The Expense & Budget Visualizer is a single-page, client-side web application built with plain HTML5, CSS3, and Vanilla JavaScript. It requires no build step, no framework, and no backend. All state is persisted in the browser's `localStorage`. The app renders a balance card, a transaction input form, a scrollable transaction list, and a donut chart — all kept in sync through a lightweight reactive update cycle driven by DOM events.

The UI is fully responsive: a single-column stacked layout below 768 px and a two-column side-by-side layout at 768 px and above. A dark mode toggle persists the user's theme preference across sessions.

Chart.js (loaded via CDN) renders the spending-by-category donut chart.

---

## Architecture

The app follows a simple **data → render** flow with no virtual DOM or reactive framework. All logic lives in a single `js/app.js` file; all styles in a single `css/style.css`.

```
┌─────────────────────────────────────────────────────┐
│                     index.html                      │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Header   │  │  Main Left   │  │  Main Right   │  │
│  │ (title + │  │  (balance +  │  │  (chart +     │  │
│  │  toggle) │  │   form +     │  │   legend)     │  │
│  └──────────┘  │   list)      │  └───────────────┘  │
│                └──────────────┘                     │
└─────────────────────────────────────────────────────┘
         │                          │
         ▼                          ▼
   js/app.js ◄──── localStorage ────►  Chart.js (CDN)
```

### Data Flow

1. **Load**: `init()` reads transactions and theme from `localStorage`, renders all UI components.
2. **Add transaction**: form `submit` event → validate → persist → `renderAll()`.
3. **Delete transaction**: click on delete button → remove from store → `renderAll()`.
4. **Filter change**: `change` event on sort/filter select → `renderList()` only.
5. **Dark mode toggle**: click → toggle class on `<body>` → persist preference.

### Module Structure (single file, logical sections)

```
js/app.js
  ├── Constants          (DAILY_LIMIT, CATEGORIES, STORAGE_KEYS)
  ├── Storage layer      (load, save, remove — wrapped in try/catch)
  ├── State              (in-memory transactions array + activeFilter)
  ├── Validation         (validateForm)
  ├── Render functions   (renderBalance, renderMeter, renderList, renderChart)
  ├── renderAll          (calls all render functions)
  ├── Event handlers     (form submit, delete, filter, dark mode)
  └── init               (bootstraps on DOMContentLoaded)
```

---

## Components and Interfaces

### 1. Header Bar

- Left: app title "Expense & Budget Visualizer"
- Right: Dark Mode toggle button (`<button id="darkToggle">`)

### 2. Balance Card

- Displays total balance as `Rp X,XXX.XX` (`<span id="totalBalance">`)
- Limit Meter: `<progress>` or styled `<div>` (`id="limitMeter"`) showing `todaySpent / DAILY_LIMIT`
- Warning icon (`id="limitWarning"`) shown/hidden based on threshold

### 3. Add Transaction Form (`<form id="txForm">`)

| Field | Element | Validation |
|---|---|---|
| Item Name | `<input type="text" id="itemName">` | non-empty |
| Amount | `<input type="number" id="amount">` | positive number |
| Category | `<select id="category">` | one of Food/Transport/Fun |

- Inline error messages rendered below each field
- Submit button: `<button type="submit">+ Add Transaction</button>`

### 4. Transaction List (`<div id="txList">`)

- Rendered from filtered in-memory array
- Each row: item name, formatted amount, category badge, delete button
- Sort/Filter `<select id="filterSelect">` with options: All, Food, Transport, Fun

### 5. Spending by Category Chart

- `<canvas id="spendingChart">` — Chart.js donut chart
- Legend rendered by Chart.js
- Destroyed and re-created on each `renderChart()` call to avoid stale instances

### 6. LocalStorage Notification Banner (`id="storageBanner"`)

- Hidden by default; shown when `localStorage` is unavailable
- Non-blocking, positioned at top of viewport

---

## Data Models

### Transaction Object

```js
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  name: string,        // item name, trimmed, non-empty
  amount: number,      // positive float, IDR
  category: string,    // "Food" | "Transport" | "Fun"
  date: string         // ISO 8601 date string, e.g. "2025-07-14"
}
```

### LocalStorage Keys

```js
const STORAGE_KEYS = {
  TRANSACTIONS: "evb_transactions",  // JSON array of Transaction objects
  DARK_MODE:    "evb_dark_mode"      // "true" | "false"
};
```

### Constants

```js
const DAILY_LIMIT = 200000;          // IDR
const CATEGORIES  = ["Food", "Transport", "Fun"];
const CHART_COLORS = {
  Food:      "#6C63FF",   // purple
  Transport: "#3B82F6",   // blue
  Fun:       "#EC4899"    // pink
};
```

### In-Memory State

```js
let transactions = [];   // loaded from localStorage on init
let activeFilter = "All"; // current filter selection
let chartInstance = null; // Chart.js instance reference
```

### Amount Formatting

All amounts are displayed using:

```js
function formatIDR(amount) {
  return "Rp " + amount.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
```

### Today's Spending Calculation

```js
function todayISO() {
  return new Date().toLocaleDateString("sv"); // "YYYY-MM-DD" in local timezone
}

function todaySpent() {
  const today = todayISO();
  return transactions
    .filter(t => t.date === today)
    .reduce((sum, t) => sum + t.amount, 0);
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction add persists and updates all UI

*For any* valid transaction (non-empty name, positive amount, valid category), submitting the form should result in the transaction appearing in `localStorage`, the balance increasing by the transaction amount, and the transaction appearing in the rendered list.

**Validates: Requirements 1.2, 3.1, 8.1**

---

### Property 2: Invalid form inputs are rejected

*For any* form submission where at least one field is empty, or the amount is non-positive or non-numeric, the transaction count in `localStorage` should remain unchanged and an error message should be present in the DOM.

**Validates: Requirements 1.3, 1.4**

---

### Property 3: Form is cleared after successful add

*For any* valid transaction submission, after the add completes, all form input fields should be empty and the category selector should be reset to its default value.

**Validates: Requirements 1.5**

---

### Property 4: Transaction list renders correct content

*For any* array of transactions loaded into state, every transaction should appear in the rendered list with its item name, correctly formatted amount (`Rp X,XXX.XX`), category, and a delete button.

**Validates: Requirements 2.1, 2.3**

---

### Property 5: Delete removes transaction from storage and updates UI

*For any* existing transaction, activating its delete button should remove it from `localStorage`, remove it from the rendered list, and update the balance to no longer include its amount.

**Validates: Requirements 2.4, 3.2, 8.3**

---

### Property 6: Balance equals sum of all transaction amounts

*For any* set of transactions in state, the value displayed in the balance card should equal the arithmetic sum of all transaction amounts, formatted as `Rp X,XXX.XX`.

**Validates: Requirements 3.1**

---

### Property 7: Limit meter value reflects today's spending ratio

*For any* set of transactions where some are dated today and some are not, the limit meter's fill ratio should equal `todaySpent / 200000`, capped at 1.0, and only today-dated transactions should contribute to `todaySpent`.

**Validates: Requirements 4.1, 4.5**

---

### Property 8: Warning indicator visibility matches spending threshold

*For any* set of today's transactions, the warning indicator should be visible if and only if the sum of today's amounts is greater than or equal to `200000`.

**Validates: Requirements 4.2, 4.3**

---

### Property 9: Chart data matches per-category sums

*For any* set of transactions, the data values passed to the Chart.js instance should equal the sum of amounts for each category (Food, Transport, Fun) respectively.

**Validates: Requirements 5.1**

---

### Property 10: Empty transaction set does not cause a runtime error

*For any* call to `renderChart` with an empty transactions array, the function should complete without throwing and the chart canvas should remain in the DOM.

**Validates: Requirements 5.4** *(edge case)*

---

### Property 11: Category filter shows only matching transactions

*For any* set of transactions and any selected filter value (Food, Transport, Fun, or All), the rendered list should contain exactly those transactions whose category matches the filter, or all transactions when "All" is selected.

**Validates: Requirements 6.2, 6.3**

---

### Property 12: Dark mode toggle applies class and persists preference

*For any* initial theme state, toggling dark mode should add the `dark-mode` class to `<body>` and write `"true"` to `localStorage`; toggling again should remove the class and write `"false"`. On `init()`, the stored preference should be applied before first render.

**Validates: Requirements 7.2, 7.3, 7.4**

---

### Property 13: Init renders all persisted transactions

*For any* set of transactions pre-written to `localStorage`, calling `init()` should result in the rendered list, balance, and chart all reflecting those transactions without requiring any user interaction.

**Validates: Requirements 8.2**

---

### Property 14: localStorage failure triggers banner and in-memory fallback

*For any* scenario where `localStorage` throws on read or write, the storage error banner should become visible and the app should continue to accept and display transactions for the current session without crashing.

**Validates: Requirements 8.4** *(edge case)*

---

## Error Handling

| Scenario | Handling |
|---|---|
| Empty form field on submit | Inline error message below the offending field; form not submitted |
| Non-positive or non-numeric amount | Inline error message on the amount field; form not submitted |
| `localStorage` read error on init | Show `#storageBanner`; operate with empty in-memory array |
| `localStorage` write error on add/delete | Show `#storageBanner`; continue in-memory; do not crash |
| Chart.js not loaded (CDN failure) | `renderChart` wrapped in try/catch; log warning; chart canvas left blank |
| `crypto.randomUUID` unavailable | Fall back to `Date.now().toString() + Math.random()` for ID generation |
| Zero-amount category in chart | Pass `0` for that category's data value; Chart.js handles zero-slice gracefully |

All error states are non-fatal. The app degrades gracefully and continues to function in-memory.

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:

- **Unit tests** cover specific examples, integration points, and edge cases.
- **Property-based tests** verify universal correctness across randomly generated inputs.

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, browser-compatible, no build step required via CDN or npm).

Each property-based test must run a **minimum of 100 iterations**.

Each test must include a comment tag in the format:
```
// Feature: expense-budget-visualizer, Property N: <property_text>
```

| Property | Test Description |
|---|---|
| P1 | Generate random valid transactions, call `addTransaction`, assert localStorage and balance |
| P2 | Generate forms with empty/invalid fields, assert no localStorage change and error DOM node present |
| P3 | Generate valid transactions, submit, assert all form fields are empty strings |
| P4 | Generate transaction arrays, call `renderList`, assert each row contains name, formatted amount, category, delete button |
| P5 | Generate transactions, add then delete one, assert it is absent from localStorage and rendered list |
| P6 | Generate transaction arrays, call `renderBalance`, assert displayed text equals computed sum |
| P7 | Generate mixed-date transaction arrays, call `renderMeter`, assert meter value equals today-only sum / 200000 |
| P8 | Generate today-dated transaction arrays with sums above and below limit, assert warning visibility |
| P9 | Generate transaction arrays, call `buildChartData`, assert returned values match per-category sums |
| P10 | Call `renderChart([])`, assert no exception thrown |
| P11 | Generate transaction arrays and filter values, call `filterTransactions`, assert all results match filter |
| P12 | Call `toggleDarkMode` twice, assert body class and localStorage return to original state |
| P13 | Pre-populate localStorage, call `init`, assert rendered list length and balance match stored data |
| P14 | Mock localStorage to throw, call `init`, assert banner visible and app accepts in-memory transactions |

### Unit Tests

Unit tests focus on:

- **Amount formatting**: `formatIDR(200000)` → `"Rp 200.000,00"` (Indonesian locale)
- **Date utility**: `todayISO()` returns a string matching `YYYY-MM-DD` in local timezone
- **Today filter**: transactions with yesterday's date are excluded from `todaySpent()`
- **Validation edge cases**: amount of `0`, negative amount, whitespace-only name
- **Chart data with no transactions**: `buildChartData([])` returns `[0, 0, 0]`
- **DOM presence on load**: form fields, filter select, dark mode toggle, chart canvas all present after `init()`

### Test File Location

```
tests/
  unit.test.js       — unit tests (Jest or plain test runner)
  property.test.js   — property-based tests (fast-check)
```

Since the app uses no build step, tests can be run with a minimal Jest config targeting the pure-function exports from `js/app.js`, or via a browser-based test runner.
