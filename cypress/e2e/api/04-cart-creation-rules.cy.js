import { newAdministrator, newUser, newProduct } from "../../support/factories";
import { MESSAGES } from "../../support/messages";
import {
  apiRequest,
  createUserAndLogin,
  createProduct,
} from "../../support/api";

describe("API - Cart creation rules", () => {
  let productId;
  let userToken;

  beforeEach(() => {
    createUserAndLogin(newAdministrator())
      .then((adminToken) =>
        createProduct(adminToken, newProduct({ quantidade: 10 })),
      )
      .then((id) => {
        productId = id;
      });

    createUserAndLogin(newUser()).then((token) => {
      userToken = token;
    });
  });

  it("should not create a cart with a duplicate product", () => {
    apiRequest("POST", "/carrinhos", {
      body: {
        produtos: [
          { idProduto: productId, quantidade: 1 },
          { idProduto: productId, quantidade: 1 },
        ],
      },
      token: userToken,
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.message).to.eq(MESSAGES.duplicateProduct);
    });
  });

  it("should not create a cart with a quantity above the stock", () => {
    apiRequest("POST", "/carrinhos", {
      // Stock is 10: 11 is the smallest quantity that must be rejected
      body: { produtos: [{ idProduto: productId, quantidade: 11 }] },
      token: userToken,
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.message).to.eq(MESSAGES.insufficientStock);
    });

    apiRequest("GET", `/produtos/${productId}`).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.quantidade).to.eq(10);
    });
  });

  it("should not create a second cart for the same user", () => {
    const cart = { produtos: [{ idProduto: productId, quantidade: 1 }] };

    apiRequest("POST", "/carrinhos", { body: cart, token: userToken }).then(
      (response) => {
        expect(response.status).to.eq(201);
      },
    );

    apiRequest("POST", "/carrinhos", { body: cart, token: userToken }).then(
      (response) => {
        expect(response.status).to.eq(400);
        expect(response.body.message).to.eq(MESSAGES.onlyOneCartAllowed);
      },
    );

    apiRequest("GET", `/produtos/${productId}`).then((response) => {
      // 10 - 1 from the first cart; the rejected second cart changes nothing
      expect(response.status).to.eq(200);
      expect(response.body.quantidade).to.eq(9);
    });
  });
});
