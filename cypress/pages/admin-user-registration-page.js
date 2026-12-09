export const adminUserRegistrationPage = {
  path: "/admin/cadastrarusuarios",

  register(user) {
    cy.getByTestId("nome").type(user.nome);
    cy.getByTestId("email").type(user.email);
    cy.getByTestId("password").type(user.password);
    if (user.administrador === "true") {
      cy.getByTestId("checkbox").check();
    }
    cy.getByTestId("cadastrarUsuario").click();
  },
};