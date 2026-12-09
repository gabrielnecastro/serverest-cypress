Cypress.Commands.add("getByTestId", (testId) => {
  return cy.get(`[data-testid="${testId}"]`);
});

Cypress.Commands.add("getAlert", (message) => {
  return cy.get('[role="alert"]').contains(message).scrollIntoView();
});

Cypress.Commands.add("visitAsLoggedUser", (path, user, token) => {
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem("serverest/userToken", token);
      win.localStorage.setItem("serverest/userEmail", user.email);
      win.localStorage.setItem("serverest/userNome", user.nome);
    },
  });
});
