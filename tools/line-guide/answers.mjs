import site from "../../saw/data/site.json" with { type: "json" };
import catalog from "../../saw/data/products.json" with { type: "json" };

const base = "https://sawwaudio.github.io";
const link = path => base + path;
const handoff = link("/saw/contact/#inquiry");
const money = n => "¥" + n.toLocaleString("ja-JP");

function prices(category) {
  const ranges = new Map();
  for (const product of catalog.products.filter(p => p.category === category && p.published)) {
    if (!ranges.has(product.price)) ranges.set(product.price, []);
    ranges.get(product.price).push(product.sku);
  }
  return [...ranges].map(([price, skus]) => skus.join("・") + "　" + money(price)).join("\n");
}

const topics = [
  ["担当者に相談", /担当者|スタッフ|人に相談|直接相談|返金|返品|キャンセル|変更|破損|届かない|注文状況|追跡|不良|注文番号|個別相談/,
   "個別の確認はこちらのフォームからお願いします。ご注文については注文番号を添えてください。カード番号やパスワードは送らないでください。", "/saw/contact/#inquiry"],
  ["発送・送料", /送料|発送|配送|何日|いつ届|海外/,
   "国内送料は" + money(site.sales.shippingFee) + "です。" + site.sales.leadTime + " 海外配送は個別にお問い合わせください。", "/saw/legal/shipping/"],
  ["ヨガ", /ヨガ|yoga/, site.touch.yoga, "/saw/contact/?type=yoga#inquiry"],
  ["マッサージ", /マッサージ|施術|訪問|ボディケア|日程の相談/,
   site.touch.location + "で承ります。" + site.touch.travel + " ご希望の日時と場所をこのトークにお書きください。日程は担当者と調整して確定します。", "/sou/#massage"],
  ["空間演出", /香り付け|香りづけ|空間|店舗の香り|サロン|演出/,site.spaceIntro,"/saw/space/"],
  ["卸売・共同制作", /卸|法人|コラボ|共同制作|仕入|oem/,"取扱店、オリジナル商品の開発、共同制作について、ご希望の内容と数量・時期をお知らせください。","/saw/business/"],
  ["ヤードム", /ヤードム|やーどむ|yadom|鼻スースー/, "ヤードム（税込）\n"+prices("yadom")+"\n使用期間の目安は"+catalog.yadomUsagePeriod+"です。","/saw/products/yadom/"],
  ["香水", /香水|perfume|パフューム/, "香水（税込）\n"+prices("perfume"),"/saw/products/perfume/"],
  ["音楽・DJ", /音楽|dj|sae|ssa|daww|出演|出店/, "制作アプリ、DJ Mix、出演・出店情報をご覧いただけます。","/saww/"],
  ["伊寿・畑", /伊寿|野菜|カレー|畑/,site.food.box,"/saw/food/"],
  ["観光・ツアー", /ツアー|富士山|観光/,site.visual.izuTitle+"は"+site.visual.izuStatus+"です。富士山のツアーはこちらからご覧いただけます。","/sawww/#tour"],
  ["植物研究", /研究|コラム|論文|原料/,"植物名や研究テーマから、写真と出典付きのコラムを探せます。","/saw/research/#plants"],
  ["商品を探す", /カート|購入|商品|買い|注文|価格|値段|おすすめ|香り/, "ヤードムと香水の香りを比較できます。複数の商品もカートにまとめられます。","/saw/products/"],
];

export function answer(input = "") {
  const text = input.normalize("NFKC").trim().toLowerCase();
  const exact = topics.find(([label]) => label.toLowerCase() === text);
  const topic = exact || topics.find(([, pattern]) => pattern.test(text));
  const body = topic ? topic[2] + "\n" + link(topic[3]) :
    "sawの自動案内です。今日は何をしたいですか？\n下のボタンから選ぶか、「香水の値段」「送料」「マッサージの予約」などと送ってください。\n個別のご相談はこちらです。\n" + handoff;
  return {type:"text", text:body, quickReply:{items:topics.map(([label]) =>
    ({type:"action", action:{type:"message",label,text:label}}))}};
}
