# Crypto Swap Funding Bot

TypeScript bot that fetches Binance USD-M perpetual funding data every hour, filters symbols with 1-hour funding intervals, ranks them by absolute funding rate, and posts the list to Discord.

## Requirements

- Node.js 20+
- A Discord webhook URL

## Setup

```bash
npm install
cp .env.example .env
npm run build
npm start
```

Set `DISCORD_WEBHOOK_URL` in `.env` before starting.

## Architecture

- `domain`: business entities and repository/notification ports.
- `application`: use cases and scheduling orchestration.
- `infrastructure`: Binance HTTP adapter, Discord webhook adapter, config, logging, and DI container.
- `main.ts`: composition root.

The core ranking logic is independent of Binance, Discord, timers, and environment variables.

## Binance Data Note

The bot uses:

- `GET /fapi/v1/premiumIndex` for current `lastFundingRate`.
- `GET /fapi/v1/fundingInfo` for `fundingIntervalHours`.

`fundingInfo` returns symbols with adjusted funding-rate settings. The bot therefore only includes symbols that Binance explicitly reports with `fundingIntervalHours: 1`.
