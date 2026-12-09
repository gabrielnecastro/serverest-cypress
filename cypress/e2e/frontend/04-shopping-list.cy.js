import { newAdministrator, newProduct, newUser } from "../../support/factories";
import { createProduct, createUserAndLogin } from "../../support/api";
import { homePage } from "../../pages/home-page";
import { shoppingListPage } from "../../pages/shopping-list-page";

describe("Frontend - Shopping list", () => {
  it("should search a product and add it to the shopping list", () => {
    const product = newProduct();
    const user = newUser();

    createUserAndLogin(newAdministrator()).then((adminToken) => {
      createProduct(adminToken, product);
    });

    createUserAndLogin(user).then((userToken) => {
      cy.visitAsLoggedUser(homePage.path, user, userToken);
    });

    homePage.search(product.nome);
    homePage.addToList(product.nome);

    cy.location("pathname").should("eq", shoppingListPage.path);
    shoppingListPage.productName().should("contain", product.nome);
    shoppingListPage.productQuantity().should("contain", "Total: 1");
  });
});
