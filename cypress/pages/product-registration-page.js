export const productRegistrationPage = {
  path: "/admin/cadastrarprodutos",

  register(product) {
    cy.getByTestId("nome").type(product.nome);
    cy.getByTestId("preco").type(String(product.preco));
    cy.getByTestId("descricao").type(product.descricao);
    cy.getByTestId("quantity").type(String(product.quantidade));
    cy.getByTestId("cadastarProdutos").click();
  },
};