export default function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'POST required' });
  const text = String(request.body?.text || '').replace(/\s/g, '');
  const account = text.match(/账户(\d{4})/)?.[1] || null;
  const amount = text.match(/([0-9]+(?:\.[0-9]{1,2})?)元/)?.[1] || null;
  const merchant = text.match(/日\d{1,2}:\d{2}在(.+?)(?:快捷支付|消费|收入|转入|转出|支出)?[0-9]+(?:\.[0-9]{1,2})?元/)?.[1] || '未识别商户';
  if (!account || !amount) return response.status(422).json({ error: '无法识别短信', text });
  return response.status(200).json({ account_suffix: account, amount: Number(amount), direction: /收入|转入/.test(text) ? 'income' : 'expense', merchant, raw_text: text });
}
