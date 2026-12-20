// aspect-fit-mu: 画像・動画を枠に収める寸法計算（contain / cover）
// ブラウザ / Node 両対応。依存なし。
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AspectFitMu = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function isPositiveNumber(n) {
    return typeof n === "number" && isFinite(n) && n > 0;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { const t = a % b; a = b; b = t; }
    return a || 1;
  }

  // 整数の幅・高さなら約分した比（例: 1920x1080 -> "16:9"）。そうでなければ null。
  function reducedRatio(w, h) {
    if (!isPositiveNumber(w) || !isPositiveNumber(h)) return null;
    if (!Number.isInteger(w) || !Number.isInteger(h)) return null;
    const g = gcd(w, h);
    return (w / g) + ":" + (h / g);
  }

  // srcW x srcH の素材を frameW x frameH の枠に、縦横比を保って配置する。
  // mode: "contain"（全体が見える。余白が出る）/ "cover"（枠を埋める。はみ出しが切り取られる）
  // 戻り値: { scale, width, height, offsetX, offsetY, emptyRatio, croppedRatio }
  //   width/height … 配置後の表示サイズ（小数。整数化は呼び出し側で）
  //   offsetX/Y    … 枠の左上から見た素材の左上位置（cover では負になる）
  //   emptyRatio   … 枠のうち素材が占めていない面積の割合 0..1（contain のみ意味を持つ）
  //   croppedRatio … 素材のうち枠の外に出て見えない面積の割合 0..1（cover のみ意味を持つ）
  // 不正な入力（0以下・非数）では null。
  function fit(srcW, srcH, frameW, frameH, mode) {
    if (![srcW, srcH, frameW, frameH].every(isPositiveNumber)) return null;
    if (mode !== "contain" && mode !== "cover") return null;
    const scaleX = frameW / srcW;
    const scaleY = frameH / srcH;
    const scale = mode === "contain" ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY);
    const width = srcW * scale;
    const height = srcH * scale;
    const frameArea = frameW * frameH;
    const shownW = Math.min(width, frameW);
    const shownH = Math.min(height, frameH);
    const shownArea = shownW * shownH;
    return {
      scale: scale,
      width: width,
      height: height,
      offsetX: (frameW - width) / 2,
      offsetY: (frameH - height) / 2,
      emptyRatio: 1 - shownArea / frameArea,
      croppedRatio: 1 - shownArea / (width * height),
    };
  }

  // 表示用に小数1桁へ丸める（整数なら整数のまま文字列化）
  function fmt(n) {
    if (!isFinite(n)) return "-";
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  }

  return { fit: fit, reducedRatio: reducedRatio, fmt: fmt, gcd: gcd };
});
