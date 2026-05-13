const http = require('http');
const url = require('url');

const conversionRates = {
  usd: 1500,
  eur: 1700,
  cny: 2000,
};

const validCurrencies = Object.keys(conversionRates);

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  if (method !== 'GET') {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Method not allowed. Use GET.' }));
  }

  if (pathname !== '/convert') {
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: 'Endpoint not found. Use /convert.' }));
  }

  const { amount, currency } = parsedUrl.query;

  if (!amount) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Missing amount parameter' }));
  }

  if (!currency) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Missing currency parameter' }));
  }

  const amountNum = Number(amount);
  if (isNaN(amountNum) || amountNum <= 0) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Invalid amount. Must be a positive number.' }));
  }

  const currencyLower = currency.toLowerCase();
  if (!validCurrencies.includes(currencyLower)) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ 
      error: `Unsupported currency. Supported currencies: ${validCurrencies.join(', ')}` 
    }));
  }

  const convertedAmount = amountNum * conversionRates[currencyLower];

  const response = {
    input: {
      amount: amountNum,
      currency: currencyLower,
    },
    convertedAmount,
    unit: 'RWF',
  };

  res.statusCode = 200;
  res.end(JSON.stringify(response));
});

const PORT = 2000;
server.listen(PORT, () => {
  console.log(`HTTP Module Server running on http://localhost:${PORT}`);
  console.log(`Try: http://localhost:${PORT}/convert?amount=50&currency=usd`);
});
