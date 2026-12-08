const { defineConfig } = require("cypress");
const { allureCypress } = require("allure-cypress/reporter");

module.exports = defineConfig({
  e2e: {
    baseUrl: "https://front.serverest.dev",
    expose: {
      apiUrl: "https://serverest.dev",
    },
    setupNodeEvents(on, config) {
      allureCypress(on, config, { resultsDir: "allure-results" });
      return config;
    },
  },
});
