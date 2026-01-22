const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const moment = require('moment');

const generateInvoice = (order, filePath) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(22).text('Invoice', { align: 'center' });
    doc.moveDown();

    // Order Info
    doc.fontSize(14).text(`Order ID: ${order._id}`);
    doc.text(`Order Date: ${moment(order.createdAt).format('DD-MM-YYYY')}`);
    doc.moveDown();

    // Items Table
    doc.fontSize(16).text('Items:', { underline: true });
    doc.moveDown(0.5);

    order.items.forEach((item, idx) => {
      const product = item.productId; // Populated product data
      doc.fontSize(12).text(`${idx + 1}. ${product.name}`);
      doc.text(`   Quantity: ${item.quantity}`);
      doc.text(`   Size: ${item.size}`);
      doc.text(`   Price (Each): ₹${item.price}`);
      doc.text(`   Amount: ₹${item.price * item.quantity}`);
      doc.moveDown();
    });

    // Total Amount
    doc.moveDown();
    doc.fontSize(16).text(`Total Amount: ₹${order.total}`, { align: 'right' });

    // Footer
    doc.moveDown(2);
    doc.fontSize(12).text('Thank you for your purchase!', { align: 'center' });

    // Finalize
    doc.end();
    stream.on('finish', () => resolve(filePath));
    stream.on('error', (err) => reject(err));
  });
};

module.exports = generateInvoice;
