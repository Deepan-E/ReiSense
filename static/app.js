"use strict";
const $ = (id) => document.getElementById(id);
const translations = {
  local: ["Local · rule-based", "ローカル・ルールベース"],
  eyebrow: ["REISENSE", "REISENSE"],
  headline: ["Business Japanese checker", "相手にふさわしい敬語を。"],
  intro: [
    "Review Japanese business messages for recipient-aware politeness, honorifics and professional phrasing.",
    "相手に応じた丁寧さ、敬語、ビジネス表現を確認します。",
  ],
  rules: ["rules", "ルール"],
  five: ["5 recipient contexts", "5種類の相手"],
  private: ["No text stored", "文章の保存なし"],
  compose: ["Compose & review", "入力・確認"],
  recipient: ["Recipient", "相手"],
  mode: ["Review mode", "確認モード"],
  email: ["Full email", "メール全文"],
  snippet: ["Sentence / excerpt", "文・抜粋"],
  sample: ["Load a sample", "例文を読み込む"],
  choose: ["Choose a sample…", "例文を選択…"],
  message: ["Japanese message", "日本語の文章"],
  analyze: ["Analyze message", "文章を確認"],
  clear: ["Clear", "クリア"],
  results: ["Review findings", "確認結果"],
  empty: ["Your analysis will appear here.", "ここに確認結果が表示されます。"],
  score: ["HEURISTIC SCORE", "参考スコア"],
  matches: ["matched issues", "検出箇所"],
  reviews: ["review notes", "要確認"],
  scorehint: [
    "A rule-based indicator, not a certified language assessment.",
    "ルールに基づく参考値であり、言語能力の認定ではありません。",
  ],
  highlight: ["Highlighted original", "原文のハイライト"],
  findings: ["Findings & suggestions", "指摘・提案"],
  preview: ["Suggested revision", "修正案"],
  copy: ["Copy", "コピー"],
  reviewhint: [
    "Only direct corrections are applied. Context-dependent suggestions and missing greetings must be reviewed manually.",
    "直接修正のみ反映しています。文脈依存の提案や挨拶は手動で確認してください。",
  ],
  evaluation: ["Detection evaluation", "検出評価"],
  evalhint: [
    "Run the bundled synthetic benchmark. It measures message-level flagging, not fluency or correction accuracy.",
    "同梱の人工テストで文章単位の検出を評価します。自然さや修正精度の評価ではありません。",
  ],
  run: ["Run benchmark", "評価を実行"],
  cases: ["View test cases", "テストケースを見る"],
  case: ["Case", "ケース"],
  expected: ["Expected flag", "期待値"],
  actual: ["Actual flag", "検出結果"],
  outcome: ["Outcome", "判定"],
  limit: [
    "Learning aid only. Japanese honorifics depend on speaker, subject, relationship and context. Review suggestions before sending.",
    "学習支援ツールです。敬語は話者、主語、関係、文脈に依存します。送信前に確認してください。",
  ],
  reference: [
    "Agency for Cultural Affairs · Keigo reference",
    "文化庁・敬語の資料",
  ],
  casual: ["Casual phrasing", "くだけた表現"],
  teineigo: ["Polite form", "丁寧語"],
  sonkeigo: ["Honorific language", "尊敬語"],
  kenjougo: ["Humble language", "謙譲語"],
  double_keigo: ["Double honorific", "二重敬語"],
  greeting: ["Greeting / address", "挨拶・宛名"],
  closing: ["Closing", "結び"],
  mixed_register: ["Mixed register", "文体の混在"],
  manual: ["Review manually", "要確認"],
  direct: ["Direct suggestion", "修正案"],
  none: [
    "No supported issues found. This does not guarantee correctness.",
    "対応ルールで指摘はありません。正しさを保証するものではありません。",
  ],
  busy: ["Analyzing…", "確認中…"],
  done: ["Analysis complete.", "確認完了。"],
  failed: [
    "Request failed. Check that the local server is running.",
    "通信に失敗しました。ローカルサーバーを確認してください。",
  ],
  copied: ["Copied.", "コピーしました。"],
  copyfail: [
    "Copy unavailable. Select the revision manually.",
    "コピーできません。修正案を手動で選択してください。",
  ],
  accuracy: ["Accuracy", "正解率"],
  precision: ["Precision", "適合率"],
  recall: ["Recall", "再現率"],
  tp: ["Issues found", "正しく検出"],
  tn: ["Clean cleared", "正しく非検出"],
  fp: ["False flags", "誤検出"],
  fn: ["Missed issues", "見逃し"],
  total: ["Cases", "件数"],
  yes: ["Yes", "はい"],
  no: ["No", "いいえ"],
  missing: ["Enter a Japanese message first.", "文章を入力してください。"],
  evaldone: ["Benchmark complete.", "評価完了。"],
};
let lang = 0,
  config = null,
  result = null,
  evaluation = null,
  revision = 0;
