export const userListPage = {
  path: "/admin/listarusuarios",

  userRow(email) {
    return cy.contains("tr", email, { timeout: 10000 });
  },
};