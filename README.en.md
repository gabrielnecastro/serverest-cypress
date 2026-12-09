# ServeRest — Cypress API and E2E tests

🇧🇷 [Português](README.md) · 🇺🇸 **English**

[![Cypress](https://github.com/gabrielnecastro/serverest-cypress/actions/workflows/cypress.yml/badge.svg)](https://github.com/gabrielnecastro/serverest-cypress/actions/workflows/cypress.yml)

Automated tests for [ServeRest](https://serverest.dev), written for the QA Engineer technical challenge: **5 API scenarios and 5 frontend (E2E) scenarios**, all with Cypress.

My goal was not to cover every endpoint, but to pick the flows where a bug would hurt the most (access control, stock, cart rules) and to make sure every test can run on its own, in any order, against a shared public environment.

---

## Contents

- [Stack](#stack)
- [Running the project](#running-the-project)
- [Project structure](#project-structure)
- [Test scenarios](#test-scenarios)
- [Test strategy and decisions](#test-strategy-and-decisions)
- [Defects and improvements found](#defects-and-improvements-found)
- [Known limitations and next steps](#known-limitations-and-next-steps)

---

## Stack

| Tool | Version | Why |
|------|---------|-----|
| Cypress | 16.5 | Required by the challenge; covers API (`cy.request`) and UI in one runner |
| JavaScript | — | Less setup for a 10-scenario suite; the focus stays on the tests |
| @faker-js/faker | 10.6 | Unique test data on every run |
| Allure (allure-cypress + Allure 3 CLI) | 3.x | Readable HTML report, generated locally and in CI |
| GitHub Actions | — | Runs the whole suite on every push to `main` and on every pull request |

---

## Running the project

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- Google Chrome (the scripts run on Chrome, the same browser used in CI)

### Install

```bash
git clone https://github.com/gabrielnecastro/serverest-cypress.git
cd serverest-cypress
npm ci
```

No `.env` or extra configuration is needed: the URLs are public and every test creates its own users and products.

### Run the tests

| Command | What it does |
|---------|--------------|
| `npm test` | Runs the full suite headless on Chrome |
| `npm run test:api` | Runs only the API specs |
| `npm run test:frontend` | Runs only the frontend specs |
| `npm run cypress:open` | Opens the Cypress interactive runner |
| `npm run report` | Generates the Allure report from the last run and opens it in the browser |

### Report in CI

Each GitHub Actions run uploads the Allure report as the **`allure-report`** artifact. To see it: open a run in the [Actions tab](https://github.com/gabrielnecastro/serverest-cypress/actions), download the artifact, unzip it and open `index.html`.

---

## Project structure

```
cypress/
├── e2e/
│   ├── api/          # 5 API scenarios
│   └── frontend/     # 5 frontend scenarios
├── pages/            # Light page objects: selectors and actions per screen
└── support/
    ├── api.js        # apiRequest + setup helpers (createUser, createUserAndLogin, createProduct)
    ├── commands.js   # getByTestId, getAlert, visitAsLoggedUser
    ├── factories.js  # newUser, newAdministrator, newProduct
    └── messages.js   # API messages, kept exactly as ServeRest returns them
bug-reports/          # One report per defect or improvement, with screenshots
```

Spec files are numbered to match the tables below. The numbers only make the suite easier to read; no spec depends on another.

---

## Test scenarios

**How to read this section:** each `describe` block is one **test scenario** (a feature, flow or business rule), and each `it` inside it is one **test case**. That gives 10 scenarios and 29 test cases in total (14 API and 15 frontend).

### API (https://serverest.dev)

| # | Scenario | Test cases | Why it matters |
|---|----------|------------|----------------|
| 1 | **User registration and authentication**<br>`api/01-user-registration-and-authentication.cy.js` | • Creates a new user (201)<br>• Rejects an email already in use (400)<br>• Logs in with valid credentials and returns a `Bearer` token<br>• Rejects a wrong password (401) | Entry point for everything else: without users and tokens no other flow works. Duplicate email protects data integrity. |
| 2 | **Product authorization by profile**<br>`api/02-product-authorization-by-profile.cy.js` | • Administrator creates a product (201)<br>• Regular user is blocked (403)<br>• Request without a token is blocked (401) | Access control is a high-risk area: a failure here lets any user change the catalog. |
| 3 | **Cart and stock control**<br>`api/03-cart-and-stock-control.cy.js` | • Creating a cart reduces the product stock<br>• Cancelling the purchase restores the stock | Stock is the core business rule of the store. Wrong stock means selling what doesn't exist or blocking what does. |
| 4 | **Cart creation rules**<br>`api/04-cart-creation-rules.cy.js` | • Rejects a duplicate product in the same cart<br>• Rejects a quantity above the stock, and the stock stays the same<br>• Rejects a second cart for the same user, and the stock is only reduced once | Negative paths of the cart. The stock checks make sure a rejected request has no side effects. |
| 5 | **Product and cart integrity**<br>`api/05-product-and-cart-integrity.cy.js` | • A product inside a cart cannot be deleted (400)<br>• After the purchase is completed, the product can be deleted | Guards referential integrity between products and carts, a classic source of orphan data. |

### Frontend (https://front.serverest.dev)

| # | Scenario | Test cases | Why it matters |
|---|----------|------------|----------------|
| 1 | **User registration**<br>`frontend/01-user-registration.cy.js` | • Registers a new user, shows the success message and redirects to `/home` | First contact of a new customer with the store. |
| 2 | **Login by profile**<br>`frontend/02-login-by-profile.cy.js` | • Administrator is redirected to `/admin/home`<br>• Regular user is redirected to `/home`<br>• Wrong password shows an error<br>• Unregistered email shows an error<br>• Empty password shows a validation message<br>• Empty email and password show both validation messages | The UI decides where each profile lands. A wrong redirect exposes the wrong screens or locks users out. |
| 3 | **Admin product registration**<br>`frontend/03-admin-product-registration.cy.js` | • Registers a product and it appears in the product list<br>• Duplicate product name shows an error and stays on the form | Main admin task; checks the form, the API call and the list together. |
| 4 | **Shopping list**<br>`frontend/04-shopping-list.cy.js` | • Searches a product and adds it to the shopping list<br>• Increasing the quantity updates the total and the price<br>• Decreasing the quantity updates the total and the price<br>• Clearing the list shows the empty list message | The main customer journey: find a product, add it to the list and adjust the quantity with the right price. |
| 5 | **Admin user management**<br>`frontend/05-admin-user-management.cy.js` | • Registers a new administrator and it appears in the user list as admin<br>• Registers a new regular user and it appears in the user list as regular | An admin creating another admin is a sensitive action; the test checks that the profile is saved as chosen. |

---

## Test strategy and decisions

**Every test creates its own data.** ServeRest is a public environment: anyone can change or delete records, and the database is reset from time to time. So no test relies on pre-existing data (not even the default `fulano@qa.com` admin). Each test creates the users and products it needs through the API.

**Random data, fixed conditions.** Faker generates names, emails and prices, but never the condition under test. A regular user is always `administrador: "false"`, a stock check always starts from a known quantity (`quantidade: 10`). Randomizing the condition would make a failure impossible to reproduce.

**Unique emails.** Emails follow `user.qa.<6 random chars>@qa.com.br` (or `user.admin.` for admins). `faker.internet.email()` can repeat in a shared database, and `Date.now()` alone can collide when two tests run in the same millisecond.

**Frontend setup through the API.** In the frontend tests, users, products and the session are created through the API, and the session is placed in `localStorage` before the page loads (`cy.visitAsLoggedUser`). This keeps each UI test focused on the screen under test and makes it faster and less flaky. The exception is scenario 2, which tests the UI login itself.

**Waiting on the network, not on time.** Where a UI action calls the API, the test intercepts the request and waits for it (`cy.intercept` + `cy.wait`), then checks the status code. There are no fixed `cy.wait(ms)` calls.

**Selectors.** `data-testid` first (`cy.getByTestId`). Error messages are found by `[role="alert"]` (`cy.getAlert`), which is how the app exposes them to assistive technology. Where the app has neither, the selectors used in actions (the product card on the home page, a user's row in the user list) are kept in the page object so they change in one place. A few one-off checks on the list tables stay in the spec itself: the product name in a table cell and the **Administrador** column, found by its position. The column-by-position lookup is the most fragile selector in the suite and would be the first to move into a page object.

**API messages stay in Portuguese.** Payload fields, routes and messages are the API contract, so they are kept exactly as ServeRest defines them (`nome`, `administrador`, `/usuarios`, `"Cadastro realizado com sucesso"`). They live in `support/messages.js` because the same message is checked in API and UI tests. Everything else (code, test titles, commits, this README) is in English.

**Light page objects.** One small file per screen with selectors and actions, no base classes or inheritance. API helpers are plain functions. The goal was the least structure that still keeps the specs readable.

**No Cucumber/Gherkin.** Descriptive `describe`/`it` titles already read as specifications, and a BDD layer would add a plugin and a translation step without adding coverage.

**One retry in run mode.** `retries.runMode` is set to `1` because the suite runs against a public environment that can be slow or briefly unavailable. Locally (`cypress open`) there are no retries, so a real failure is never hidden while writing tests. Each attempt is recorded in the Allure report, so a test that only passed on retry does not go unnoticed.

**A lean suite.** The online ServeRest rate-limits load-test-like traffic (HTTP 429), so the suite avoids request loops and parallel runs.

---

## Defects and improvements found

These came up during exploratory testing and while reading the frontend behavior. They are **documented here instead of automated**: a test that expects the correct behavior would always fail, and a test that expects the current behavior would approve the defect.

Each item with a report has its own folder in [`bug-reports/`](bug-reports/), with steps to reproduce, expected and actual results, requests and screenshots.

| ID | Title | Type | Severity | Priority |
|----|-------|------|----------|----------|
| [BUG-001](bug-reports/BUG-001-login-retry-sends-empty-credentials/) | Login retry sends empty credentials after failure | Defect | Medium | Medium |
| [BUG-002](bug-reports/BUG-002-self-delete-warning-needs-second-click/) | Self-delete warning only appears on second click | Defect | Low | Low |
| BUG-003 | User passwords stored and exposed in plain text | Defect | Critical | High |
| [IMP-001](bug-reports/IMP-001-regular-user-can-open-admin-product-form/) | Regular user can open admin pages by URL | Improvement | — | Medium |
| IMP-002 | Success alert is not announced to screen readers | Improvement | — | Low |

### Defects

**BUG-001. Login retry sends empty credentials after failure**
On `/login`, enter a registered email and a wrong password and click **Entrar**: "Email e/ou senha inválidos" is shown, as expected. Click **Entrar** again without touching the fields: `POST /login` is sent with an empty body, the API returns 400 and the app shows "Email é obrigatório" and "Password é obrigatório", although both fields still display the typed values. The user has to retype both fields.
*Likely cause:* after the error, the form resets its internal state but the inputs keep showing the old text. The user and product registration forms use the same pattern and may have the same issue (not verified).

**BUG-002. Self-delete warning only appears on second click**
On `/admin/listarusuarios`, the first click on **Excluir** in the logged-in admin's own row does nothing; the message "Não é possível excluir o próprio usuário!" only appears on the second click, even after reloading the page. On other users' rows, **Excluir** works on the first click.

**BUG-003. User passwords stored and exposed in plain text**
The admin user list shows every user's password, and `GET /usuarios` returns the `password` field in readable form, which means passwords are stored without hashing. ServeRest is a training app, but in a real product this would be a serious security flaw.

### Improvements

**IMP-001. Regular user can open admin pages by URL**
The frontend route guard only checks that a session token exists, not the user profile. A regular user who types `/admin/cadastrarprodutos` sees the admin form and the admin menu. No data can be changed, because the API returns 403 ("Rota exclusiva para administradores"), and that rule is covered by API scenario 2. Suggestion: redirect regular users who open an `/admin/*` route to `/home`.

**IMP-002. Success alert is not announced to screen readers**
Error alerts have `role="alert"`, but the success alert ("Cadastro realizado com sucesso") has no role, so screen readers don't announce it. Suggestion: add `role="status"`.

---

## Known limitations and next steps

- **Test data is not cleaned up.** Users and products created by the tests stay in the shared database until ServeRest's periodic reset. Unique data makes this safe for the tests, but a cleanup step (cart → product → user) after each test would keep the environment tidier.
- **Allure labels.** Adding epic/feature/severity labels would group the report by business area.
- **Report on GitHub Pages.** Publishing the Allure report from CI would remove the download-and-unzip step.
- **Better failure logs.** Logging the request and response body when an API assertion fails would make CI failures easier to diagnose without rerunning.

---

Made by **Gabriel Nunes e Castro** · QA Automation Engineer