const tr = (k) => translations[k]?.[lang] || k;
function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function option(value, label) {
  const n = el("option", label);
  n.value = value;
  return n;
}
function updateProfile() {
  const p = config?.profiles[$("recipient").value];
  $("profile").textContent = p
    ? p[lang ? "description_ja" : "description_en"]
    : "";
}
function populate() {
  if (!config) return;
  const r = $("recipient").value || "manager",
    s = $("sample").value;
  $("recipient").replaceChildren(
    ...Object.entries(config.profiles).map(([key, p]) =>
      option(key, p[lang ? "ja" : "en"]),
    ),
  );
  $("recipient").value = r;
  $("sample").replaceChildren(
    option("", tr("choose")),
    ...config.samples.map((p, i) =>
      option(String(i), p[lang ? "title_ja" : "title_en"]),
    ),
  );
  $("sample").value = s;
  updateProfile();
}
function translate() {
  extras();
  document.documentElement.lang = lang ? "ja" : "en";
  document
    .querySelectorAll("[data-t]")
    .forEach((n) => (n.textContent = tr(n.dataset.t)));
  $("language").textContent = lang ? "English" : "日本語";
  populate();
  if (result) renderResult(result);
  if (evaluation) renderEvaluation(evaluation);
  $("status").textContent = "";
  $("evalstatus").textContent = "";
}
function invalidate() {
  $("status").className = "hint";
  clearTimeout(timer);
  ignored.clear();
  if ($("live").checked && $("message").value.trim())
    timer = setTimeout(() => $("analyze").click(), 450);
  revision++;
  result = null;
  $("empty").hidden = false;
  $("output").hidden = true;
  $("status").textContent = "";
  $("count").textContent = `${Array.from($("message").value).length} / 10000`;
}
function renderResult(r) {
  detailsFor(r);
  $("empty").hidden = true;
  $("output").hidden = false;
  $("score").textContent = r.score;
  $("score-bar").value = r.score;
  $("issue-count").textContent = r.issues.length;
  $("review-count").textContent = r.review_count;
  const preview = Array.from(r.text);
  for (const f of [...r.issues].reverse())
    if (!f.review && !ignored.has(f.id + "-" + f.start))
      preview.splice(f.start, f.end - f.start, f.replacement);
  $("corrected").textContent = preview.join("");
  $("status").className = "hint ok";
  const text = Array.from(r.text);
  let pos = 0;
  const h = $("highlight");
  h.replaceChildren();
  for (const f of r.issues) {
    h.append(document.createTextNode(text.slice(pos, f.start).join("")));
    const m = el("mark", f.original, f.review ? "review" : "");
    m.title = f[lang ? "explanation_ja" : "explanation_en"];
    h.append(m);
    pos = f.end;
  }
  h.append(document.createTextNode(text.slice(pos).join("")));
  const list = $("findings");
  list.replaceChildren();
  const findings = [...r.issues, ...r.advisories];
  if (!findings.length) list.append(el("p", tr("none"), "hint"));
  for (const f of findings) {
    const item = el("article", undefined, "finding");
    item.dataset.level = f.review
      ? "review"
      : f.points >= 10
        ? "high"
        : "normal";
    item.append(
      el(
        "div",
        `${f.id} · ${tr(f.category)} · ${tr(f.review ? "manual" : "direct")} · −${f.points}`,
        "category",
      ),
    );
    if (f.original || f.replacement) {
      const p = el("p");
      if (f.original)
        p.append(el("span", f.original, "old"), document.createTextNode(" → "));
      p.append(el("span", f.replacement, "new"));
      item.append(p);
    }
    item.append(el("p", f[lang ? "explanation_ja" : "explanation_en"]));
    actionsFor(item, f);
    list.append(item);
  }
}
async function json(url, opts) {
  const response = await fetch(url, opts);
  const data = await response.json();
  if (!response.ok) throw Error(data.error || tr("failed"));
  return data;
}
$("language").addEventListener("click", () => {
  lang = 1 - lang;
  translate();
});
$("recipient").addEventListener("change", () => {
  syncOrg();
  updateProfile();
  invalidate();
});
$("mode").addEventListener("change", invalidate);
$("message").addEventListener("input", invalidate);
$("sample").addEventListener("change", () => {
  if (!config || $("sample").value === "") return;
  const sample = config.samples[Number($("sample").value)];
  $("recipient").value = sample.recipient;
  $("mode").value = sample.mode;
  $("message").value = sample.text;
  syncOrg();
  updateProfile();
  invalidate();
});
$("clear").addEventListener("click", () => {
  $("message").value = "";
  $("sample").value = "";
  invalidate();
  $("message").focus();
});
$("analyze").addEventListener("click", async () => {
  clearTimeout(timer);
  const text = $("message").value;
  if (!text.trim()) {
    $("status").textContent = tr("missing");
    return;
  }
  const token = ++revision;
  $("status").textContent = tr("busy");
  try {
    const data = await json("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        recipient: $("recipient").value,
        mode: $("mode").value,
        context: context(),
      }),
    });
    if (token !== revision) return;
    runs++;
    result = data;
    renderResult(result);
    $("status").textContent = tr("done");
  } catch (e) {
    if (token === revision)
      $("status").textContent = lang ? tr("failed") : e.message;
  } finally {
    $("analyze").disabled = false;
  }
});
$("copy").addEventListener("click", async () => {
  if (!result) return;
  try {
    await navigator.clipboard.writeText($("corrected").textContent);
    $("status").textContent = tr("copied");
  } catch {
    $("status").textContent = tr("copyfail");
  }
});
function renderEvaluation(r) {
  $("eval-output").hidden = false;
  const m = $("metrics");
  m.replaceChildren();
  for (const key of [
    "accuracy",
    "precision",
    "recall",
    "tp",
    "tn",
    "fp",
    "fn",
    "total",
  ]) {
    const item = el("div", undefined, "metric");
    const val =
      r[key] === null
        ? "—"
        : r[key] +
          (["accuracy", "precision", "recall"].includes(key) ? "%" : "");
    item.append(el("strong", val), el("small", tr(key)));
    m.append(item);
  }
  const body = $("cases");
  body.replaceChildren();
  for (const c of r.cases) {
    const row = el("tr");
    row.className = c.outcome;
    row.append(
      el(
        "td",
        `${c.id} · ${config?.profiles[c.recipient]?.[lang ? "ja" : "en"] || c.recipient}\n${c.text}`,
      ),
      el("td", tr(c.expected_flag ? "yes" : "no")),
      el("td", tr(c.predicted_flag ? "yes" : "no")),
      el("td", tr(c.outcome) + " · " + c.matched_rules.join(", ")),
    );
    body.append(row);
  }
}
$("evaluate").addEventListener("click", async () => {
  $("evaluate").disabled = true;
  try {
    evaluation = await json("/api/evaluate?set=" + $("dataset").value);
    renderEvaluation(evaluation);
    $("evalstatus").textContent = tr("evaldone");
  } catch {
    $("evalstatus").textContent = tr("failed");
  } finally {
    $("evaluate").disabled = false;
  }
});
$("analyze").disabled = true;
json("/api/config")
  .then((data) => {
    config = data;
    translate();
    $("analyze").disabled = false;
  })
  .catch(() => {
    $("status").textContent = tr("failed");
  });
