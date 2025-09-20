const Order = require('../models/orderModels');  // ✅ fixed
const Product = require('../models/productModels');

// utility function to create order
function calcPrices(orderItems) {
  const itemsPrice = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const taxRate = 0.1;
  const taxPrice = (itemsPrice * taxRate).toFixed(2);

  const totalPrice = (itemsPrice + shippingPrice + parseFloat(taxPrice)).toFixed(2); // ✅ fixed calculation
  return {
    itemsPrice: itemsPrice.toFixed(2),
    shippingPrice: shippingPrice.toFixed(2),
    taxPrice,
    totalPrice
  };
}

const createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: "No order items found" });
    }

    const itemsFromDB = await Product.find({
      _id: { $in: orderItems.map((x) => x.product || x._id) }

    });

    const dbOrderItems = orderItems.map((itemFromClient) => {
      const matchingItemFromDB = itemsFromDB.find(
        (itemFromDB) => itemFromDB._id.toString() === itemFromClient._id.toString()
      );
      if (!matchingItemFromDB) {
        throw new Error("Product not found");
      }

      return {
        ...itemFromClient,
        product: itemFromClient._id,
        price: matchingItemFromDB.price,
        _id: undefined
      };
    });

    const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calcPrices(dbOrderItems);

    const newOrder = new Order({
      orderItems: dbOrderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice
    });

    const createdOrder = await newOrder.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: "Failed to create order", error: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate("user", "id username");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve user orders", error: error.message });
  }
};

const countTotalOrders = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    res.json({ totalOrders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to count total orders", error: error.message });
  }
};

const calculateTotalSales = async (req, res) => {
  try {
    const orders = await Order.find({});
    const totalSales = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    res.json({ totalSales });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to calculate total sales", error: error.message });
  }
};

const calculateTotalSalesByDate = async (req, res) => {
  try {
    const salesByDate = await Order.aggregate([
      { $match: { paidAt: { $exists: true } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt" } },
          totalSales: { $sum: "$totalPrice" }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(salesByDate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to calculate total sales by date", error: error.message });
  }
};

const findOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "email username");
    if (order) {
      return res.json(order);
    } else {
      return res.status(404).json({ message: "Order not found" });
    }
  } catch (error) {
    console.error("Error in findOrderById:", error);
    res.status(500).json({
      message: "Failed to find order by id",
      error: error.message
    });
  }
};

const markOrderAsPaid = async (req, res) => {
  try{
  const order = await Order.findById(req.params.id);
  if (order) {
    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {

      id: req.body.id,
      status: req.body.status,
      update_time: req.body.update_time,
      email_address: req.body.email_address
    };

    const updatedOrder = await order.save();
    res.json({ message: "Order marked as paid", order: updatedOrder });
  } else {
    return res.status(404).json({ message: "Order not found" });
  }
  }catch(error){
    res.status(500).json({ message: "Failed to mark order as paid", error: error.message });
  }
};

const markOrderAsDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      const updatedOrder = await order.save();
      res.json({ message: "Order marked as delivered", order: updatedOrder });
    } else {
      return res.status(404).json({ message: "Order not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to mark order as delivered", error: error.message });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getUserOrders,
  countTotalOrders,
  calculateTotalSales,
  calculateTotalSalesByDate,
  findOrderById,
  markOrderAsPaid,
  markOrderAsDelivered
};
