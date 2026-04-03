# Implementation Plan: Expense & Budget Visualizer

## Overview

Build a single-page, client-side expense tracker using plain HTML5, CSS3, and Vanilla JavaScript. No build step, no framework. Chart.js loaded via CDN. All state persisted in `localStorage`.

## Tasks

- [x] 1. Scaffold project files and HTML structure
  - Create `index.html` with `<head>` (meta viewport, Chart.js CDN link, CSS link), `<header>` (title + `#darkToggle` button), `<main>` with left column (balance card with `#totalBalance`, `#limitMeter`, `#limitWarning`; `#txForm` with `#itemName`, `#amount`, `#category`; `#txList` with `#filterSelect`) and right column (`<canvas id="spendingChart">`), and `#storageBanner`
  - Create empty `css/style.css` and `js/app.js` placeholder files
  - _Requirements: 1.1, 2.1, 3.1, 4.1, 5.1, 6.1, 7.1, 9.1_

- [x] 2. Implement CSS layout and theming
  - [x] 2.1 Write base styles and responsive layout
    - CSS custom properties for colours, spacing, and typography
    - Single-column stacked layout below 768px; two-column side-by-side at 768px and above using CSS Grid or Flexbox
    - Scrollable `#txList` container that does not affect page scroll
    - _Requirements: 9.1, 9.2, 9.3, 2.2_
  - [x] 2.2 Style all UI components
    - Balance card, limit meter bar and warning icon, form fields and inline error messages, transaction list rows with category badges and delete buttons, chart panel, storage banner
    - _Requirements: 1.1, 2.1, 3.1, 4.1, 4.2, 4.3, 5.2, 8.4_
  - [x] 2.3 Implement dark mode CSS
    - `.dark-mode` class on `<body>` overrides all colour custom properties for the dark theme
    - _Requirements: 7.2, 7.3_

- [x] 3. Implement JavaScript core (constants, storage, state, utilities)
  - [x] 3.1 Define constants and in-memory state
    - `DAILY_LIMIT`, `CATEGORIES`, `CHART_COLORS`, `STORAGE_KEYS` constants
    - `let transactions = []`, `let activeFilter = "All"`, `let chartInstance = null`
    - _Requirements: 4.1, 5.1_
  - [x] 3.2 Implement storage layer
    - `loadFromStorage(key)` and `saveToStorage(key, value)` wrapped in `try/catch`; on error show `#storageBanner` and return `null`
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [x] 3.3 Implement utility functions
    - `formatIDR(amount)` using `toLocaleString("id-ID")` with 2 decimal places
    - `todayISO()` returning `YYYY-MM-DD` in local timezone via `toLocaleDateString("sv")`
    - `todaySpent()` summing only transactions whose `date === todayISO()`
    - `generateId()` using `crypto.randomUUID()` with fallback to `Date.now() + Math.random()`
    - _Requirements: 2.1, 3.1, 4.1, 4.5, 10.2_

- [x] 4. Implement transaction form (validation and add logic)
  - [x] 4.1 Implement `validateForm(name, amount, category)` and inline error rendering
    - Returns `true` only when name is non-empty, amount is a positive number, and category is valid
    - Renders inline error messages below each offending field; clears errors on valid re-submit
    - _Requirements: 1.3, 1.4_
  - [ ]* 4.2 Write property test for form validation (Property 2)
    - **Property 2: Invalid form inputs are rejected**
    - **Validates: Requirements 1.3, 1.4**
  - [x] 4.3 Implement form `submit` handler
    - Reads field values, calls `validateForm`, builds `Transaction` object with `generateId()` and `todayISO()`, pushes to `transactions`, calls `saveToStorage`, calls `renderAll()`
    - _Requirements: 1.2, 8.1_
  - [ ]* 4.4 Write property test for valid transaction add (Property 1)
    - **Property 1: Valid transaction add persists and updates all UI**
    - **Validates: Requirements 1.2, 3.1, 8.1**
  - [x] 4.5 Implement form reset after successful add
    - Clears `#itemName`, `#amount`, resets `#category` to default after successful submission
    - _Requirements: 1.5_
  - [ ]* 4.6 Write property test for form reset (Property 3)
    - **Property 3: Form is cleared after successful add**
    - **Validates: Requirements 1.5**

- [x] 5. Implement balance display (`renderBalance`)
  - [x] 5.1 Implement `renderBalance()`
    - Sums all `transactions` amounts and writes `formatIDR(sum)` to `#totalBalance`
    - _Requirements: 3.1, 3.2_
  - [ ]* 5.2 Write property test for balance display (Property 6)
    - **Property 6: Balance equals sum of all transaction amounts**
    - **Validates: Requirements 3.1**

