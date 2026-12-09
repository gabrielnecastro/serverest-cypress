import { registerPage } from "../../pages/register-page";
import { homePage } from "../../pages/home-page";
import { newUser } from "../../support/factories";
import { MESSAGES } from "../../support/messages";

describe("Frontend - User registration", () => {
  it("should register a new user and redirect to the home page", () => {
    const user = newUser();

    cy.intercept("POST", "**/usuarios").as("createUser");

    registerPage.visit();
    registerPage.register(user);

    cy.wait("@createUser").its("response.statusCode").should("eq", 201);
    cy.contains(MESSAGES.registrationSuccess).should("be.visible");
    cy.location("pathname").should("eq", homePage.path);
  });
});
