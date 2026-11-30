import { test } from "node:test";
import assert from "node:assert/strict";
import { addItem, bulkDiscount, createCart, formatMoney, itemCount, removeItem, subtotal, totals } from "../src/cart.js";

const tee = { id: "tee", name: "Tee", price: 28 };
const mug = { id: "mug", name: "Mug", price: 16 };

test("adding the same product twice increases its quantity", () => {
  const cart = addItem(addItem(createCart(), tee), tee);
  assert.equal(cart.items.length, 1);
  assert.equal(itemCount(cart), 2);
});

test("subtotal sums price times quantity", () => {
  const cart = addItem(addItem(createCart(), tee, 2), mug);
  assert.equal(subtotal(cart), 72);
});

test("totals add 8% tax rounded to cents", () => {
  const cart = addItem(createCart(), mug);
  assert.deepEqual(totals(cart), { subtotal: 16, discount: 0, tax: 1.28, total: 17.28 });
});

test("removing a product drops it from the cart", () => {
  const cart = removeItem(addItem(addItem(createCart(), tee), mug), "tee");
  assert.deepEqual(cart.items.map((i) => i.id), ["mug"]);
});

test("quantity must be positive", () => {
  assert.throws(() => addItem(createCart(), tee, 0));
});

test("money is formatted with two decimals", () => {
  assert.equal(formatMoney(5), "$5.00");
});

test("carts with three or more items get the bulk discount", () => {
  const cart = addItem(createCart(), mug, 3);
  assert.equal(bulkDiscount(cart), 4.8);
});

test("bulk discount is rounded to cents before totaling", () => {
  const pricey = { id: "widget", name: "Widget", price: 33.35 };
  const cart = addItem(createCart(), pricey, 3);
  assert.deepEqual(totals(cart), { subtotal: 100.05, discount: 10.01, tax: 8, total: 98.04 });
});

test("small carts pay full price", () => {
  assert.equal(bulkDiscount(addItem(createCart(), mug)), 0);
});
