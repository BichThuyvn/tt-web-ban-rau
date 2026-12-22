// src/_data/combos.js
module.exports = [
  {
    name: "Combo canh rau mùa hè",
    sku: "combo-canh-mua-he",
    category: "combo",
    type: "combo",
    unit: "combo",
    price: 39000,
    oldPrice: 48000,
    badge: "Giảm 18%",
    rating: 4.9,
    reviews: 42,
    inStock: true,
    weights: ["1 combo", "2 combo"],
    defaultWeight: "1 combo",
    image: "/images/combo-canh-chua.jpg",
    images: ["/images/combo-canh-chua.jpg", "/images/rau-muong.jpg"],
    description:
      "Set rau nấu canh 3–4 người (khoảng 20 phút), tiết kiệm hơn mua lẻ.",
    items: [
      "Rau muống sạch (500g)",
      "Cà chua Đà Lạt (500g)",
      "Xà lách giòn (300g)",
    ],
    detail: {
      heading: "Thành phần & gợi ý chế biến",
      paragraphs: [
        "Rau được chọn theo chuyến thu hoạch trong ngày, phù hợp nấu canh chua, luộc hoặc trộn salad.",
      ],
      nutrition: {
        note: "Khẩu phần tham khảo cho 1 combo",
        rows: [
          { label: "Số người ăn", value: "3–4 người" },
          { label: "Thời gian sơ chế & nấu", value: "~20 phút" },
        ],
      },
    },
  },
  {
    name: "Set lẩu nấm & rau xanh",
    sku: "combo-lau-nam",
    category: "combo",
    type: "combo",
    unit: "combo",
    price: 52000,
    oldPrice: 65000,
    badge: "Giảm 20%",
    rating: 4.8,
    reviews: 31,
    inStock: true,
    weights: ["1 combo", "2 combo"],
    defaultWeight: "1 combo",
    image: "/images/combo-lau-nam.jpg",
    images: ["/images/combo-lau-nam.jpg", "/images/bong-cai-xanh.jpg"],
    description:
      "Set rau củ ăn lẩu 2–3 người (khoảng 15 phút), giòn ngọt tự nhiên.",
    items: ["Bông cải xanh (500g)", "Cà rốt (500g)", "Khoai tây (500g)"],
    detail: {
      heading: "Thành phần & gợi ý chế biến",
      paragraphs: [
        "Phù hợp nhúng lẩu nấm, lẩu gà hoặc hầm canh củ quả cho bữa sum họp gọn nhẹ.",
      ],
      nutrition: {
        note: "Khẩu phần tham khảo cho 1 combo",
        rows: [
          { label: "Số người ăn", value: "2–3 người" },
          { label: "Thời gian sơ chế & nấu", value: "~15 phút" },
        ],
      },
    },
  },
  {
    name: "Combo xào thập cẩm gia đình",
    sku: "combo-xao-thap-cam",
    category: "combo",
    type: "combo",
    unit: "combo",
    price: 45000,
    oldPrice: 53000,
    badge: "Giảm 15%",
    rating: 4.9,
    reviews: 27,
    inStock: true,
    weights: ["1 combo", "2 combo"],
    defaultWeight: "1 combo",
    image: "/images/combo-xao-thap-cam.jpg",
    images: ["/images/combo-xao-thap-cam.jpg", "/images/ca-rot.jpg"],
    description:
      "Set rau củ xào 2–4 người (khoảng 15 phút), đủ màu sắc và chất xơ.",
    items: [
      "Bông cải xanh (400g)",
      "Cà rốt (400g)",
      "Cà chua bi / cà chua (400g)",
    ],
    detail: {
      heading: "Thành phần & gợi ý chế biến",
      paragraphs: [
        "Dễ phối hợp với thịt bò, thịt gà hoặc đậu hũ non, giữ độ giòn khi xào lửa lớn.",
      ],
      nutrition: {
        note: "Khẩu phần tham khảo cho 1 combo",
        rows: [
          { label: "Số người ăn", value: "2–4 người" },
          { label: "Thời gian sơ chế & nấu", value: "~15 phút" },
        ],
      },
    },
  },
];
