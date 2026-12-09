import { newAdministrator, newUser } from "../../support/factories";
import { createUserAndLogin } from "../../support/api";
import { adminUserRegistrationPage } from "../../pages/admin-user-registration-page";
import { userListPage } from "../../pages/user-list-page";

describe("Frontend - Admin user management", () => {
  it("should register a new administrator", () => {
    const admin = newAdministrator();
    const newAdmin = newAdministrator();

    cy.intercept("POST", "**/usuarios").as("createUser");

    createUserAndLogin(admin).then((token) => {
      cy.visitAsLoggedUser(adminUserRegistrationPage.path, admin, token);
    });

    adminUserRegistrationPage.register(newAdmin);

    cy.wait("@createUser").its("response.statusCode").should("eq", 201);
    cy.location("pathname").should("eq", userListPage.path);

    userListPage
      .userRow(newAdmin.email)
      .should("be.visible")
      .and("contain", newAdmin.nome)
      .and("contain", newAdmin.email)
      .find("td")
      .eq(3)
      .should("have.text", "true");
  });

  it("should register a new regular user", () => {
    const admin = newAdministrator();
    const regularUser = newUser();

    cy.intercept("POST", "**/usuarios").as("createUser");

    createUserAndLogin(admin).then((token) => {
      cy.visitAsLoggedUser(adminUserRegistrationPage.path, admin, token);
    });

    adminUserRegistrationPage.register(regularUser);

    cy.wait("@createUser").its("response.statusCode").should("eq", 201);
    cy.location("pathname").should("eq", userListPage.path);

    userListPage
      .userRow(regularUser.email)
      .should("be.visible")
      .and("contain", regularUser.nome)
      .and("contain", regularUser.email)
      .find("td")
      .eq(3)
      .should("have.text", "false");
  });
});
