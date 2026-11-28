const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

test('invoice uses the configured HSN GST rate and matches ledger totals', function () {
  const order = {
    items: [{ id: 1, name: 'Rice', sku: 'RICE-1', hsn: '1006', price: 100, qty: 1 }],
    coupon: ''
  };

  const figures = invoice.computeInvoiceFigures(order);
  const ledger = pricing.computeTotals(order.items, '');

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    lineGstPercent: figures.rows[0].gstPercent,
    lineTax: figures.rows[0].lineTax
  }, {
    subtotal: 100,
    discount: 0,
    tax: 5,
    cgst: 2.5,
    sgst: 2.5,
    total: 105,
    lineGstPercent: 5,
    lineTax: 5
  });
  assert.deepEqual({ subtotal: ledger.subtotal, tax: ledger.tax, cgst: ledger.cgst, sgst: ledger.sgst, total: ledger.total }, {
    subtotal: 100, tax: 5, cgst: 2.5, sgst: 2.5, total: 105
  });
});

test('invoice applies percent coupons and GST using the same calculation as the ledger', function () {
  const order = {
    items: [{ id: 1, name: 'Rice', sku: 'RICE-1', hsn: '1006', price: 100, qty: 1 }],
    coupon: 'WELCOME'
  };

  const figures = invoice.computeInvoiceFigures(order);
  const ledger = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({ subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, total: figures.total }, {
    subtotal: 100, discount: 5, tax: 4.75, total: 99.75
  });
  assert.deepEqual({ subtotal: ledger.subtotal, discount: ledger.discount, tax: ledger.tax, total: ledger.total }, {
    subtotal: 100, discount: 5, tax: 4.75, total: 99.75
  });

  const html = invoice.render({ ...order, id: 1001, total: ledger.total });
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});

test('invoice total and GST breakdown match the amount recorded for a discounted HSN order', function () {
  const order = {
    items: [{ id: 1, name: 'Rice', sku: 'RICE-1', hsn: '1006', price: 100, qty: 1 }],
    coupon: 'WELCOME'
  };

  const figures = invoice.computeInvoiceFigures(order);
  const ledger = pricing.computeTotals(order.items, order.coupon);

  assert.equal(figures.subtotal, ledger.subtotal);
  assert.equal(figures.discount, ledger.discount);
  assert.equal(figures.tax, ledger.tax);
  assert.equal(figures.cgst, ledger.cgst);
  assert.equal(figures.sgst, ledger.sgst);
  assert.equal(figures.total, ledger.total);
  assert.equal(figures.rows[0].gstPercent, ledger.lines[0].gstPercent);
  assert.equal(figures.rows[0].lineTax, ledger.lines[0].tax);
});
