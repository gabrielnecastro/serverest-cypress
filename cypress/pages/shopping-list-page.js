export const shoppingListPage = {
  path: "/minhaListaDeProdutos",

  productName() {
    return cy.getByTestId("shopping-cart-product-name");
  },

  productQuantity() {
    return cy.getByTestId("shopping-cart-product-quantity");
  },

  productPrice() {
    return cy.contains("p", "Preço R$");
  },

  increaseQuantity() {
    cy.getByTestId("product-increase-quantity").click();
  },

  decreaseQuantity() {
    cy.getByTestId("product-decrease-quantity").click();
  },

  clearList() {
    cy.getByTestId("limparLista").click();
  },

  emptyMessage() {
    return cy.getByTestId("shopping-cart-empty-message");
  },
};