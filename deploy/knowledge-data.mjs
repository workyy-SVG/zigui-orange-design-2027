import '../variety-data.js';
const catalog=globalThis.orangeVarietyCatalog;
const periodText=i=>{const v=catalog[i];return v.name+'参考上市期为'+v.time+'。'+v.flavor+'。实际到货以当季供应为准。'};
export const records = [
  {
    "id": "K1",
    "title": "几月买什么橙？",
    "text": catalog.map(v=>v.name+' '+v.time).join(' · ')+'。2月和8月未被本项目四款代表品种的参考月份覆盖。',
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K2",
    "title": "伦晚什么时候上市？",
    "text": periodText(0),
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K3",
    "title": "蜜奈什么时候上市？",
    "text": periodText(1),
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K4",
    "title": "九月红什么时候上市？",
    "text": periodText(2),
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K5",
    "title": "纽荷尔什么时候上市？",
    "text": periodText(3),
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K6",
    "title": "九月红口碑如何？",
    "text": "平台反馈提到皮薄多汁，也有买家觉得果实偏小。平台摘要未披露逐条评价和样本量，无法据此推断所有消费者的评价。",
    "sourceTitle": "京东消费决策中心 · 平台口碑摘要",
    "url": "https://dir.jd.com/guide/jd-geo-guide-zi-gui-qi-cheng-v1"
  },
  {
    "id": "K7",
    "title": "伦晚是什么口味？",
    "text": "项目把伦晚描述为晚熟甘醇、带蜜香。风味描述供比较，实际甜酸感受会随成熟度和批次变化。",
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K8",
    "title": "纽荷尔口味怎么样？",
    "text": "项目将纽荷尔描述为橙香浓、滋味浓郁。同一品种的口感也会随成熟度和批次变化。",
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K9",
    "title": "喜欢多汁的橙该看哪款？",
    "text": "可先看九月红，项目资料将它描述为汁多、脆甜。九月红参考上市期为9—11月。",
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K10",
    "title": "四个品种有什么区别？",
    "text": catalog.map(v=>v.name+'（'+v.time+'）'+v.flavor).join('；'),
    "sourceTitle": "项目四季橙期 · 参考上市期及品种说明",
    "url": "./#data"
  },
  {
    "id": "K11",
    "title": "《橘颂》和秭归有什么关系？",
    "text": "秭归是项目讲述屈原故里文化的起点，《橘颂》是其中的文化线索。屈原借橘树表达扎根故土的品格，项目用这一意象串联四季鲜橙和包装。",
    "sourceTitle": "汨罗市政府网站 · 《橘颂》相关资料",
    "url": "https://www.miluo.gov.cn/28041/28046/31065/content_2295868.html"
  },
  {
    "id": "K12",
    "title": "《橘颂》里的橘树寓意什么？",
    "text": "橘树寄托了扎根故土、坚守品格的志向。可以从橘树与生长之地的关系，理解作品如何以物写志。",
    "sourceTitle": "汨罗市政府网站 · 《橘颂》相关资料",
    "url": "https://www.miluo.gov.cn/28041/28046/31065/content_2295868.html"
  }
];
