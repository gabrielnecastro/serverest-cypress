export const shoppingListPage = {
  path: "/minhaListaDeProdutos",

  productName() {
    return cy.getByTestId("shopping-cart-product-name");
  },

  productQuantity() {
    return cy.getByTestId("shopping-cart-product-quantity");
  },
};