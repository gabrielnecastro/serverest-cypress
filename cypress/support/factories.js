import { faker } from "@faker-js/faker";

export const newUser = (customData = {}) => ({
  nome: faker.person.fullName(),
  email: `user.qa.${faker.string.alphanumeric(6)}@qa.com.br`.toLowerCase(),
  password: faker.internet.password(),
  administrador: "false",
  ...customData,
});