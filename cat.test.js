// node cat.test.js
const assert = require("node:assert");
const { step } = require("./cat.js");
assert.deepStrictEqual(step({ x: 0, y: 0 }, { x: 30, y: 40 }, 5), { x: 3, y: 4 });
assert.deepStrictEqual(step({ x: 0, y: 0 }, { x: 3, y: 4 }, 10), { x: 3, y: 4 });
assert.deepStrictEqual(step({ x: 1, y: 1 }, { x: 1, y: 1 }, 10), { x: 1, y: 1 });
console.log("OK");
