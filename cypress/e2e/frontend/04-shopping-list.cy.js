import { newAdministrator, newProduct, newUser } from "../../support/factories";
import { createProduct, createUserAndLogin } from "../../support/api";
import { homePage } from "../../pages/home-page";
import { shoppingListPage } from "../../pages/shopping-list-page";

describe("Frontend - Shopping list", () => {
  let product;

  beforeEach(() => {
    product = newProduct();
    const user = newUser();

    createUserAndLogin(newAdministrator()).then((adminToken) => {
      createProduct(adminToken, product);
    });

    createUserAndLogin(user).then((userToken) => {
      cy.visitAsLoggedUser(homePage.path, user, userToken);
    });
  });

  it("should search a product and add it to the shopping list", () => {
    homePage.search(product.nome);
    homePage.addToList(product.nome);

    cy.location("pathname").should("eq", shoppingListPage.path);
    shoppingListPage.productName().should("contain", product.nome);
    shoppingListPage.productQuantity().should("contain", "Total: 1");
  });

  it("should update quantity and price when the quantity is increased", () => {
    homePage.search(product.nome);
    homePage.addToList(product.nome);

    shoppingListPage.productQuantity().should("have.text", "Total: 1");
    shoppingListPage
      .productPrice()
      .should("have.text", `Preço R$${product.preco}`);

    shoppingListPage.increaseQuantity();

    shoppingListPage.productQuantity().should("have.text", "Total: 2");
    shoppingListPage
      .productPrice()
      .should("have.text", `Preço R$${product.preco * 2}`);
  });

  it("should update quantity and price when the quantity is decreased", () => {
    homePage.search(product.nome);
    homePage.addToList(product.nome);
    shoppingListPage.increaseQuantity();

    shoppingListPage.productQuantity().should("have.text", "Total: 2");
    shoppingListPage
      .productPrice()
      .should("have.text", `Preço R$${product.preco * 2}`);

    shoppingListPage.decreaseQuantity();

    shoppingListPage.productQuantity().should("have.text", "Total: 1");
    shoppingListPage
      .productPrice()
      .should("have.text", `Preço R$${product.preco}`);
  });

  it("should clear the shopping list", () => {
    homePage.search(product.nome);
    homePage.addToList(product.nome);

    shoppingListPage.productName().should("contain", product.nome);

    shoppingListPage.clearList();

    shoppingListPage
      .emptyMessage()
      .should("have.text", "Seu carrinho está vazio");
    shoppingListPage.productName().should("not.exist");
    cy.location("pathname").should("eq", shoppingListPage.path);
  });
});