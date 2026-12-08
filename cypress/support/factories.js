import { faker } from "@faker-js/faker";

export const newUser = (customData = {}) => ({
  nome: faker.person.fullName(),
  email: `user.qa.${faker.string.alphanumeric(6)}@qa.com.br`.toLowerCase(),
  password: faker.internet.password(),
  administrador: "false",
  ...customData,
});

export const newAdministrator = (customData = {}) => ({
  nome: faker.person.fullName(),
  email: `user.admin.${faker.string.alphanumeric(6)}@qa.com.br`.toLowerCase(),
  password: faker.internet.password(),
  administrador: "true",
  ...customData,
});

export const newProduct = (customData = {}) => ({
  nome: `Product QA ${faker.string.alphanumeric(4)}`,
  preco: faker.number.int({ min: 10, max: 1000 }),
  descricao: faker.commerce.productDescription(),
  quantidade: faker.number.int({ min: 10, max: 100 }),
  ...customData,
});
