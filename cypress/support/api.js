export const apiRequest = (method, path, { body, token } = {}) => {
  return cy.request({
    method,
    url: `${Cypress.expose("apiUrl")}${path}`,
    body,
    headers: token ? { Authorization: token } : {},
    failOnStatusCode: false,
  });
};

export const createUser = (user) => {
  return apiRequest("POST", "/usuarios", { body: user }).then((response) => {
    expect(response.status).to.eq(201);
  });
};

export const createUserAndLogin = (user) => {
  return createUser(user)
    .then(() => {
      return apiRequest("POST", "/login", {
        body: { email: user.email, password: user.password },
      });
    })
    .then((response) => {
      expect(response.status).to.eq(200);
      return response.body.authorization;
    });
};

export const createProduct = (token, product) => {
  return apiRequest("POST", "/produtos", { body: product, token }).then(
    (response) => {
      expect(response.status).to.eq(201);
      return response.body._id;
    },
  );
};