- [x] 6. Implement limit meter (`renderMeter`)
  - [x] 6.1 Implement `renderMeter()`
    - Computes `todaySpent()`, sets `#limitMeter` fill to `Math.min(todaySpent / DAILY_LIMIT, 1.0)`
    - Shows/hides `#limitWarning` based on `todaySpent >= DAILY_LIMIT`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  - [ ]* 6.2 Write property test for limit meter ratio (Property 7)
    - **Property 7: Limit meter value reflects today's spending ratio**
    - **Validates: Requirements 4.1, 4.5**
  - [ ]* 6.3 Write property test for warning indicator (Property 8)
    - **Property 8: Warning indicator visibility matches spending threshold**
    - **Validates: Requirements 4.2, 4.3**

- [x] 7. Implement transaction list (`renderList`) and delete
  - [x] 7.1 Implement `filterTransactions(filter)` and `renderList()`
    - `filterTransactions` returns transactions matching `filter` or all when `"All"`
    - `renderList` clears `#txList`, iterates filtered array, creates a row per transaction with name, `formatIDR(amount)`, category badge, and delete button (`data-id` attribute)
    - _Requirements: 2.1, 2.2, 2.3, 6.1, 6.2, 6.3_
  - [ ]* 7.2 Write property test for list rendering (Property 4)
    - **Property 4: Transaction list renders correct content**
    - **Validates: Requirements 2.1, 2.3**
  - [ ]* 7.3 Write property test for category filter (Property 11)
    - **Property 11: Category filter shows only matching transactions**
    - **Validates: Requirements 6.2, 6.3**
  - [x] 7.4 Implement delete handler
    - Event-delegated click on `#txList` reads `data-id`, removes matching transaction from `transactions`, calls `saveToStorage`, calls `renderAll()`
    - _Requirements: 2.4, 8.3_
  - [ ]* 7.5 Write property test for delete (Property 5)
    - **Property 5: Delete removes transaction from storage and updates UI**
    - **Validates: Requirements 2.4, 3.2, 8.3**
  - [x] 7.6 Implement filter `change` handler
    - Updates `activeFilter` from `#filterSelect` value, calls `renderList()`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 8. Checkpoint — wire balance, meter, and list together
  - Implement `renderAll()` calling `renderBalance()`, `renderMeter()`, `renderList()`, and `renderChart()`
  - Verify that adding and deleting a transaction updates all four UI regions correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement donut chart (`renderChart`)
  - [x] 9.1 Implement `buildChartData(transactions)` helper
    - Returns `[foodSum, transportSum, funSum]` by reducing the transactions array; returns `[0, 0, 0]` for empty input
    - _Requirements: 5.1, 5.4_
  - [ ]* 9.2 Write property test for chart data (Property 9)
    - **Property 9: Chart data matches per-category sums**
    - **Validates: Requirements 5.1**
  - [x] 9.3 Implement `renderChart()`
    - Destroys existing `chartInstance` if present, calls `buildChartData`, creates new `Chart` instance on `#spendingChart` as a doughnut chart with `CHART_COLORS` and built-in legend; wraps entire function in `try/catch` — on CDN failure logs warning and leaves canvas blank
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [ ]* 9.4 Write property test for empty chart (Property 10)
    - **Property 10: Empty transaction set does not cause a runtime error**
    - **Validates: Requirements 5.4**

- [x] 10. Implement dark mode toggle
  - [x] 10.1 Implement `applyDarkMode(enabled)` and `toggleDarkMode()`
    - `applyDarkMode` adds/removes `.dark-mode` class on `<body>` and writes preference to `localStorage`
    - `toggleDarkMode` reads current state, inverts it, calls `applyDarkMode`
    - Attach click handler to `#darkToggle`
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  - [ ]* 10.2 Write property test for dark mode toggle (Property 12)
    - **Property 12: Dark mode toggle applies class and persists preference**
    - **Validates: Requirements 7.2, 7.3, 7.4**

- [x] 11. Implement `init()` and data persistence bootstrap
  - [x] 11.1 Implement `init()`
    - Reads dark mode preference from `localStorage` and calls `applyDarkMode` before first render
    - Reads transactions from `localStorage` into `transactions` array (empty array on error/missing)
    - Calls `renderAll()` to populate all UI regions
    - Attaches all event listeners (form submit, delete delegation, filter change, dark toggle)
    - Registers `init` on `DOMContentLoaded`
    - _Requirements: 7.4, 8.2, 8.4_
  - [ ]* 11.2 Write property test for init with persisted data (Property 13)
    - **Property 13: Init renders all persisted transactions**
    - **Validates: Requirements 8.2**
  - [ ]* 11.3 Write property test for localStorage failure (Property 14)
    - **Property 14: localStorage failure triggers banner and in-memory fallback**
    - **Validates: Requirements 8.4**

- [x] 12. Final checkpoint — full integration review
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests reference design document properties (P1–P14) for full coverage
- No build step or test runner setup is required (NFR-1); tests can be run via a minimal Jest config or browser-based runner targeting pure-function exports from `js/app.js`
