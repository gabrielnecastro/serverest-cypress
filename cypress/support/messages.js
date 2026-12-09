// API response messages, kept in Portuguese exactly as ServeRest returns them.
// The frontend shows these same texts in its alerts.
export const MESSAGES = {
  // Shared by more than one resource
  registrationSuccess: "Cadastro realizado com sucesso",
  recordDeleted: "Registro excluído com sucesso",

  // Users
  emailAlreadyInUse: "Este email já está sendo usado",

  // Login
  loginSuccess: "Login realizado com sucesso",
  invalidCredentials: "Email e/ou senha inválidos",
  emailRequired: "Email é obrigatório",
  passwordRequired: "Password é obrigatório",

  // Authorization
  adminOnlyRoute: "Rota exclusiva para administradores",
  invalidToken:
    "Token de acesso ausente, inválido, expirado ou usuário do token não existe mais",

  // Products
  productNameInUse: "Já existe produto com esse nome",
  productNotFound: "Produto não encontrado",
  productInCart: "Não é permitido excluir produto que faz parte de carrinho",

  // Carts
  duplicateProduct: "Não é permitido possuir produto duplicado",
  insufficientStock: "Produto não possui quantidade suficiente",
  onlyOneCartAllowed: "Não é permitido ter mais de 1 carrinho",
  purchaseCancelled:
    "Registro excluído com sucesso. Estoque dos produtos reabastecido",
};
