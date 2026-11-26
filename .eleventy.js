const { HtmlBasePlugin } = require("@11ty/eleventy");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Giữ nguyên file js tĩnh khi build
  eleventyConfig.addPassthroughCopy("src/assets/js");
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("src/assets");
  // 12000 -> "12.000đ"
  eleventyConfig.addFilter(
    "vnd",
    (n) => new Intl.NumberFormat("vi-VN").format(n) + "đ",
  );
  // Sản phẩm liên quan: cùng danh mục trước, bỏ sản phẩm hiện tại
  eleventyConfig.addFilter("related", (all, current, limit = 4) => {
    const others = all.filter((p) => p.name !== current.name);
    const sameCategory = others.filter((p) => p.category === current.category);
    const rest = others.filter((p) => p.category !== current.category);
    return [...sameCategory, ...rest].slice(0, limit);
  });
  return {
    pathPrefix: "/tt-web-ban-rau/",
    dir: {
      input: "src",
      output: "_site",
    },
  };
};
