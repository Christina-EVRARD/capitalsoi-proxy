// CapitalSoi — Proxy Yahoo Finance
// Colle ce code dans server.js sur Glitch.com

const express = require('express');
const fetch = require('node-fetch');
const app = express();

// Autorise toutes les origines (CORS)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Route proxy : /quote?ticker=PSP5.PA
app.get('/quote', async (req, res) => {
  const ticker = req.query.ticker;
  if (!ticker) return res.status(400).json({ error: 'ticker manquant' });

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=1d`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json'
      }
    });
    const data = await response.json();
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta?.regularMarketPrice) return res.status(404).json({ error: 'ticker introuvable' });

    res.json({
      ticker: ticker.toUpperCase(),
      price: meta.regularMarketPrice,
      currency: meta.currency || 'EUR',
      name: meta.longName || meta.shortName || ticker,
      exchange: meta.exchangeName || '',
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: 'erreur serveur', detail: err.message });
  }
});

// Health check
app.get('/', (req, res) => res.json({ status: 'CapitalSoi proxy actif ✅' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy démarré sur le port ${PORT}`));
