export const loginPage = {
  path: "/login",

  visit() {
    cy.visit(this.path);
  },

  typeEmail(email) {
    cy.getByTestId("email").type(email);
  },

  typePassword(password) {
    cy.getByTestId("senha").type(password);
  },

  submit() {
    cy.getByTestId("entrar").click();
  },

  login(email, password) {
    this.visit();
    this.typeEmail(email);
    this.typePassword(password);
    this.submit();
  },
};