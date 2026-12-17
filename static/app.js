'use strict';

const $ = id => document.getElementById(id);

const translations = {
  local:['Local · rule-based','ローカル・ルールベース'],
  eyebrow:['BUSINESS COMMUNICATION / 01','ビジネスコミュニケーション / 01'],
  headline:['Write with the right respect.','相手にふさわしい敬語を。'],
  intro:[
    'Review Japanese business messages for recipient-aware politeness, honorifics and professional phrasing.',
    '相手に応じた丁寧さ、敬語、ビジネス表現を確認します。'
  ],
  rules:['rules','ルール'],
  five:['5 recipient contexts','5種類の相手'],
  private:['No text stored','文章の保存なし'],
  compose:['Compose & review','入力・確認'],
  recipient:['Recipient','相手'],
  mode:['Review mode','確認モード'],
  email:['Full email','メール全文'],
  snippet:['Sentence / excerpt','文・抜粋'],
  sample:['Load a sample','例文を読み込む'],
  choose:['Choose a sample…','例文を選択…'],
  message:['Japanese message','日本語の文章'],
  analyze:['Analyze message','文章を確認'],
  clear:['Clear','クリア'],
  results:['Review findings','確認結果'],
  empty:['Your analysis will appear here.','ここに確認結果が表示されます。'],
  score:['HEURISTIC SCORE','参考スコア'],
  matches:['matched issues','検出箇所'],
  reviews:['review notes','要確認'],
  scorehint:[
    'A rule-based indicator, not a certified language assessment.',
    'ルールに基づく参考値であり、言語能力の認定ではありません。'
  ],
  highlight:['Highlighted original','原文のハイライト'],
  findings:['Findings & suggestions','指摘・提案'],
  preview:['Suggested revision','修正案'],
  copy:['Copy','コピー'],
  reviewhint:[
    'Only direct corrections are applied. Context-dependent suggestions and missing greetings must be reviewed manually.',
    '直接修正のみ反映しています。文脈依存の提案や挨拶は手動で確認してください。'
  ],
  evaluation:['Detection evaluation','検出評価'],
  evalhint:[
    'Run the bundled synthetic benchmark. It measures message-level flagging, not fluency or correction accuracy.',
    '同梱の人工テストで文章単位の検出を評価します。自然さや修正精度の評価ではありません。'
  ],
  run:['Run benchmark','評価を実行'],
  cases:['View test cases','テストケースを見る'],
  case:['Case','ケース'],
  expected:['Expected flag','期待値'],
  actual:['Actual flag','検出結果'],
  outcome:['Outcome','判定'],
  limit:[
    'Learning aid only. Japanese honorifics depend on speaker, subject, relationship and context. Review suggestions before sending.',
    '学習支援ツールです。敬語は話者、主語、関係、文脈に依存します。送信前に確認してください。'
  ],
  reference:['Agency for Cultural Affairs · Keigo reference','文化庁・敬語の資料'],
  casual:['Casual phrasing','くだけた表現'],
  teineigo:['Polite form','丁寧語'],
  sonkeigo:['Honorific language','尊敬語'],
  kenjougo:['Humble language','謙譲語'],
  double_keigo:['Double honorific','二重敬語'],
  greeting:['Greeting / address','挨拶・宛名'],
  closing:['Closing','結び'],
  mixed_register:['Mixed register','文体の混在'],
  manual:['Review manually','要確認'],
  direct:['Direct suggestion','修正案'],
  none:[
    'No supported issues found. This does not guarantee correctness.',
    '対応ルールで指摘はありません。正しさを保証するものではありません。'
  ],
  busy:['Analyzing…','確認中…'],
  done:['Analysis complete.','確認完了。'],
  failed:['Request failed. Check that the local server is running.','通信に失敗しました。ローカルサーバーを確認してください。'],
  copied:['Copied.','コピーしました。'],
  copyfail:['Copy unavailable. Select the revision manually.','コピーできません。修正案を手動で選択してください。'],
  accuracy:['Accuracy','正解率'],
  precision:['Precision','適合率'],
  recall:['Recall','再現率'],
  tp:['Issues found','正しく検出'],
  tn:['Clean cleared','正しく非検出'],
  fp:['False flags','誤検出'],
  fn:['Missed issues','見逃し'],
  total:['Cases','件数'],
  yes:['Yes','はい'],
  no:['No','いいえ'],
  missing:['Enter a Japanese message first.','文章を入力してください。'],
  evaldone:['Benchmark complete.','評価完了。']
};

