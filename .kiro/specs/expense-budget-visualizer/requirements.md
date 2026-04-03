# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly, client-side web application that helps users track daily spending. It provides a transaction input form, a scrollable transaction history, a total balance display, a daily spending limit meter, a category-based donut chart, category filtering, and a dark mode toggle. All data is persisted in the browser's Local Storage. The app is built with plain HTML, CSS, and Vanilla JavaScript — no frameworks, no backend.

## Glossary

- **App**: The Expense & Budget Visualizer web application.
- **Transaction**: A single spending record consisting of an item name, an amount in Indonesian Rupiah (IDR), and a category.
- **Category**: One of three fixed spending labels: Food, Transport, or Fun.
- **Balance**: The running total of all transaction amounts stored in Local Storage.
- **Daily_Limit**: A fixed threshold of Rp 200,000 representing the maximum recommended daily spend.
- **Limit_Meter**: A visual progress bar that reflects the ratio of today's total spending to the Daily_Limit.
- **Chart**: A donut/pie chart that visualises spending distribution across categories.
- **Dark_Mode**: An alternative colour scheme that reduces screen brightness for low-light use.
- **Local_Storage**: The browser's Web Storage API used to persist transaction data client-side.
- **Filter**: A UI control that restricts the visible transaction list to a selected category or shows all transactions.

---

## Requirements

### Requirement 1: Transaction Input Form

**User Story:** As a user, I want to enter a transaction with a name, amount, and category, so that I can record my daily spending.

#### Acceptance Criteria

1. THE App SHALL render an input form containing an Item Name text field, an Amount numeric field, and a Category selector with options Food, Transport, and Fun.
2. WHEN the user submits the form with all fields filled and a valid positive amount, THE App SHALL add the transaction to Local_Storage and update the transaction list, Balance, Limit_Meter, and Chart immediately.
3. IF the user submits the form with one or more empty fields, THEN THE App SHALL display an inline validation message identifying the missing field(s) and SHALL NOT add a transaction.
4. IF the user enters a non-positive or non-numeric value in the Amount field, THEN THE App SHALL display a validation message stating the amount must be a positive number and SHALL NOT add a transaction.
5. WHEN a transaction is successfully added, THE App SHALL clear all form fields and reset the Category selector to its default state.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my transactions, so that I can review my spending history.

#### Acceptance Criteria

1. THE App SHALL display all transactions stored in Local_Storage in a scrollable list, each entry showing the item name, amount formatted as "Rp X,XXX.XX", and category.
2. WHEN the transaction list contains more items than the visible area, THE App SHALL enable vertical scrolling within the list container without affecting the rest of the page layout.
3. THE App SHALL render a delete button for each transaction entry.
4. WHEN the user activates the delete button for a transaction, THE App SHALL remove that transaction from Local_Storage and update the transaction list, Balance, Limit_Meter, and Chart immediately.

---

### Requirement 3: Total Balance Display

**User Story:** As a user, I want to see my total balance at the top of the page, so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE App SHALL display the sum of all transaction amounts formatted as "Rp X,XXX.XX" in a prominent balance card at the top of the page.
2. WHEN a transaction is added or deleted, THE App SHALL recalculate and re-render the Balance within the same user interaction without requiring a page reload.

---

### Requirement 4: Daily Spending Limit Meter

**User Story:** As a user, I want a visual meter showing how close I am to my daily spending limit, so that I can avoid overspending.

#### Acceptance Criteria

1. THE App SHALL display a Limit_Meter progress bar below the Balance showing the ratio of today's total transaction amounts to the Daily_Limit of Rp 200,000.
2. WHEN today's total spending is below the Daily_Limit, THE App SHALL render the Limit_Meter without a warning indicator.
3. WHEN today's total spending meets or exceeds the Daily_Limit, THE App SHALL display a visible warning indicator adjacent to the Limit_Meter.
4. WHEN a transaction is added or deleted, THE App SHALL update the Limit_Meter and warning indicator immediately.
5. THE App SHALL determine "today's" transactions by comparing each transaction's stored date to the current calendar date in the user's local timezone.

---

### Requirement 5: Spending by Category Chart

**User Story:** As a user, I want a donut chart showing my spending split by category, so that I can understand where my money goes.

#### Acceptance Criteria

1. THE App SHALL render a donut chart that displays the proportional spending for each category (Food, Transport, Fun) based on all transactions in Local_Storage.
2. THE App SHALL render a legend alongside the Chart identifying each category by colour.
3. WHEN a transaction is added or deleted, THE App SHALL update the Chart immediately to reflect the new category totals.
4. WHEN no transactions exist, THE App SHALL render the Chart in an empty or placeholder state without throwing a runtime error.

---

### Requirement 6: Category Filter

**User Story:** As a user, I want to filter the transaction list by category, so that I can focus on a specific type of spending.

#### Acceptance Criteria

1. THE App SHALL provide a Filter control with options: All, Food, Transport, and Fun.
2. WHEN the user selects a category from the Filter, THE App SHALL display only transactions matching that category in the transaction list.
3. WHEN the user selects "All" from the Filter, THE App SHALL display all transactions in the transaction list.
4. WHEN a transaction is added or deleted while a category Filter is active, THE App SHALL apply the active Filter to the updated transaction list immediately.

---

### Requirement 7: Dark Mode Toggle

**User Story:** As a user, I want to toggle dark mode, so that I can use the app comfortably in low-light environments.

#### Acceptance Criteria

1. THE App SHALL display a Dark Mode toggle button in the top-right area of the page header.
2. WHEN the user activates the Dark Mode toggle, THE App SHALL apply a dark colour scheme to all visible UI elements.
3. WHEN the user activates the Dark Mode toggle again, THE App SHALL restore the light colour scheme.
4. THE App SHALL persist the user's Dark_Mode preference in Local_Storage and apply it on page load before rendering content, preventing a flash of the wrong theme.

---

### Requirement 8: Data Persistence

**User Story:** As a user, I want my transactions to be saved between sessions, so that I do not lose my spending history when I close the browser.

#### Acceptance Criteria

1. THE App SHALL write every new transaction to Local_Storage immediately upon successful form submission.
2. WHEN the App initialises, THE App SHALL read all transactions from Local_Storage and render them in the transaction list, Balance, Limit_Meter, and Chart before accepting user input.
3. WHEN a transaction is deleted, THE App SHALL remove it from Local_Storage immediately.
4. IF Local_Storage is unavailable or throws an error on read or write, THEN THE App SHALL display a non-blocking notification informing the user that data cannot be saved and SHALL continue to operate in-memory for the current session.

---

### Requirement 9: Responsive Layout

**User Story:** As a user, I want the app to work well on my phone, so that I can track spending on the go.

#### Acceptance Criteria

1. THE App SHALL render a usable layout on viewport widths from 320px to 2560px without horizontal scrolling or overlapping elements.
2. WHEN the viewport width is below 768px, THE App SHALL stack the transaction list and Chart panels vertically.
3. WHEN the viewport width is 768px or above, THE App SHALL display the transaction list and Chart panels side by side.

---

### Requirement 10: Browser Compatibility

**User Story:** As a developer, I want the app to run in all modern browsers, so that users are not restricted to a specific browser.

#### Acceptance Criteria

1. THE App SHALL function correctly in the current stable releases of Chrome, Firefox, Edge, and Safari without polyfills or browser-specific workarounds.
2. THE App SHALL use only standard HTML5, CSS3, and ECMAScript 2020 (ES11) or earlier APIs.
