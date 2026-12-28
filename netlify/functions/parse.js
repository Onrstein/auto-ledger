exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'POST required' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: '请求不是有效 JSON' }) };
  }

  const text = String(body.text || '').replace(/\s/g, '');
  const account = text.match(/账户(\d{4})/)?.[1] || null;
  const amount = text.match(/([0-9]+(?:\.[0-9]{1,2})?)元/)?.[1] || null;
  const merchant = text.match(/日\d{1,2}:\d{2}在(.+?)(?:快捷支付|消费|收入|转入|转出|支出)?[0-9]+(?:\.[0-9]{1,2})?元/)?.[1] || '未识别商户';

  if (!account || !amount) {
    return { statusCode: 422, body: JSON.stringify({ error: '无法识别短信', text }) };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      account_suffix: account,
      amount: Number(amount),
      direction: /收入|转入/.test(text) ? 'income' : 'expense',
      merchant,
      raw_text: text
    })
  };
};
