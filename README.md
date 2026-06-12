# Obsidian Candlestick Chart

Embed interactive TradingView candlestick charts in your Obsidian notes — powered by [lightweight-charts](https://github.com/tradingview/lightweight-charts).

## Features

- Candlestick chart with volume sub-chart
- SMA & EMA overlays — any indicator key in the JSON renders as a line
- Dark/light theme auto-adaptation from Obsidian's CSS variables
- Fully customizable per indicator — color, visibility, from the JSON file
- Zero network requests — reads static `.candlestick.json` files from your vault
- Double-click `.candlestick.json` to view a full-size chart

## Installation

### Community Plugins

Search "Candlestick Chart" in Obsidian's Community Plugins browser (once listed).

### Manual

Download `main.js`, `manifest.json`, `styles.css` from [releases](https://github.com/xiaoyanone/obsidian-candlestick-chart/releases) and place them in:

```
<vault>/.obsidian/plugins/obsidian-candlestick-chart/
```

## Usage

Use a fenced code block with language `candlestick`, pointing to a `.candlestick.json` file in your vault:

````markdown
```candlestick
Trading-Log/Attachments/AAPL.candlestick.json
```
````

The chart renders inline in both **Reading mode** and **Live Preview**.

Double-click any `.candlestick.json` to open it as a full-size chart view.

## Data Format

`.candlestick.json` — static JSON file in your vault:

```json
{
  "symbol": "AAPL",
  "description": "抓取时间: 2026-06-10 16:00 EST",
  "precision": 2,
  "period": "1mo",
  "interval": "1d",
  "data": [
    { "time": "2026-01-06", "open": 150.23, "high": 152.48, "low": 149.87, "close": 151.32 }
  ],
  "indicators": {
    "sma_50": {
      "data": [{ "time": "2026-01-06", "value": 148.5 }],
      "color": "#2962FF",
      "visible": true
    }
  },
  "volume": [
    { "time": "2026-01-06", "value": 12345678 }
  ]
}
```

| Field | Required | Description |
|-------|----------|-------------|
| `symbol` | Yes | Ticker symbol |
| `data` | Yes | OHLC candles (`time`, `open`, `high`, `low`, `close`) |
| `precision` | No | Decimal places for price display (default `2`; forex use `4`–`5`) |
| `description` | No | Free-text shown under the title bar (e.g. "Fetched 2026-06-10 16:00 EST") |
| `period` | No | Display label (e.g. `1mo`, `3mo`) |
| `interval` | No | Display label (e.g. `1d`, `1h`) |
| `indicators` | No | Line overlays — any key renders as a line. `color` and `visible` are optional per indicator. |
| `volume` | No | Volume bars (`time`, `value`) |

### Time Format

`time` fields accept:
- **Date strings** (`"2026-01-06"`) for daily and longer intervals
- **Unix timestamps** (seconds, e.g. `1704067200`) for intraday data
- **ISO 8601 strings** (`"2026-06-10T09:30:00Z"`) — automatically converted to timestamps for intraday display

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| Up color | `#26a69a` | Bullish candle color |
| Down color | `#ef5350` | Bearish candle color |
| Border | On | Candle body border |
| Wicks | On | Candle high/low wicks |
| Volume | On | Volume sub-chart |
| SMA 20 / 50 / 200 | On / On / Off | Simple Moving Average defaults (JSON `visible` overrides) |
| EMA 9 / 20 | On / On | Exponential Moving Average defaults |
| Chart height | 530 | Embedded chart height (px) |
| Grid lines | On | Show/hide grid |
| Crosshair | Normal | 0 = off, 1 = normal, 2 = magnet |

## Development

```bash
git clone https://github.com/xiaoyanone/obsidian-candlestick-chart.git
cd obsidian-candlestick-chart
npm install
npm run dev    # Watch mode
npm run build  # Production build
```

Copy `main.js`, `manifest.json`, `styles.css` into a test vault's `.obsidian/plugins/obsidian-candlestick-chart/` to test locally.

## License

MIT
