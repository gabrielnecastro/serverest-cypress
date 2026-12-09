# BUG-001: Login retry sends empty credentials after failure

| Field | Value |
|-------|-------|
| Type | Bug |
| Severity | Medium |
| Priority | Medium |
| Status | Open |
| Feature | Login page (`/login`) |
| Environment | https://front.serverest.dev (API: https://serverest.dev), Chrome 158, Windows 11 |
| Found on | 2026-12-09 |

## Summary

After a failed login with a wrong password, clicking **Entrar** a second time without editing the fields sends an empty body to `POST /login`. The page then shows **Email é obrigatório** and **Password é obrigatório**, even though both fields still show the typed values.

## Preconditions

- A regular user (not an administrator) is registered via `/cadastrarusuarios`. During testing: `bug.login.k7q2m9@qa.com.br` (password redacted).
- The user is logged out.

## Steps to reproduce

1. Go to `https://front.serverest.dev/login`.
2. Type the registered user's email in **Digite seu email**.
3. Type a wrong password in **Digite sua senha**.
4. Click **Entrar**.
5. Note the **Email e/ou senha inválidos** message. Both fields still show the typed values.
6. Without editing either field, click **Entrar** again.

## Expected result

The second click sends the same email and password to `POST /login`, and the page shows **Email e/ou senha inválidos** again.

## Actual result

The second click sends `POST /login` with an empty body. The API returns `400`, and the page shows two messages: **Email é obrigatório** and **Password é obrigatório**. The email field still shows `bug.login.k7q2m9@qa.com.br` and the password field is still filled.

**1st click: `POST https://serverest.dev/login` → `401`**

Request body:
```json
{ "email": "bug.login.k7q2m9@qa.com.br", "password": "[REDACTED]" }
```

Response body:
```json
{ "message": "Email e/ou senha inválidos" }
```

**2nd click: `POST https://serverest.dev/login` → `400`**

Request body:
```json
{}
```

Response body:
```json
{
  "email": "email é obrigatório",
  "password": "password é obrigatório"
}
```

## Evidence

![Second click: required-field errors although both fields are filled](evidence/01-second-click-required-field-errors.png)
*After the second click on **Entrar**: **Email é obrigatório** and **Password é obrigatório** appear while the fields still show the typed values.*

![First click: invalid credentials message](evidence/02-first-click-invalid-credentials.png)
*After the first click on **Entrar** with a wrong password: **Email e/ou senha inválidos** (expected behaviour).*


## Additional info

- Likely cause (from the frontend bundle): the login form keeps the typed values in its component state, and the request error handler resets that state to its initial value. The inputs keep showing the old text, but the next submit sends empty values.
- Workaround: retype both fields before clicking **Entrar** again.
