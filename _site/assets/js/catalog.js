const products = require("./products.json"); // hoặc .js
const combos = require("./combos.js");

module.exports = {
  all: [...products, ...combos],
};