let lang = 0;
let config = null;
let result = null;
let evaluation = null;
let revision = 0;

const tr = key => translations[key]?.[lang] || key;

function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function option(value, label) {
  const node = el('option', label);
  node.value = value;
  return node;
}

function setMessage(id, text, type = '') {
  const node = $(id);
  node.textContent = text || '';
  node.classList.remove('status-ok', 'status-warn', 'status-error');

  if (type === 'ok') node.classList.add('status-ok');
  if (type === 'warn') node.classList.add('status-warn');
  if (type === 'error') node.classList.add('status-error');
}

function updateProfile() {
  const profile = config?.profiles[$('recipient').value];
  $('profile').textContent = profile ? profile[lang ? 'description_ja' : 'description_en'] : '';
}

function populate() {
  if (!config) return;

  const currentRecipient = $('recipient').value || 'manager';
  const currentSample = $('sample').value;

  $('recipient').replaceChildren(
    ...Object.entries(config.profiles).map(([key, profile]) =>
      option(key, profile[lang ? 'ja' : 'en'])
    )
  );

  $('recipient').value = currentRecipient;

  $('sample').replaceChildren(
    option('', tr('choose')),
    ...config.samples.map((sample, index) =>
      option(String(index), sample[lang ? 'title_ja' : 'title_en'])
    )
  );

  $('sample').value = currentSample;
  updateProfile();
}

function translate() {
  document.documentElement.lang = lang ? 'ja' : 'en';

  document.querySelectorAll('[data-t]').forEach(node => {
    node.textContent = tr(node.dataset.t);
  });

  $('language').textContent = lang ? 'English' : '日本語';
  populate();

  if (result) renderResult(result);
  if (evaluation) renderEvaluation(evaluation);

  setMessage('status', '');
  setMessage('evalstatus', '');
}

function invalidate() {
  revision++;
  result = null;
  $('empty').hidden = false;
  $('output').hidden = true;
  setMessage('status', '');
  $('count').textContent = `${Array.from($('message').value).length} / 10000`;
}

function scoreClass(score) {
  if (score >= 80) return 'score score-good';
  if (score >= 50) return 'score score-warn';
  return 'score score-bad';
}

function renderResult(response) {
  $('empty').hidden = true;
  $('output').hidden = false;

  $('score').textContent = response.score;
  $('score').className = scoreClass(response.score);

  $('score-bar').value = response.score;
  $('issue-count').textContent = response.issues.length;
  $('review-count').textContent = response.review_count;
  $('corrected').textContent = response.corrected;

  const text = Array.from(response.text);
  let position = 0;
  const highlight = $('highlight');
  highlight.replaceChildren();

  for (const finding of response.issues) {
    highlight.append(document.createTextNode(text.slice(position, finding.start).join('')));
    const marker = el('mark', finding.original, finding.review ? 'review' : '');
    marker.title = finding[lang ? 'explanation_ja' : 'explanation_en'];
    highlight.append(marker);
    position = finding.end;
  }

  highlight.append(document.createTextNode(text.slice(position).join('')));

  const list = $('findings');
  list.replaceChildren();

  const findings = [...response.issues, ...response.advisories];

  if (!findings.length) {
    list.append(el('p', tr('none'), 'hint'));
  }

  for (const finding of findings) {
    const item = el('article', undefined, `finding ${finding.review ? 'review' : 'direct'}`);

    item.append(
      el(
        'div',
        `${finding.id} · ${tr(finding.category)} · ${tr(finding.review ? 'manual' : 'direct')} · −${finding.points}`,
        'category'
      )
    );

    if (finding.original || finding.replacement) {
      const p = el('p');

      if (finding.original) {
        p.append(el('span', finding.original, 'old'), document.createTextNode(' → '));
      }

      p.append(el('span', finding.replacement, 'new'));
      item.append(p);
    }

    item.append(el('p', finding[lang ? 'explanation_ja' : 'explanation_en']));
    list.append(item);
  }
}

