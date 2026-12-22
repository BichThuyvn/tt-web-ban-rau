const products = require("./products.js");
const combos = require("./combos.js");

const productList = Array.isArray(products)
  ? products
  : products.items || products.products || [];
const comboList = Array.isArray(combos)
  ? combos
  : combos.items || combos.combos || [];

module.exports = {
  products: productList,
  combos: comboList,
  all: [...productList, ...comboList],
};
