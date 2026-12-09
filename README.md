# ServeRest — testes de API e E2E com Cypress

🇧🇷 **Português** · 🇺🇸 [English](README.en.md)

[![Cypress](https://github.com/gabrielnecastro/serverest-cypress/actions/workflows/cypress.yml/badge.svg)](https://github.com/gabrielnecastro/serverest-cypress/actions/workflows/cypress.yml)

Testes automatizados do [ServeRest](https://serverest.dev), feitos para o desafio técnico de QA Engineer: **5 cenários de API e 5 cenários de frontend (E2E)**, todos com Cypress.

Meu objetivo não foi cobrir todos os endpoints. Escolhi os fluxos em que um bug causaria mais estrago (controle de acesso, estoque, regras do carrinho) e garanti que cada teste rode sozinho, em qualquer ordem, num ambiente público e compartilhado.

---

## Sumário

- [Stack](#stack)
- [Como executar](#como-executar)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Cenários de teste](#cenários-de-teste)
- [Estratégia e decisões técnicas](#estratégia-e-decisões-técnicas)
- [Defeitos e melhorias encontrados](#defeitos-e-melhorias-encontrados)
- [Limitações conhecidas e próximos passos](#limitações-conhecidas-e-próximos-passos)

---

## Stack

| Ferramenta | Versão | Por quê |
|------------|--------|---------|
| Cypress | 16.5 | Pedido no desafio; cobre API (`cy.request`) e interface no mesmo runner |
| JavaScript | — | Menos configuração para uma suíte de 10 cenários; o foco fica nos testes |
| @faker-js/faker | 10.6 | Dados de teste únicos a cada execução |
| Allure (allure-cypress + Allure 3 CLI) | 3.x | Relatório HTML legível, gerado localmente e no CI |
| GitHub Actions | — | Roda a suíte completa a cada push na `main` e em todo pull request |

---

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou superior
- Google Chrome (os scripts rodam no Chrome, o mesmo navegador usado no CI)

### Instalação

```bash
git clone https://github.com/gabrielnecastro/serverest-cypress.git
cd serverest-cypress
npm ci
```

Não é preciso `.env` nem configuração extra: as URLs são públicas e cada teste cria os próprios usuários e produtos.

### Rodando os testes

| Comando | O que faz |
|---------|-----------|
| `npm test` | Roda a suíte completa em modo headless no Chrome |
| `npm run test:api` | Roda só os specs de API |
| `npm run test:frontend` | Roda só os specs de frontend |
| `npm run cypress:open` | Abre o runner interativo do Cypress |
| `npm run report` | Gera o relatório Allure da última execução e abre no navegador |

### Relatório no CI

Cada execução do GitHub Actions publica o relatório Allure como o artefato **`allure-report`**. Para ver: abra uma execução na [aba Actions](https://github.com/gabrielnecastro/serverest-cypress/actions), baixe o artefato, descompacte e abra o `index.html`.

---

## Estrutura do projeto

```
cypress/
├── e2e/
│   ├── api/          # 5 cenários de API
│   └── frontend/     # 5 cenários de frontend
├── pages/            # Page objects leves: seletores e ações de cada tela
└── support/
    ├── api.js        # apiRequest + helpers de preparação (createUser, createUserAndLogin, createProduct)
    ├── commands.js   # getByTestId, getAlert, visitAsLoggedUser
    ├── factories.js  # newUser, newAdministrator, newProduct
    └── messages.js   # Mensagens da API, exatamente como o ServeRest retorna
bug-reports/          # Um relatório por defeito ou melhoria, com prints
```

Os specs são numerados de acordo com as tabelas abaixo. A numeração só facilita a leitura; nenhum spec depende de outro.

---

## Cenários de teste

**Como ler esta seção:** cada bloco `describe` é um **cenário de teste** (uma funcionalidade, fluxo ou regra de negócio) e cada `it` dentro dele é um **caso de teste**. São 10 cenários e 29 casos de teste no total (14 de API e 15 de frontend).

Os títulos dos testes no código estão em inglês; aqui eles aparecem descritos em português.

### API (https://serverest.dev)

| # | Cenário | Casos de teste | Por que importa |
|---|---------|----------------|-----------------|
| 1 | **Cadastro e autenticação de usuário**<br>`api/01-user-registration-and-authentication.cy.js` | • Cria um novo usuário (201)<br>• Rejeita email já cadastrado (400)<br>• Login com credenciais válidas retorna token `Bearer`<br>• Rejeita senha errada (401) | Porta de entrada de tudo: sem usuário e token nenhum outro fluxo funciona. O email único protege a integridade dos dados. |
| 2 | **Autorização de produtos por perfil**<br>`api/02-product-authorization-by-profile.cy.js` | • Administrador cadastra produto (201)<br>• Usuário comum é bloqueado (403)<br>• Requisição sem token é bloqueada (401) | Controle de acesso é área de alto risco: uma falha aqui deixa qualquer usuário alterar o catálogo. |
| 3 | **Carrinho e controle de estoque**<br>`api/03-cart-and-stock-control.cy.js` | • Criar um carrinho reduz o estoque do produto<br>• Cancelar a compra devolve o estoque | Estoque é a regra de negócio central da loja. Estoque errado significa vender o que não existe ou bloquear o que existe. |
| 4 | **Regras de criação de carrinho**<br>`api/04-cart-creation-rules.cy.js` | • Rejeita produto duplicado no mesmo carrinho<br>• Rejeita quantidade acima do estoque, e o estoque não muda<br>• Rejeita um segundo carrinho para o mesmo usuário, e o estoque só é reduzido uma vez | Caminhos negativos do carrinho. As verificações de estoque garantem que uma requisição rejeitada não deixa efeito colateral. |
| 5 | **Integridade entre produto e carrinho**<br>`api/05-product-and-cart-integrity.cy.js` | • Produto que está em um carrinho não pode ser excluído (400)<br>• Depois de concluir a compra, o produto pode ser excluído | Protege a integridade referencial entre produtos e carrinhos, uma fonte clássica de dados órfãos. |

### Frontend (https://front.serverest.dev)

| # | Cenário | Casos de teste | Por que importa |
|---|---------|----------------|-----------------|
| 1 | **Cadastro de usuário**<br>`frontend/01-user-registration.cy.js` | • Cadastra um novo usuário, mostra a mensagem de sucesso e redireciona para `/home` | Primeiro contato de um novo cliente com a loja. |
| 2 | **Login por perfil**<br>`frontend/02-login-by-profile.cy.js` | • Administrador é redirecionado para `/admin/home`<br>• Usuário comum é redirecionado para `/home`<br>• Senha errada mostra erro<br>• Email não cadastrado mostra erro<br>• Senha vazia mostra mensagem de validação<br>• Email e senha vazios mostram as duas mensagens de validação | A interface decide onde cada perfil cai. Um redirecionamento errado expõe telas indevidas ou bloqueia o usuário. |
| 3 | **Cadastro de produto pelo administrador**<br>`frontend/03-admin-product-registration.cy.js` | • Cadastra um produto e ele aparece na listagem<br>• Nome de produto duplicado mostra erro e mantém o usuário no formulário | Principal tarefa do administrador; valida formulário, chamada à API e listagem juntos. |
| 4 | **Lista de compras**<br>`frontend/04-shopping-list.cy.js` | • Pesquisa um produto e adiciona à lista de compras<br>• Aumentar a quantidade atualiza o total e o preço<br>• Diminuir a quantidade atualiza o total e o preço<br>• Limpar a lista mostra a mensagem de lista vazia | A jornada principal do cliente: encontrar um produto, adicioná-lo à lista e ajustar a quantidade com o preço correto. |
| 5 | **Gestão de usuários pelo administrador**<br>`frontend/05-admin-user-management.cy.js` | • Cadastra um novo administrador, que aparece na listagem como admin<br>• Cadastra um novo usuário comum, que aparece na listagem como não admin | Um admin criando outro admin é uma ação sensível; o teste confere que o perfil é salvo como escolhido. |

---

## Estratégia e decisões técnicas

**Cada teste cria os próprios dados.** O ServeRest é um ambiente público: qualquer pessoa pode alterar ou apagar registros, e o banco é reiniciado de tempos em tempos. Por isso nenhum teste depende de dados pré-existentes (nem do admin padrão `fulano@qa.com`). Cada teste cria pela API os usuários e produtos de que precisa.

**Dados aleatórios, condições fixas.** O Faker gera nomes, emails e preços, mas nunca a condição que está sendo testada. Um usuário comum é sempre `administrador: "false"`, e uma verificação de estoque sempre parte de uma quantidade conhecida (`quantidade: 10`). Sortear a condição tornaria impossível reproduzir uma falha.

**Emails únicos.** Os emails seguem o padrão `user.qa.<6 caracteres aleatórios>@qa.com.br` (ou `user.admin.` para administradores). O `faker.internet.email()` pode repetir num banco compartilhado, e só o `Date.now()` pode colidir quando dois testes rodam no mesmo milissegundo.

**Preparação do frontend pela API.** Nos testes de frontend, usuários, produtos e a sessão são criados pela API, e a sessão é gravada no `localStorage` antes de a página carregar (`cy.visitAsLoggedUser`). Assim cada teste de interface foca só na tela testada e fica mais rápido e menos instável. A exceção é o cenário 2, que testa o próprio login pela interface.

**Esperar pela rede, não pelo tempo.** Quando uma ação na interface chama a API, o teste intercepta a requisição e espera por ela (`cy.intercept` + `cy.wait`), depois confere o status code. Não há `cy.wait(ms)` fixo.

**Seletores.** `data-testid` em primeiro lugar (`cy.getByTestId`). Mensagens de erro são buscadas por `[role="alert"]` (`cy.getAlert`), que é como a aplicação as expõe para tecnologias assistivas. Onde a aplicação não tem nenhum dos dois, os seletores usados nas ações (o card de produto na home, a linha de um usuário na listagem) ficam no page object, para mudar num lugar só. Algumas verificações pontuais nas tabelas de listagem ficam no próprio spec: o nome do produto numa célula e a coluna **Administrador**, encontrada pela posição. A coluna pela posição é o seletor mais frágil da suíte e seria o primeiro a ir para o page object.

**Mensagens da API em português.** Campos do payload, rotas e mensagens são o contrato da API, então ficam exatamente como o ServeRest define (`nome`, `administrador`, `/usuarios`, `"Cadastro realizado com sucesso"`). Elas ficam em `support/messages.js` porque a mesma mensagem é verificada em testes de API e de interface. Todo o resto (código, títulos dos testes, commits) está em inglês.

**Page objects leves.** Um arquivo pequeno por tela, com seletores e ações, sem classes base ou herança. Os helpers de API são funções simples. A ideia foi usar a menor estrutura que ainda mantém os specs legíveis.

**Sem Cucumber/Gherkin.** Títulos descritivos em `describe`/`it` já funcionam como especificação, e uma camada BDD acrescentaria um plugin e uma etapa de tradução sem aumentar a cobertura.

**Um retry no modo run.** O `retries.runMode` está em `1` porque a suíte roda contra um ambiente público que pode ficar lento ou instável por alguns instantes. Localmente (`cypress open`) não há retry, para que uma falha real nunca fique escondida enquanto os testes são escritos. As tentativas de cada teste ficam registradas no relatório Allure, então um teste que só passou no retry não passa despercebido.

**Suíte enxuta.** O ServeRest online limita tráfego com cara de teste de carga (HTTP 429), por isso a suíte evita loops de requisição e execução em paralelo.

---

## Defeitos e melhorias encontrados

Estes pontos apareceram em testes exploratórios e na análise do comportamento do frontend. Eles estão **documentados aqui em vez de automatizados**: um teste esperando o comportamento correto falharia sempre, e um teste esperando o comportamento atual aprovaria o defeito.

Cada item com relatório tem uma pasta em [`bug-reports/`](bug-reports/) com passos para reproduzir, resultado esperado e obtido, requisições e prints.

| ID | Título | Tipo | Severidade | Prioridade |
|----|--------|------|------------|------------|
| [BUG-001](bug-reports/BUG-001-login-retry-sends-empty-credentials/) | O login envia credenciais vazias na segunda tentativa | Defeito | Média | Média |
| [BUG-002](bug-reports/BUG-002-self-delete-warning-needs-second-click/) | O aviso ao excluir o próprio usuário só aparece no segundo clique | Defeito | Baixa | Baixa |
| BUG-003 | Senhas dos usuários armazenadas e expostas em texto puro | Defeito | Crítica | Alta |
| [IMP-001](bug-reports/IMP-001-regular-user-can-open-admin-product-form/) | Usuário comum consegue abrir páginas de admin pela URL | Melhoria | — | Média |
| IMP-002 | O alerta de sucesso não é anunciado por leitores de tela | Melhoria | — | Baixa |

### Defeitos

**BUG-001. O login envia credenciais vazias na segunda tentativa**
Em `/login`, informe um email cadastrado e uma senha errada e clique em **Entrar**: aparece "Email e/ou senha inválidos", como esperado. Clique em **Entrar** de novo sem mexer nos campos: o `POST /login` vai com o corpo vazio, a API responde 400 e aparecem "Email é obrigatório" e "Password é obrigatório", embora os dois campos continuem mostrando o que foi digitado. O usuário precisa digitar tudo de novo.
*Causa provável:* depois do erro, o formulário reinicia o estado interno, mas os campos continuam exibindo o texto antigo. Os formulários de cadastro de usuário e de produto usam o mesmo padrão e podem ter o mesmo problema (não verificado).

**BUG-002. O aviso ao excluir o próprio usuário só aparece no segundo clique**
Em `/admin/listarusuarios`, o primeiro clique em **Excluir** na linha do próprio admin logado não faz nada; a mensagem "Não é possível excluir o próprio usuário!" só aparece no segundo clique, mesmo depois de recarregar a página. Nas linhas de outros usuários, o **Excluir** funciona no primeiro clique.

**BUG-003. Senhas dos usuários armazenadas e expostas em texto puro**
A listagem de usuários do admin mostra a senha de todos, e o `GET /usuarios` retorna o campo `password` legível, o que indica que as senhas são guardadas sem hash. O ServeRest é uma aplicação de treino, mas num produto real isso seria uma falha de segurança grave.

### Melhorias

**IMP-001. Usuário comum consegue abrir páginas de admin pela URL**
A proteção de rotas do frontend só verifica se existe um token de sessão, não o perfil do usuário. Um usuário comum que digita `/admin/cadastrarprodutos` vê o formulário e o menu de admin. Nenhum dado pode ser alterado, porque a API responde 403 ("Rota exclusiva para administradores"), regra coberta pelo cenário 2 de API. Sugestão: redirecionar para `/home` o usuário comum que abrir uma rota `/admin/*`.

**IMP-002. O alerta de sucesso não é anunciado por leitores de tela**
Os alertas de erro têm `role="alert"`, mas o alerta de sucesso ("Cadastro realizado com sucesso") não tem role, então leitores de tela não o anunciam. Sugestão: adicionar `role="status"`.

---

## Limitações conhecidas e próximos passos

- **Os dados de teste não são removidos.** Usuários e produtos criados pelos testes ficam no banco compartilhado até o reset periódico do ServeRest. Os dados únicos tornam isso seguro para os testes, mas uma etapa de limpeza (carrinho → produto → usuário) depois de cada teste deixaria o ambiente mais organizado.
- **Labels no Allure.** Adicionar labels de epic/feature/severity agruparia o relatório por área de negócio.
- **Relatório no GitHub Pages.** Publicar o relatório Allure pelo CI eliminaria o passo de baixar e descompactar.
- **Logs melhores em caso de falha.** Registrar o corpo da requisição e da resposta quando uma asserção de API falha facilitaria diagnosticar falhas no CI sem precisar rodar de novo.

---

Feito por **Gabriel Nunes e Castro** · QA Automation Engineer