async function json(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw Error(data.error || tr('failed'));
  }

  return data;
}

$('language').addEventListener('click', () => {
  lang = 1 - lang;
  translate();
});

$('recipient').addEventListener('change', () => {
  updateProfile();
  invalidate();
});

$('mode').addEventListener('change', invalidate);
$('message').addEventListener('input', invalidate);

$('sample').addEventListener('change', () => {
  if (!config || $('sample').value === '') return;

  const sample = config.samples[Number($('sample').value)];
  $('recipient').value = sample.recipient;
  $('mode').value = sample.mode;
  $('message').value = sample.text;

  updateProfile();
  invalidate();
});

$('clear').addEventListener('click', () => {
  $('message').value = '';
  $('sample').value = '';
  invalidate();
  $('message').focus();
});

$('analyze').addEventListener('click', async () => {
  const text = $('message').value;

  if (!text.trim()) {
    setMessage('status', tr('missing'), 'warn');
    return;
  }

  const token = ++revision;
  $('analyze').disabled = true;
  setMessage('status', tr('busy'), 'warn');

  try {
    const data = await json('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        recipient: $('recipient').value,
        mode: $('mode').value
      })
    });

    if (token !== revision) return;

    result = data;
    renderResult(result);
    setMessage('status', tr('done'), 'ok');
  } catch (error) {
    if (token === revision) {
      setMessage('status', lang ? tr('failed') : error.message, 'error');
    }
  } finally {
    $('analyze').disabled = false;
  }
});

$('copy').addEventListener('click', async () => {
  if (!result) return;

  try {
    await navigator.clipboard.writeText(result.corrected);
    setMessage('status', tr('copied'), 'ok');
  } catch {
    setMessage('status', tr('copyfail'), 'warn');
  }
});

function renderEvaluation(report) {
  $('eval-output').hidden = false;

  const metrics = $('metrics');
  metrics.replaceChildren();

  for (const key of ['accuracy', 'precision', 'recall', 'tp', 'tn', 'fp', 'fn', 'total']) {
    const item = el('div', undefined, 'metric');
    const value =
      report[key] === null
        ? '—'
        : report[key] + (['accuracy', 'precision', 'recall'].includes(key) ? '%' : '');

    item.append(el('strong', value), el('small', tr(key)));
    metrics.append(item);
  }

  const body = $('cases');
  body.replaceChildren();

  for (const testCase of report.cases) {
    const row = el('tr');

    row.append(
      el(
        'td',
        `${testCase.id} · ${config?.profiles[testCase.recipient]?.[lang ? 'ja' : 'en'] || testCase.recipient}\n${testCase.text}`
      ),
      el('td', tr(testCase.expected_flag ? 'yes' : 'no')),
      el('td', tr(testCase.predicted_flag ? 'yes' : 'no')),
      el('td', tr(testCase.outcome))
    );

    body.append(row);
  }
}

$('evaluate').addEventListener('click', async () => {
  $('evaluate').disabled = true;
  setMessage('evalstatus', tr('busy'), 'warn');

  try {
    evaluation = await json('/api/evaluate');
    renderEvaluation(evaluation);
    setMessage('evalstatus', tr('evaldone'), 'ok');
  } catch {
    setMessage('evalstatus', tr('failed'), 'error');
  } finally {
    $('evaluate').disabled = false;
  }
});

$('analyze').disabled = true;

json('/api/config')
  .then(data => {
    config = data;
    populate();
    $('analyze').disabled = false;
    setMessage('status', '', '');
  })
  .catch(() => {
    setMessage('status', tr('failed'), 'error');
  });