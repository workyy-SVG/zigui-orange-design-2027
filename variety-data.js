// Single source for project variety periods and descriptions. Historical observations keep their own sources.
globalThis.orangeVarietyCatalog=Object.freeze([
  {
    "season": "春",
    "name": "伦晚",
    "months": [
      3,
      4,
      5
    ],
    "time": "3—5月",
    "flavor": "晚熟甘醇，蜜香萦绕",
    "image": "spring-lunwan-v2",
    "key": "spring"
  },
  {
    "season": "夏",
    "name": "蜜奈",
    "months": [
      5,
      6,
      7
    ],
    "time": "5—7月",
    "flavor": "清暑生津，适合夏日鲜食",
    "image": "summer-minai-v2",
    "key": "summer"
  },
  {
    "season": "秋",
    "name": "九月红",
    "months": [
      9,
      10,
      11
    ],
    "time": "9—11月",
    "flavor": "汁多化渣，脆甜醇厚",
    "image": "autumn-jiuyuehong-v2",
    "key": "autumn"
  },
  {
    "season": "冬",
    "name": "纽荷尔",
    "months": [
      11,
      12,
      1
    ],
    "time": "11月—次年1月",
    "flavor": "橙香馥郁，滋味浓郁",
    "image": "winter-newhall-cut-v2",
    "key": "winter"
  }
].map(v=>Object.freeze({...v,months:Object.freeze(v.months)})));
