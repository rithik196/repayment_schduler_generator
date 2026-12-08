import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatAmountInput, formatMoney, parseAmountInput } from './amountFormat.js';

test('formats editable amounts without losing decimal input', () => {
  assert.equal(formatAmountInput('1000000'), '1,000,000');
  assert.equal(formatAmountInput('1234567.00'), '1,234,567.00');
  assert.equal(formatAmountInput('1000.'), '1,000.');
  assert.equal(formatAmountInput(''), '');
  assert.equal(formatAmountInput('-1000.5'), '-1,000.5');
});

test('removes grouping for API values and rejects invalid input', () => {
  assert.equal(parseAmountInput('1,000,000.25'), '1000000.25');
  assert.equal(parseAmountInput('.5'), '.5');
  assert.equal(parseAmountInput('1.2.3'), null);
  assert.equal(parseAmountInput('12abc'), null);
});

test('formats table amounts using US grouping and two decimal places', () => {
  assert.equal(formatMoney(1234567.8), '1,234,567.80');
  assert.equal(formatMoney(0), '0.00');
});
