module.exports = {
  priceRanges: [
    { label: "Dưới 20.000đ", value: "0-20000" },
    { label: "20.000đ - 50.000đ", value: "20000-50000" },
    { label: "50.000đ - 100.000đ", value: "50000-100000" },
    { label: "Trên 100.000đ", value: "100000-200000" },
  ],

  groups: [
    {
      title: "Danh mục",
      name: "category",
      options: [
        { label: "Rau ăn lá", value: "rau-an-la" },
        { label: "Rau củ quả", value: "rau-cu-qua" },
        { label: "Trái cây", value: "trai-cay" },
        { label: "Nấm", value: "nam" },
        { label: "Thủy canh", value: "thuy-canh" },
      ],
    },
    {
      title: "Xuất xứ",
      name: "origin",
      options: [
        { label: "Đà Lạt", value: "da-lat" },
        { label: "Nông sản hữu cơ", value: "huu-co" },
        { label: "Miền Bắc", value: "mien-bac" },
        { label: "Miền Trung", value: "mien-trung" },
        { label: "Miền Nam", value: "mien-nam" },
      ],
    },
    {
      title: "Tình trạng",
      name: "status",
      options: [
        { label: "Đang giảm giá", value: "discount" },
        { label: "Còn hàng", value: "instock" },
        { label: "Hết hàng", value: "outofstock" },
      ],
    },
  ],

  // Hiển thị breadcrumbs
  categoryNames: {
    "rau-an-la": "Rau ăn lá",
    "rau-cu-qua": "Rau củ quả",
    "trai-cay": "Trái cây",
    nam: "Nấm",
    "thuy-canh": "Thủy canh",
  },

  sorts: [
    { label: "Giá thấp đến cao", value: "price-asc" },
    { label: "Giá cao đến thấp", value: "price-desc" },
    { label: "Đánh giá cao", value: "rating" },
  ],

  promos: [
    {
      heading: "ƯU ĐÃI HÔM NAY",
      subtitle: "Rau củ tươi ngon - Giá cực tốt",
      badge: "Giảm đến 30%",
      note: "Áp dụng cho đơn từ 200.000đ",
      cta: "Mua ngay",
      href: "#",
      image: "/images/promo-1.jpg",
      bg: "#fff6dc",
    },
    {
      heading: "Rau sạch cho cuộc sống xanh",
      subtitle: "Vì sức khỏe gia đình là ưu tiên hàng đầu",
      cta: "Khám phá",
      href: "#",
      image: "/images/promo-3.jpg",
      bg: "#e9f6ef",
    },
  ],
};
