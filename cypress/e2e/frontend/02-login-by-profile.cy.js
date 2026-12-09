import { loginPage } from "../../pages/login-page";
import { homePage } from "../../pages/home-page";
import { newUser, newAdministrator } from "../../support/factories";
import { MESSAGES } from "../../support/messages";
import { createUser } from "../../support/api";

describe("Frontend - Login by profile", () => {
  context("Successful login", () => {
    it("should redirect an administrator to the admin home", () => {
      const admin = newAdministrator();

      createUser(admin);

      loginPage.login(admin.email, admin.password);
      cy.location("pathname").should("eq", "/admin/home");
    });

    it("should redirect a regular user to the home page", () => {
      const user = newUser();

      createUser(user);
      loginPage.login(user.email, user.password);

      cy.location("pathname").should("eq", homePage.path);
    });
  });

  context("Failed login", () => {
    it("should show an error message with a wrong password", () => {
      const user = newUser();

      createUser(user);
      loginPage.login(user.email, `${user.password}-wrongpassword`);

      cy.getAlert(MESSAGES.invalidCredentials).should("be.visible");
      cy.location("pathname").should("eq", loginPage.path);
    });

    it("should show an error message for an unregistered email", () => {
      const user = newUser();

      loginPage.login(user.email, user.password);

      cy.getAlert(MESSAGES.invalidCredentials).should("be.visible");
      cy.location("pathname").should("eq", loginPage.path);
    });

    it("should show a validation message when the password is empty", () => {
      loginPage.visit();
      loginPage.typeEmail(newUser().email);
      loginPage.submit();

      cy.getAlert(MESSAGES.passwordRequired).should("be.visible");
      cy.location("pathname").should("eq", loginPage.path);
    });

    it("should show validation messages when email and password are empty", () => {
      loginPage.visit();
      loginPage.submit();

      cy.getAlert(MESSAGES.emailRequired).should("be.visible");
      cy.getAlert(MESSAGES.passwordRequired).should("be.visible");
      cy.location("pathname").should("eq", loginPage.path);
    });
  });
});
