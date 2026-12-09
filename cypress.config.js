const { defineConfig } = require("cypress");
const { allureCypress } = require("allure-cypress/reporter");

module.exports = defineConfig({
  e2e: {
    baseUrl: "https://front.serverest.dev",
    retries: {
      runMode: 1,
      openMode: 0,
    },
    expose: {
      apiUrl: "https://serverest.dev",
    },
    setupNodeEvents(on, config) {
      allureCypress(on, config, { resultsDir: "allure-results" });
      return config;
    },
  },
});