$("kind").addEventListener("change", () => {
  $("detail").value = [
    "来週の月曜日",
    "来週の金曜日",
    "納期の遅れ",
    "月次報告書",
    "来月末",
    "先日",
    "新製品のご紹介",
    "製品の価格",
    "お見積もり",
    "資料の作成",
  ][$("kind").selectedIndex];
  draft();
});
let timer,
  ignored = new Set(),
  historyStack = [],
  q = 0,
  runs = 0,
  lastScore = "—";
for (const line of `challenge|16 challenge examples|応用例16件
dashboard|Dashboard|概要
checker|Checker|文章確認
drafts|Templates|テンプレート
study|Learn Keigo|敬語学習
library|Rule library|ルール一覧
context|Writing context|執筆条件
org|Organization|所属
internal|Internal|社内
external|External|社外
relationship|Relationship|関係
established|Established|既存
first|First contact|初回
reply|Reply|返信
purpose|Purpose|目的
general|General|一般
request|Request|依頼
apology|Apology|謝罪
meeting|Meeting|会議
report|Report|報告
follow|Follow-up|再連絡
formality|Formality|丁寧さ
standard|Standard|標準
formal|Formal|丁寧
high|Highly formal|非常に丁寧
live|Check as I type|入力中に確認
all|Apply direct suggestions|直接修正を反映
undo|Undo|元に戻す
accept|Accept|反映
ignore|Ignore|非表示
more|Rule details|ルール詳細
structure|Email structure|メール構成
subject|Subject|件名
address|Addressee including title|宛名（敬称含む）
signature|Signature|署名
opening|Greeting|挨拶
body|Body|本文
honor|Honorifics|敬語
tone|Consistency|文体
words|Vocabulary|語彙
coverage|Segments with recognized cues|手がかりを検出した区間
template|Template|種類
sender|Your name|氏名
detail|Date, topic or document|日付・話題・資料
draftHint|Uses the checker’s organization and relationship. Review the draft before sending.|確認画面の所属と関係を使用します。送信前にご確認ください。
use|Replace editor with draft|下書きを反映
search|Search by phrase, category or ID|表現・分類・IDを検索
original|Original 44 examples|既存の44件
pairs|288 rule-derived checks|ルール由来の288件
pick|Choose the honorific past form|尊敬語の過去形を選択
next|Next question|次へ
why|Use the respectful form for an honored subject. For your own action, consider the humble or polite alternative.|相手を立てる時は尊敬語、自分の行為には文脈に応じた謙譲語や丁寧語を使います。
latest|Latest score|直近の点数
checks|Checks this session|今回の確認数
self|Self-introduction|自己紹介
sampleCount|Examples|例文
ignored|Hidden for this review. Score unchanged.|今回のみ非表示。点数は変わりません。
read|Reading|読み方`.split("\n")) {
  const [key, ...pair] = line.split("|");
  translations[key] = pair;
}
const keys = ["org", "relationship", "purpose", "formality"];
const context = () => Object.fromEntries(keys.map((k) => [k, $(k).value]));
function syncOrg() {
  $("org").value = ["client", "partner"].includes($("recipient").value)
    ? "external"
    : "internal";
}
for (const k of keys) $(k).onchange = invalidate;
$("live").onchange = () => {
  if ($("live").checked) invalidate();
  else clearTimeout(timer);
};
function page(name) {
  document.querySelectorAll(".page").forEach((n) => (n.hidden = n.id !== name));
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("active", b.dataset.page === name));
  if (config) {
    if (name === "drafts") draft();
    if (name === "dashboard") overview();
  }
  window.scrollTo(0, 0);
}
document
  .querySelectorAll("[data-page]")
  .forEach((b) => (b.onclick = () => page(b.dataset.page)));
