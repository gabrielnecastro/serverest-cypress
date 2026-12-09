import { newAdministrator, newUser, newProduct } from "../../support/factories";
import { MESSAGES } from "../../support/messages";
import { apiRequest, createUserAndLogin } from "../../support/api";

describe("API - Product authorization by profile", () => {
  it("should allow an administrator to create a product", () => {
    const product = newProduct();

    createUserAndLogin(newAdministrator()).then((token) => {
      apiRequest("POST", "/produtos", { body: product, token }).then(
        (response) => {
          expect(response.status).to.eq(201);
          expect(response.body.message).to.eq(MESSAGES.registrationSuccess);
          expect(response.body._id).to.be.a("string");
        },
      );
    });
  });

  it("should not allow a regular user to create a product", () => {
    const product = newProduct();

    createUserAndLogin(newUser()).then((token) => {
      apiRequest("POST", "/produtos", { body: product, token }).then(
        (response) => {
          expect(response.status).to.eq(403);
          expect(response.body.message).to.eq(MESSAGES.adminOnlyRoute);
        },
      );
    });
  });

  it("should not allow creation of a product without a token", () => {
    const product = newProduct();

    // No token: the request goes without an Authorization header
    apiRequest("POST", "/produtos", { body: product }).then((response) => {
      expect(response.status).to.eq(401);
      expect(response.body.message).to.eq(MESSAGES.invalidToken);
    });
  });
});
