'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function compareCalculations(items, coupon) {
  const order = { items, coupon };
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(items, coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 invoice and checkout use explicit 5% and 12% GST rates without a coupon', function () {
  const items = [
    { id: 1, name: 'Rice', sku: 'GRN-001', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
    { id: 2, name: 'Ghee', sku: 'DAI-001', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
  ];
  const result = compareCalculations(items, '');

  assert.deepEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    cgst: result.invoice.cgst,
    sgst: result.invoice.sgst,
    total: result.invoice.total,
    rows: result.invoice.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax }))
  }, {
    subtotal: 400,
    discount: 0,
    tax: 34,
    cgst: 17,
    sgst: 17,
    total: 434,
    rows: [{ gstPercent: 5, line: 200, lineTax: 10 }, { gstPercent: 12, line: 200, lineTax: 24 }]
  });
  assert.equal(result.checkout.tax, 34);
  assert.equal(result.checkout.total, 434);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 invoice discount matches checkout subtotal discount', function () {
  const items = [
    { id: 1, name: 'Rice', sku: 'GRN-001', price: 100, qty: 5, hsn: '1006', gstRate: 5 },
    { id: 2, name: 'Ghee', sku: 'DAI-001', price: 200, qty: 2, hsn: '0405', gstRate: 12 }
  ];
  const result = compareCalculations(items, 'SAVE10');

  assert.deepEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    cgst: result.invoice.cgst,
    sgst: result.invoice.sgst,
    total: result.invoice.total
  }, { subtotal: 900, discount: 90, tax: 65.7, cgst: 32.85, sgst: 32.85, total: 875.7 });
  assert.deepEqual({ discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { discount: 90, tax: 65.7, total: 875.7 });
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 invoice applies the ₹150 cap before GST', function () {
  const items = [
    { id: 1, name: 'Rice', sku: 'GRN-001', price: 140, qty: 8, hsn: '1006', gstRate: 5 },
    { id: 2, name: 'Ghee', sku: 'DAI-001', price: 280, qty: 4, hsn: '0405', gstRate: 12 }
  ];
  const result = compareCalculations(items, 'SAVE10');

  assert.deepEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    cgst: result.invoice.cgst,
    sgst: result.invoice.sgst,
    total: result.invoice.total
  }, { subtotal: 2240, discount: 150, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65 });
  assert.deepEqual({ discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { discount: 150, tax: 177.65, total: 2267.65 });
});

test('CURRENT BEHAVIOUR: #1008 all-18% lines without a coupon match checkout totals', function () {
  const items = [
    { id: 8, name: 'Tea', sku: 'BEV-001', price: 100, qty: 10, hsn: '0902', gstRate: 18 },
    { id: 9, name: 'Coffee', sku: 'BEV-002', price: 50, qty: 20, hsn: '0901', gstRate: 18 }
  ];
  const result = compareCalculations(items, '');

  assert.deepEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    cgst: result.invoice.cgst,
    sgst: result.invoice.sgst,
    total: result.invoice.total,
    rows: result.invoice.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax }))
  }, {
    subtotal: 2000,
    discount: 0,
    tax: 360,
    cgst: 180,
    sgst: 180,
    total: 2360,
    rows: [{ gstPercent: 18, line: 1000, lineTax: 180 }, { gstPercent: 18, line: 1000, lineTax: 180 }]
  });
  assert.equal(result.checkout.tax, 360);
  assert.equal(result.checkout.total, 2360);
});

test('FIXED BEHAVIOUR: #1004 invoice matches checkout HSN GST and capped pre-tax coupon totals', function () {
  const items = [
    { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508' }
  ];
  const result = compareCalculations(items, 'SAVE10');

  assert.deepEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    cgst: result.invoice.cgst,
    sgst: result.invoice.sgst,
    total: result.invoice.total,
    rows: result.invoice.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax }))
  }, {
    subtotal: result.checkout.subtotal,
    discount: result.checkout.discount,
    tax: result.checkout.tax,
    cgst: result.checkout.cgst,
    sgst: result.checkout.sgst,
    total: result.checkout.total,
    rows: result.checkout.lines.map(({ gstPercent, gross, tax }) => ({ gstPercent, line: gross, lineTax: tax }))
  });
});