function button(k, fn) {
  let b = el("button", tr(k));
  b.onclick = fn;
  return b;
}
function overview() {
  $("overview").replaceChildren(
    ...[
      ["rules", config.rules.length],
      ["sampleCount", config.samples.length],
      ["checks", runs],
      ["latest", lastScore],
    ].map(([k, v]) => {
      let n = el("div", undefined, "metric");
      n.append(el("strong", v), tr(k));
      return n;
    }),
  );
}
function extras() {
  if (!config) return;
  const index = $("kind").selectedIndex;
  $("kind").replaceChildren(
    ...config.templates.map((x, i) => option(i, x[lang ? "ja" : "en"])),
  );
  $("kind").selectedIndex = Math.max(index, 0);
  draft();
  lesson();
  library();
  overview();
}
function detailsFor(r) {
  lastScore = r.score;
  $("score").className =
    "score " + (r.score >= 80 ? "green" : r.score >= 50 ? "yellow" : "red");
  $("coverage").textContent = tr("coverage") + " · " + r.coverage.join(" / ");
  $("parts").replaceChildren();
  for (const [k, max] of Object.entries({
    honor: 30,
    tone: 20,
    context: 20,
    structure: 15,
    words: 15,
  }))
    $("parts").append(el("p", tr(k) + " · " + r.breakdown[k] + " / " + max));
  for (const [k, ok] of Object.entries(r.structure))
    $("parts").append(
      el(
        "span",
        (ok ? "✓ " : "? ") + tr(k === "intro" ? "self" : k) + "  ",
        ok ? "green" : "yellow",
      ),
    );
}
function applyText(t) {
  historyStack.push($("message").value);
  if (historyStack.length > 20) historyStack.shift();
  $("message").value = t;
  invalidate();
  $("analyze").click();
}
function actionsFor(item, f) {
  const key = f.id + "-" + f.start;
  if (ignored.has(key)) {
    item.replaceChildren(
      el("small", tr("ignored")),
      button("undo", () => {
        ignored.delete(key);
        renderResult(result);
      }),
    );
    return;
  }
  item.classList.add(f.review ? "review" : "direct");
  if (f.start !== undefined)
    item.append(
      button("accept", () => {
        const a = Array.from(result.text);
        a.splice(f.start, f.end - f.start, f.replacement);
        applyText(a.join(""));
      }),
    );
  item.append(
    button("ignore", () => {
      ignored.add(key);
      renderResult(result);
    }),
  );
  if (f.start !== undefined)
    item.append(
      button("more", () => {
        $("query").value = f.id;
        library();
        page("library");
      }),
    );
}
$("all").onclick = () => {
  const a = Array.from(result.text);
  for (const f of [...result.issues].reverse())
    if (!f.review && !ignored.has(f.id + "-" + f.start))
      a.splice(f.start, f.end - f.start, f.replacement);
  if (a.join("") !== result.text) applyText(a.join(""));
};
$("undo").onclick = () => {
  if (historyStack.length) {
    $("message").value = historyStack.pop();
    invalidate();
    if ($("message").value.trim()) $("analyze").click();
  }
};
for (const id of ["clear", "sample", "message"])
  $(id).addEventListener(
    id === "clear" ? "click" : id === "sample" ? "change" : "input",
    () => (historyStack = []),
  );
