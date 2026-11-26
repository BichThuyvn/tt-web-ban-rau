const cart = require("./cart"); // dùng chung mức miễn phí và phí vận chuyển với trang giỏ hàng

module.exports = {
  // Địa chỉ nhận đơn. Để trống = chế độ demo (không gửi lên server, chỉ báo thành công)
  orderEndpoint: "", // ví dụ: "/api/orders"

  shippingMethods: [
    {
      id: "standard",
      name: "Giao hàng tiêu chuẩn (2 - 4 giờ)",
      desc: "Giao hàng nhanh trong khu vực nội thành",
      fee: cart.shippingFee,
      freeFrom: cart.freeShipFrom, // đủ mức này thì miễn phí
      default: true,
    },
    {
      id: "express",
      name: "Giao hàng hỏa tốc (1 - 2 giờ)",
      desc: "Áp dụng cho khu vực nội thành Hà Nội",
      fee: 30000,
      freeFrom: null, // không bao giờ miễn phí
    },
  ],

  paymentMethods: [
    {
      id: "cod",
      name: "Thanh toán khi nhận hàng (COD)",
      desc: "Thanh toán bằng tiền mặt cho nhân viên giao hàng khi nhận hàng",
      default: true,
      image: "/images/banknote.png",
    },
    {
      id: "bank",
      name: "Chuyển khoản ngân hàng",
      desc: "Chuyển qua Internet Banking hoặc ATM, thông tin tài khoản hiện sau khi đặt hàng",
      image: "/images/credit-card.png",
    },
    {
      id: "momo",
      name: "Ví MoMo",
      desc: "Thanh toán nhanh qua ví MoMo, chuyển sang MoMo sau khi đặt hàng",
      image: "/images/wallet.png",
    },
  ],

  // Mã giảm giá chỉ để demo phía trình duyệt. Khi có backend, server phải kiểm tra lại mã.
  coupons: [
    {
      code: "RAUSACH10",
      type: "percent",
      value: 10,
      label: "giảm 10% tiền hàng",
    },
  ],

  // Thông tin hiển thị ở trang "Đặt hàng thành công"
  orderSuccess: {
    hotline: "0900 000 000",
    zalo: "", // ví dụ: "https://zalo.me/0900000000" (để trống thì ẩn)
    supportHours: "7:00 - 21:00 hằng ngày",
    bank: {
      bankName: "Ngân hàng (điền tên ngân hàng)",
      accountName: "TEN CHU TAI KHOAN",
      accountNumber: "0000000000",
    },
    momo: {
      name: "TEN CHU VI MOMO",
      phone: "0900000000",
    },
  },

  // Dữ liệu mẫu gọi API địa chỉ: file province.js
};
