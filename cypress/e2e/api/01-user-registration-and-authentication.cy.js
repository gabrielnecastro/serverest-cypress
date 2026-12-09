import { newUser } from "../../support/factories";
import { MESSAGES } from "../../support/messages";
import { apiRequest } from "../../support/api";

describe("API - User registration and authentication", () => {
  context("Registration", () => {
    it("should create a new user", () => {
      const userData = newUser();

      apiRequest("POST", "/usuarios", { body: userData }).then((response) => {
        expect(response.status).to.eq(201);
        expect(response.body.message).to.eq(MESSAGES.registrationSuccess);
        expect(response.body._id).to.be.a("string");
      });
    });

    it("should not create a user with an email already in use", () => {
      const existingUser = newUser();
      // Only the email repeats: the rule is about the email, not the whole payload
      const duplicateUser = newUser({ email: existingUser.email });

      apiRequest("POST", "/usuarios", { body: existingUser }).then(
        (response) => {
          expect(response.status).to.eq(201);
        },
      );

      apiRequest("POST", "/usuarios", { body: duplicateUser }).then(
        (response) => {
          expect(response.status).to.eq(400);
          expect(response.body.message).to.eq(MESSAGES.emailAlreadyInUse);
        },
      );
    });
  });

  context("Login", () => {
    it("should log in with valid credentials and return a Bearer token", () => {
      const user = newUser();

      apiRequest("POST", "/usuarios", { body: user }).then((response) => {
        expect(response.status).to.eq(201);
      });

      apiRequest("POST", "/login", {
        body: { email: user.email, password: user.password },
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.message).to.eq(MESSAGES.loginSuccess);
        expect(response.body.authorization).to.match(/^Bearer .+/);
      });
    });

    it("should not log in with a wrong password", () => {
      const user = newUser();

      apiRequest("POST", "/usuarios", { body: user }).then((response) => {
        expect(response.status).to.eq(201);
      });

      apiRequest("POST", "/login", {
        body: { email: user.email, password: `${user.password}-wrongpassword` },
      }).then((response) => {
        expect(response.status).to.eq(401);
        expect(response.body.message).to.eq(MESSAGES.invalidCredentials);
      });
    });
  });
});
