import { newUser } from "../../support/factories";
import { MESSAGES } from "../../support/messages";

describe("API - Users", () => {
  it("should create a new user", () => {
    const userData = newUser();

    cy.request("POST", `${Cypress.expose("apiUrl")}/usuarios`, userData).then(
      (response) => {
        expect(response.status).to.eq(201);
        expect(response.body.message).to.eq(MESSAGES.registrationSuccess);
        expect(response.body._id).to.be.a("string");
      },
    );
  });
});
