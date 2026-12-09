# IMP-001: Regular user can open admin product form

| Field | Value |
|-------|-------|
| Type | Improvement |
| Severity | — |
| Priority | Medium |
| Status | Open |
| Feature | Admin – Cadastro de Produtos (`/admin/cadastrarprodutos`) |
| Environment | https://front.serverest.dev (API: https://serverest.dev), Google Chrome 158, Windows 11 |
| Found on | 2026-12-09 |

## Summary

A logged-in regular (non-admin) user who types `/admin/cadastrarprodutos` in the address bar is not redirected: the admin product registration form and the full admin navigation menu are shown. Only the API blocks the action, returning `403` **Rota exclusiva para administradores** when the form is submitted.

## Preconditions

- A regular user registered via `/cadastrarusuarios` with **Cadastrar como administrador?** unchecked (`"administrador":"false"`).

## Steps to reproduce

1. Log in as a regular user (password redacted).
2. Confirm `/home` shows only the regular menu: **Home**, **Lista de Compras**, **Carrinho**.
3. Type `https://front.serverest.dev/admin/cadastrarprodutos` directly in the address bar and press Enter.
4. Fill in **Nome**, **Preço**, **Descrição** and **Quantidade** with valid values (no image).
5. Click **Cadastrar**.

## Suggested improvement

The frontend route guard should also check the user's profile and redirect a regular user who opens an `/admin/*` route to `/home`, without rendering the admin form or the admin menu.

## Current behavior

- At step 3 the page stays on `/admin/cadastrarprodutos` and renders the **Cadastro de Produtos** form.
- The navbar switches to the admin menu: **Home**, **Cadastrar Usuários**, **Listar Usuários**, **Cadastrar Produtos**, **Listar Produtos**, **Relatórios**.
- At step 5 a red alert shows **Rota exclusiva para administradores**; the form keeps the typed values and the user remains on the admin page. No product is created.

`POST https://serverest.dev/produtos` → **403**

Request (authorization: `Bearer [REDACTED]`):

```json
{
  "nome": "Produto Imp Admin 20261209122448",
  "preco": 150,
  "descricao": "Teste de acesso admin por usuario comum",
  "quantidade": 5
}
```

Response:

```json
{
  "message": "Rota exclusiva para administradores"
}
```

Response header `x-serverest-stages`: `body;st=ok, rate_limit;st=ok, auth;st=failed;reason=not_admin, schema;st=not_run, rules;st=not_run`.

## Evidence

![Admin product form and admin menu rendered for a regular user](evidence/01-admin-form-and-menu-open-for-regular-user.png)
*Regular user on `/admin/cadastrarprodutos`: no redirect, admin form and admin menu are shown.*

![Alert "Rota exclusiva para administradores" after clicking Cadastrar](evidence/02-api-403-alert-after-cadastrar.png)
*After clicking **Cadastrar**, the API returns 403 and the page shows **Rota exclusiva para administradores**, still on the admin form.*

![Home page with regular user menu](evidence/03-home-regular-user-menu.png)
*Context: right after signup the same user sees only the regular menu (**Home**, **Lista de Compras**, **Carrinho**).*

## Additional info

- Authorization is enforced server-side (the `x-serverest-stages` header shows `auth;st=failed;reason=not_admin`), so no data is changed; the gap is the missing profile check on the frontend admin routes.
- Likely cause (from the frontend bundle): the route guard only checks that `serverest/userToken` exists in localStorage and redirects to `/login` otherwise; it never checks the user's profile.
