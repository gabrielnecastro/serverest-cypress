import { newAdministrator, newProduct } from "../../support/factories";
import { MESSAGES } from "../../support/messages";
import { createProduct, createUserAndLogin } from "../../support/api";
import { productRegistrationPage } from "../../pages/product-registration-page";

describe("Frontend - Admin product registration", () => {
  it("should register a product and show it in the product list", () => {
    const admin = newAdministrator();
    const product = newProduct();

    cy.intercept("POST", "**/produtos").as("createProduct");

    createUserAndLogin(admin).then((token) => {
      cy.visitAsLoggedUser(productRegistrationPage.path, admin, token);
    });

    productRegistrationPage.register(product);

    cy.wait("@createProduct").its("response.statusCode").should("eq", 201);
    cy.location("pathname").should("eq", "/admin/listarprodutos");
    cy.contains("td", product.nome).should("be.visible");
  });

  it("should show an error message for a duplicate product name", () => {
    const admin = newAdministrator();
    const existingProduct = newProduct();
    const duplicateProduct = newProduct({ nome: existingProduct.nome });

    cy.intercept("POST", "**/produtos").as("createProduct");

    createUserAndLogin(admin).then((token) => {
      createProduct(token, existingProduct);
      cy.visitAsLoggedUser(productRegistrationPage.path, admin, token);
    });

    productRegistrationPage.register(duplicateProduct);

    cy.wait("@createProduct").its("response.statusCode").should("eq", 400);
    cy.getAlert(MESSAGES.productNameInUse).should("be.visible");
    cy.location("pathname").should("eq", productRegistrationPage.path);
  });
});
