import { newAdministrator, newUser, newProduct } from "../../support/factories";
import { MESSAGES } from "../../support/messages";
import {
  apiRequest,
  createUserAndLogin,
  createProduct,
} from "../../support/api";

describe("API - Product and cart integrity", () => {
  let adminToken;
  let productId;
  let userToken;

  beforeEach(() => {
    createUserAndLogin(newAdministrator())
      .then((token) => {
        adminToken = token;
        return createProduct(token, newProduct({ quantidade: 10 }));
      })
      .then((id) => {
        productId = id;
      });

    createUserAndLogin(newUser()).then((token) => {
      userToken = token;

      apiRequest("POST", "/carrinhos", {
        body: { produtos: [{ idProduto: productId, quantidade: 1 }] },
        token: userToken,
      }).then((response) => {
        expect(response.status).to.eq(201);
      });
    });
  });

  it("should not delete a product that is in a cart", () => {
    apiRequest("DELETE", `/produtos/${productId}`, { token: adminToken }).then(
      (response) => {
        expect(response.status).to.eq(400);
        expect(response.body.message).to.eq(MESSAGES.productInCart);
      },
    );

    apiRequest("GET", `/produtos/${productId}`).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body._id).to.eq(productId);
    });
  });

  it("should delete the product after the purchase is completed", () => {
    apiRequest("DELETE", "/carrinhos/concluir-compra", {
      token: userToken,
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.message).to.eq(MESSAGES.recordDeleted);
    });

    apiRequest("DELETE", `/produtos/${productId}`, { token: adminToken }).then(
      (response) => {
        expect(response.status).to.eq(200);
        expect(response.body.message).to.eq(MESSAGES.recordDeleted);
      },
    );

    apiRequest("GET", `/produtos/${productId}`).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.message).to.eq(MESSAGES.productNotFound);
    });
  });
});