$("dataset").onchange = () => {
  evaluation = null;
  $("eval-output").hidden = true;
  $("evalstatus").textContent = "";
};
function library() {
  const term = $("query").value.toLowerCase();
  $("rulesList").replaceChildren();
  for (const r of config.rules) {
    if (!JSON.stringify(r).toLowerCase().includes(term)) continue;
    const d = el("details");
    d.append(
      el(
        "summary",
        r.id +
          " · " +
          tr(r.category) +
          " · " +
          r.pattern.split("(?=")[0] +
          " → " +
          r.replacement,
      ),
      el("p", r[lang ? "explanation_ja" : "explanation_en"]),
      el(
        "small",
        r.recipients
          .map((k) => config.profiles[k][lang ? "ja" : "en"])
          .join(" / ") +
          " · " +
          tr(r.review ? "manual" : "direct") +
          " · −" +
          r.points,
      ),
    );
    $("rulesList").append(d);
  }
}
$("query").oninput = () => {
  if (config) library();
};
function draft() {
  const t = config.templates[$("kind").value],
    c = context(),
    name = $("from").value;
  const greeting =
    c.relationship === "first"
      ? "初めてご連絡いたします。"
      : c.org === "external"
        ? "いつもお世話になっております。"
        : "お疲れ様です。";
  $("draft").textContent = [
    "件名：" + t.ja,
    $("to").value,
    greeting + "\n" + name + "と申します。",
    t.body.replace("{detail}", () => $("detail").value),
    c.formality === "high"
      ? "何卒よろしくお願い申し上げます。"
      : "よろしくお願いいたします。",
    "---\n" + name,
  ].join("\n\n");
}
$("drafts").oninput = () => {
  if (config) draft();
};
$("use").onclick = () => {
  if (!config) return;
  $("sample").value = "";
  $("mode").value = "email";
  $("purpose").value = [
    "meeting",
    "request",
    "apology",
    "general",
    "request",
    "general",
    "general",
    "general",
    "follow",
    "report",
  ][$("kind").selectedIndex];
  page("checker");
  applyText($("draft").textContent);
};
function lesson() {
  const v = config.verbs[q],
    box = $("quiz");
  box.replaceChildren(
    el("h3", tr("pick") + " · " + v.word + " (" + v.reading + ")"),
  );
  let answer = el("p");
  for (const x of [v.honor, v.polite, config.verbs[(q + 1) % 10].honor].sort())
    box.append(
      button(x, () => {
        answer.textContent =
          (x === v.honor ? "✓ " : "✗ ") + v.honor + " · " + tr("why");
        answer.className = x === v.honor ? "green" : "yellow";
      }),
    );
  box.append(
    answer,
    button("next", () => {
      q = (q + 1) % config.verbs.length;
      lesson();
    }),
  );
  $("verbs").replaceChildren(
    ...config.verbs.map((x) => {
      let n = el("div", undefined, "metric");
      n.append(
        el("strong", x.word + " · " + x.reading),
        x.meaning,
        el("p", tr("teineigo") + " · " + x.polite),
        el("p", tr("sonkeigo") + " · " + x.honor),
        el(
          "p",
          (x.humble === x.polite ? tr("teineigo") : tr("kenjougo")) +
            " · " +
            x.humble,
        ),
        el("small", "先生が" + x.honor + "。"),
      );
      return n;
    }),
  );
}
page("checker");
