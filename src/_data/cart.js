module.exports = {
  freeShipFrom: 200000, // đơn từ mức này được miễn phí vận chuyển
  shippingFee: 20000, // phí vận chuyển khi chưa đủ mức (số tạm, bạn sửa lại)

  paymentMethods: [
    {
      name: "COD",
      note: "Thanh toán khi nhận hàng",
      image: "/images/banknote.png",
    },
    {
      name: "Chuyển khoản",
      note: "Internet Banking",
      image: "/images/credit-card.png",
    },
    {
      name: "Momo",
      note: "Ví điện tử",
      image: "/images/wallet.png",
    },
  ],
};
