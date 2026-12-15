import test from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {existsSync,readFileSync} from "node:fs";
import {answer} from "./answers.mjs";
import worker from "./worker.mjs";

const keys = {LINE_CHANNEL_SECRET:"test", LINE_CHANNEL_ACCESS_TOKEN:"fake"};
function send(events, signature, env=keys) {
  const body = JSON.stringify({events});
  const mac = createHmac("sha256",keys.LINE_CHANNEL_SECRET).update(body).digest("base64");
  return worker.fetch(new Request("https://example.org/line/webhook", {
    method:"POST", body, headers:{"x-line-signature": signature ?? mac}
  }),env);
}
test("all choices lead to valid pages",()=>{
  const {items} = answer().quickReply;
  assert.ok(items.length <= 13);
  for (const {action} of items) {
    const text = answer(action.text).text;
    assert.doesNotMatch(text,/undefined|何をしたい/);
    const url = new URL(text.split("\n").at(-1));
    const page = new URL("../.."+url.pathname+"index.html",import.meta.url);
    assert.ok(existsSync(page),url.pathname);
    if(url.hash) assert.ok(readFileSync(page,"utf8").includes('id="'+url.hash.slice(1)+'"'),url.hash);
  }
});
test("prioritize intent over product",()=>{
  for(const [input,match] of [["香水の送料","¥500"],["注文が届かない","注文番号"],["ヨガ予約","ヒロ"],["香りの研究","コラム"],["マッサージの予約","交通費"],["香水","¥3,980"],["ＳＡＥ","DJ"],["こんにちは","何をしたい"]])
    assert.ok(answer(input).text.includes(match),input);
});
test("verify even empty webhook checks",async()=>{
  assert.equal((await send([])).status,200);
  assert.equal((await send([], "A".repeat(43)+"=")).status,401);
  assert.equal((await send([], "", {})).status,503);
});
test("only reply to active direct chats",async t=>{
  const event={source:{type:"user"},type:"follow",replyToken:"abc"};
  const calls=[];
  t.mock.method(globalThis,"fetch",async (url,opts)=>{
    assert.equal(url,"https://api.line.me/v2/bot/message/reply");
    assert.equal(opts.headers.Authorization,"Bearer fake");
    calls.push(JSON.parse(opts.body));
    return new Response(null,{status:calls.length>2?400:200});
  });
  const response=await send([event,{...event,mode:"standby"},{...event,source:{type:"group"}},
    {...event,type:"message",replyToken:"def",message:{type:"text",text:"送料"}}]);
  assert.equal(response.status,200);
  assert.equal(calls.length,2);
  assert.match(calls[0].messages[0].text,/何をしたい/);
  assert.match(calls[1].messages[0].text,/¥500/);
  assert.equal((await send([event])).status,502);
});

test("one reply per menu, shipping, yoga or staff request",async t=>{
  const calls = [];
  t.mock.method(globalThis,"fetch",async (url,{body})=>{
    assert.equal(url,"https://api.line.me/v2/bot/message/reply");
    calls.push(JSON.parse(body));
    return new Response(null,{status:200});
  });
  for (const [text,match] of [
    ["メニュー",/何をしたい/],
    ["香水の送料",/国内送料は¥500/],
    ["ヨガ予約",/type=yoga#inquiry/],
    ["注文が届かない",/注文番号/],
  ]) {
    const replyToken = "token-" + calls.length;
    const event = {source:{type:"user"},type:"message",replyToken,message:{type:"text",text}};
    const before = calls.length;
    assert.equal((await send([event])).status,200);
    assert.equal(calls.length,before+1);
    const reply = calls.at(-1);
    assert.equal(reply.replyToken,replyToken);
    assert.equal(reply.messages.length,1);
    assert.match(reply.messages[0].text,match);
  }
});
