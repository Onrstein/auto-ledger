export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/transactions/parse' && request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch { return Response.json({ error: '请求不是有效 JSON' }, { status: 400 }); }
      const text = String(body.text || '').replace(/\s/g, '');
      const account = text.match(/账户(\d{4})/)?.[1] || null;
      const amount = text.match(/([0-9]+(?:\.[0-9]{1,2})?)元/)?.[1] || null;
      const merchant = text.match(/日\d{1,2}:\d{2}在(.+?)(?:快捷支付|消费|收入|转入|转出|支出)?[0-9]+(?:\.[0-9]{1,2})?元/)?.[1] || '未识别商户';
      if (!account || !amount) return Response.json({ error: '无法识别短信', text }, { status: 422 });
      return Response.json({ account_suffix: account, amount: Number(amount), direction: /收入|转入/.test(text) ? 'income' : 'expense', merchant, raw_text: text });
    }
    return env.ASSETS.fetch(request);
  }
};
