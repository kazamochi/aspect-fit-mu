// node test-mu.js で実行
const assert = require("assert");
const { fit, reducedRatio, fmt } = require("./aspect-fit-mu.js");

function near(a, b, eps) { return Math.abs(a - b) < (eps || 1e-9); }

// 同じ縦横比なら contain でも cover でもぴったり、余白も切り取りも0
let r = fit(1920, 1080, 1280, 720, "contain");
assert.ok(near(r.scale, 2 / 3) && near(r.width, 1280) && near(r.height, 720));
assert.ok(near(r.emptyRatio, 0) && near(r.croppedRatio, 0));
r = fit(1920, 1080, 1280, 720, "cover");
assert.ok(near(r.width, 1280) && near(r.height, 720) && near(r.croppedRatio, 0));

// 16:9 の素材を 1:1 の枠へ contain: 幅いっぱい、高さは 9/16、上下に余白
r = fit(1600, 900, 1000, 1000, "contain");
assert.ok(near(r.width, 1000) && near(r.height, 562.5));
assert.ok(near(r.offsetX, 0) && near(r.offsetY, 218.75));
assert.ok(near(r.emptyRatio, 0.4375)); // 枠の43.75%が余白
assert.ok(near(r.croppedRatio, 0));

// 同じ条件で cover: 高さいっぱい、幅ははみ出し、左右が切れる
r = fit(1600, 900, 1000, 1000, "cover");
assert.ok(near(r.height, 1000) && near(r.width, 1600 * (1000 / 900)));
assert.ok(r.offsetX < 0 && near(r.offsetY, 0));
assert.ok(near(r.emptyRatio, 0));
assert.ok(near(r.croppedRatio, 0.4375)); // 素材の43.75%が見えない

// 縦長素材（9:16）を横長枠（16:9）へ contain: 高さが先に当たる
r = fit(1080, 1920, 1280, 720, "contain");
assert.ok(near(r.height, 720) && near(r.width, 405));
assert.ok(near(r.offsetX, (1280 - 405) / 2));

// 拡大もできる（小さい素材を大きい枠へ）
r = fit(100, 100, 400, 200, "contain");
assert.ok(near(r.scale, 2) && near(r.width, 200) && near(r.height, 200));

// 不正な入力は null
assert.strictEqual(fit(0, 100, 100, 100, "contain"), null);
assert.strictEqual(fit(100, -1, 100, 100, "contain"), null);
assert.strictEqual(fit(100, 100, NaN, 100, "contain"), null);
assert.strictEqual(fit(100, 100, 100, 100, "fill"), null);

// 約分した比
assert.strictEqual(reducedRatio(1920, 1080), "16:9");
assert.strictEqual(reducedRatio(1200, 630), "40:21");
assert.strictEqual(reducedRatio(1000, 1000), "1:1");
assert.strictEqual(reducedRatio(100.5, 100), null);
assert.strictEqual(reducedRatio(0, 100), null);

// 表示用フォーマット
assert.strictEqual(fmt(1280), "1280");
assert.strictEqual(fmt(562.5), "562.5");
assert.strictEqual(fmt(218.75), "218.8");

console.log("all tests passed");
