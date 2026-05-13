const express = require('express');
const app = express();

const conversionRates = {
  usd: 1500,
  eur: 1700,
  cny: 2000,
};

const validCurrencies = Object.keys(conversionRates);

function validateConversionInput(req, res, next) {
  const { amount, currency } = req.query;
  const errors = [];

  if (!amount) {
    errors.push('Missing amount parameter');
  } else {
    const amountNum = Number(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      errors.push('Invalid amount. Must be a positive number.');
    } else {
      req.validatedAmount = amountNum;
    }
  }

  if (!currency) {
    errors.push('Missing currency parameter');
  } else {
    const currencyLower = currency.toLowerCase();
    if (!validCurrencies.includes(currencyLower)) {
      errors.push(`Unsupported currency. Supported: ${validCurrencies.join(', ')}`);
    } else {
      req.validatedCurrency = currencyLower;
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0] });
  }

  next();
}

function convertCurrency(amount, currency) {
  return amount * conversionRates[currency];
}

app.get('/convert', validateConversionInput, (req, res) => {
  const { validatedAmount: amount, validatedCurrency: currency } = req;
  const convertedAmount = convertCurrency(amount, currency);

  res.json({
    input: {
      amount,
      currency,
    },
    convertedAmount,
    unit: 'RWF',
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found. Use /convert.' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Express Server running on http://localhost:${PORT}`);
  console.log(`Try: http://localhost:${PORT}/convert?amount=50&currency=usd`);
});
