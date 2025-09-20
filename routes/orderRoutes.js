const express = require("express");
const { authenticate, authorizedAdmin,} = require("../middlewares/authMiddleware.js");
const  {createOrder,
  getAllOrders,
  getUserOrders,
  countTotalOrders,
  calculateTotalSales,
  calculateTotalSalesByDate,
  findOrderById,
  markOrderAsPaid,
  markOrderAsDelivered
}  = require("../controllers/orderController.js");
const { find } = require("../models/productModels.js");

const router= express.Router();

router
  .route("/")
  .post(authenticate, createOrder)
  .get(authenticate, authorizedAdmin ,getAllOrders);

router
  .route("/mine")
  .get(authenticate, getUserOrders);

router
  .route("/total-orders")
  .get(countTotalOrders);

router
  .route("/total-sales")
  .get(calculateTotalSales);


router
  .route("/total-sales-by-date")
  .get(calculateTotalSalesByDate);

router
  .route("/:id")
    .get(authenticate, authorizedAdmin ,findOrderById);


router
  .route("/:id/pay")
    .put(authenticate, markOrderAsPaid);

router
  .route("/:id/deliver")
    .put(authenticate, authorizedAdmin, markOrderAsDelivered);

module.exports = router;