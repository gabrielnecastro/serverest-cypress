export const registerPage = {
  path: "/cadastrarusuarios",

  visit() {
    cy.visit(this.path);
  },

  register(user) {
    cy.getByTestId("nome").type(user.nome);
    cy.getByTestId("email").type(user.email);
    cy.getByTestId("password").type(user.password);
    cy.getByTestId("cadastrar").click();
  },
};