const express = require("express");
const path = require('path');
const fs = require('fs');
const Bag = require("../models/Bag");
const Order = require("../models/Order");
const User = require("../models/User"); 
const router = express.Router();
const mongoose = require("mongoose");
const generateInvoice = require('../utils/generateInvoice');
const { sendPushNotification } = require("../utils/sendPush");

function genrateRandomTracking() {
  const carriers = ["Delhivery", "Bluedart", "Ecom Express", "XpressBees"];
  const statusOptions = [
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "In Transit",
  ];
  const locations = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Pune"];
  const randomcarrier = carriers[Math.floor(Math.random() * carriers.length)];
  const randomstatusOptions =
    statusOptions[Math.floor(Math.random() * statusOptions.length)];
  const randomlocations =
    locations[Math.floor(Math.random() * locations.length)];

  return {
    number: "TRK" + Math.floor(Math.random() * 10000000),
    carrier: randomcarrier,
    estimatedDelivery: new Date(
      Date.now() + 5 * 24 * 60 * 60 * 1000
    ).toISOString(),
    currentLocation: randomlocations,
    status: randomstatusOptions,
    timeline: [
      {
        status: "Order placed",
        location: "Warehouse",
        timestamp: new Date().toISOString(),
      },
      {
        status: randomstatusOptions,
        location: randomlocations,
        timestamp: new Date().toISOString(),
      },
    ],
  };
}
router.post("/create/:userId", async (req, res) => {
  try {
    const userid = req.params.userId;
    const bag = await Bag.find({ userId: userid }).populate("productId");
    if (bag.length === 0) {
      return res.status(400).json({ message: "No item in the bag" });
    }
    const orderitem = bag.map((item) => ({
      productId: item.productId._id,
      size: item.size,
      price: item.productId.price,   
      quantity: item.quantity,
    }));
    const total = orderitem.reduce(
      (sum, item) => sum + item.price + item.quantity,
      0
    );
    const tracking = generateRandomTracking();
    const newOrder = new Order({
      userId: userid,
      date: new Date().toISOString(),
      status: "Processing",
      items: orderitem,
      total: total,
      shippingAddress: req.body.shippingAddress,
      paymentMethod:req.body.paymentMethod,
      tracking: genrateRandomTracking(),
    });
    await newOrder.save();
    await Bag.deleteMany({ userId: userid });

    const user = await User.findById(userId);
    if (user?.expoPushToken) {
      await sendPushNotification(
        user.expoPushToken,
        "🎉 Order Placed!",
        `Your order has been placed successfully. Tracking: ${tracking.number}`
      );
    }

    res.status(200).json({ message: "Order placed successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
});
router.get("/user/:userid", async (req, res) => {
  try {
    const order = await Order.find({ userId: req.params.userid }).populate("items.productId");
    res.status(200).json(order);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

// Generate invoice and download
router.get('/:id/invoice', async (req, res) => {
  console.log('Invoice route called with ID:', req.params.id);

  try {
    const order = await Order.findById(req.params.id).populate("items.productId");
    if (!order) {
      console.log("❌ Order not found");
      return res.status(404).json({ message: 'Order not found' });
    }

    if (!Array.isArray(order.items) || !order.items.length) {
      console.log("❌ Order has no items");
      return res.status(400).json({ message: "Order has no items" });
    }

    const invoicesDir = path.join(__dirname, '..', 'invoices');
    if (!fs.existsSync(invoicesDir)) {
      fs.mkdirSync(invoicesDir);
    }

    const filePath = path.join(invoicesDir, `invoice-${order._id}.pdf`);
    console.log("📄 Generating invoice at:", filePath);

    await generateInvoice(order, filePath); // ✅ Only call once

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=invoice-${order._id}.pdf`,
    });

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    fileStream.on('close', () => {
      console.log("🧹 Cleaning up PDF");
      fs.unlink(filePath, () => {});
    });

  } catch (error) {
    console.error('❌ Invoice generation failed:', error.message);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

router.get("/test", (req, res) => {
  res.send("✅ Order route is working");
});
module.exports = router;