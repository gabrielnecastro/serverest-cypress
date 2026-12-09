export const homePage = {
  path: "/home",

  search(productName) {
    cy.getByTestId("pesquisar").type(productName);
    cy.getByTestId("botaoPesquisar").click();
  },

  addToList(productName) {
    cy.contains(".card", productName)
      .find('[data-testid="adicionarNaLista"]')
      .click();
  },
};
