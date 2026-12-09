import { newAdministrator, newUser, newProduct } from "../../support/factories";
import { MESSAGES } from "../../support/messages";
import {
  apiRequest,
  createUserAndLogin,
  createProduct,
} from "../../support/api";

describe("API - Cart and stock control", () => {
  it("should reduce product stock when a cart is created", () => {
    const product = newProduct({ quantidade: 10 });

    createUserAndLogin(newAdministrator()).then((adminToken) => {
      createProduct(adminToken, product).then((productId) => {
        createUserAndLogin(newUser()).then((userToken) => {
          apiRequest("POST", "/carrinhos", {
            body: { produtos: [{ idProduto: productId, quantidade: 2 }] },
            token: userToken,
          }).then((response) => {
            expect(response.status).to.eq(201);
            expect(response.body.message).to.eq(MESSAGES.registrationSuccess);
          });
          
          apiRequest("GET", `/produtos/${productId}`).then((response) => {
            expect(response.status).to.eq(200);
            // 10 - 2 from the cart
            expect(response.body.quantidade).to.eq(8);
          });
        });
      });
    });
  });

  it("should restore product stock when a purchase is cancelled", () => {
    const product = newProduct({ quantidade: 10 });

    createUserAndLogin(newAdministrator()).then((adminToken) => {
      createProduct(adminToken, product).then((productId) => {
        createUserAndLogin(newUser()).then((userToken) => {
          apiRequest("POST", "/carrinhos", {
            body: { produtos: [{ idProduto: productId, quantidade: 2 }] },
            token: userToken,
          }).then((response) => {
            expect(response.status).to.eq(201);
          });

          apiRequest("DELETE", "/carrinhos/cancelar-compra", {
            token: userToken,
          }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body.message).to.eq(MESSAGES.purchaseCancelled);
          });

          apiRequest("GET", `/produtos/${productId}`).then((response) => {
            expect(response.status).to.eq(200);
            // Cancelling returns the 2 units: back to the initial stock
            expect(response.body.quantidade).to.eq(10);
          });
        });
      });
    });
  });
});
