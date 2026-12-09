# BUG-002: Self-delete warning only appears on second click

| Field | Value |
|-------|-------|
| Type | Bug |
| Severity | Low |
| Priority | Low |
| Status | Open |
| Feature | Admin – Listar Usuários (`/admin/listarusuarios`), **Excluir** action |
| Environment | https://front.serverest.dev (API: https://serverest.dev), Google Chrome 158, Windows 11 |
| Found on | 2026-12-09 |

## Summary

When an administrator clicks **Excluir** on their own row in the user list, the first click does nothing: no message, no request, no visual feedback. The warning **Não é possível excluir o próprio usuário!** only appears after a second click.

## Preconditions

- An administrator user registered via `/cadastrarusuarios` with **Cadastrar como administrador?** checked, and logged in.

## Steps to reproduce

1. Log in as an administrator (password redacted).
2. Open **Listar Usuários** (`/admin/listarusuarios`).
3. Find the row with the logged-in administrator's email.
4. Click **Excluir** once on that row and wait 2 seconds.
5. Click **Excluir** again on the same row and wait 2 seconds.

## Expected result

At step 4, the first click shows the alert **Não é possível excluir o próprio usuário!** right away.

## Actual result

- Step 4 (first click): nothing happens. The button only gets focus, no alert is shown, the row stays in the list, and no request is sent to the API.
- Step 5 (second click): the red alert **Não é possível excluir o próprio usuário!** appears. Still no request is sent; the row stays.

## Evidence

![First click on Excluir on the admin's own row: no alert](evidence/01-first-click-no-feedback.png)
*After the first click on **Excluir** in the logged-in admin's row (`true` in **Administrador**): the button is focused, but no message is shown.*

![Second click: alert "Não é possível excluir o próprio usuário!"](evidence/02-second-click-shows-alert.png)
*After the second click on the same button, the alert **Não é possível excluir o próprio usuário!** appears at the top of the list.*

## Additional info

- Also happens right after reloading the page.
- The issue only affects the own-user check. Clicking **Excluir** on another user's row works on the first click, both before and after a reload: `DELETE /usuarios/{_id}` → **200**, the page reloads, and the row is removed.
- The own-user check runs only in the frontend: no request is sent on either click, so the defect is in the client-side handler.
