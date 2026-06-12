import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
} from 'lightweight-charts';
import { ColorType, CrosshairMode } from 'lightweight-charts';
import type { IChartApi, LineData, Time, UTCTimestamp } from 'lightweight-charts';
import type { CandlestickSettings } from './settings';
import type { CandlestickJson } from './types';

/** Convert ISO date-time strings ("2024-06-10T09:30:00Z", "2024-06-10 09:30") to Unix timestamps (seconds).
 *  lightweight-charts requires number times for intraday data; plain "YYYY-MM-DD" strings only work for daily. */
function toTimestamp(t: Time): Time {
  if (typeof t === 'number') return t;
  if (typeof t === 'string') {
    // Already a bare date key — keep as-is for daily charts.
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
    const ms = Date.parse(t);
    if (!Number.isNaN(ms)) return Math.floor(ms / 1000) as UTCTimestamp;
    return t;
  }
  return t;
}

function normalizeTime<T extends { time: Time }>(items: T[]): T[] {
  return items.map(item => ({ ...item, time: toTimestamp(item.time) }));
}

function getObsidianColors() {
  const style = getComputedStyle(document.body);
  const bg = style.getPropertyValue('--background-primary').trim() || '#1e1e1e';
  const fg = style.getPropertyValue('--text-normal').trim() || '#d1d4dc';
  const muted = style.getPropertyValue('--text-muted').trim() || '#666666';
  return { bg, fg, muted };
}

export class ChartRenderer {
  private chart: IChartApi | null = null;
  private sizeObserver: ResizeObserver | null = null;

  constructor(private cfg: CandlestickSettings) {}

  render(container: HTMLElement, json: CandlestickJson, height?: number): void {
    this.destroy();

    const { bg: bgColor, fg: textColor, muted } = getObsidianColors();
    const gridColor = muted + '30';

    const wrapper = container.createDiv({ cls: 'candlestick-chart-wrapper' });

    // Title bar: symbol + description + interval range
    const firstTime = json.data[0]?.time;
    const lastTime = json.data[json.data.length - 1]?.time;
    const interval = json.interval ? ` · ${json.interval}` : '';
    const titleBar = wrapper.createDiv({ cls: 'candlestick-chart-title' });
    titleBar.createSpan({ text: json.symbol, cls: 'candlestick-chart-symbol' });
    titleBar.createSpan({ text: `${interval}  ${firstTime} → ${lastTime}`, cls: 'candlestick-chart-range' });
    if (json.description) {
      titleBar.createDiv({ text: json.description, cls: 'candlestick-chart-desc' });
    }

    const chartEl = wrapper.createDiv({ cls: 'candlestick-chart' });

    const chartHeight = height ?? this.cfg.chartHeight ?? (container.clientHeight || 500);
    const chartWidth = container.clientWidth || container.parentElement?.clientWidth || 800;

    this.chart = createChart(chartEl, {
      width: chartWidth,
      height: chartHeight,
      layout: {
        background: { type: ColorType.Solid, color: bgColor },
        textColor,
      },
      grid: {
        vertLines: { color: gridColor, visible: this.cfg.gridVisible },
        horzLines: { color: gridColor, visible: this.cfg.gridVisible },
      },
      crosshair: {
        mode: this.cfg.crosshairMode as CrosshairMode,
      },
      leftPriceScale: { visible: false },
      rightPriceScale: {
        borderColor: gridColor,
        scaleMargins: { top: 0.1, bottom: 0.1 },
      },
      timeScale: { borderColor: gridColor },
    });

    const { upColor, downColor } = this.cfg;
    const precision = json.precision ?? 2;
    const minMove = Math.pow(10, -precision);
    const candleSeries = this.chart.addSeries(CandlestickSeries, {
      upColor, downColor,
      borderUpColor: upColor,
      borderDownColor: downColor,
      wickUpColor: upColor,
      wickDownColor: downColor,
      borderVisible: this.cfg.borderVisible,
      wickVisible: this.cfg.wickVisible,
      priceFormat: { type: 'price', precision, minMove },
    });
    candleSeries.setData(normalizeTime(json.data));
    candleSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.1, bottom: 0.1 },
    });

    // Indicator overlays — each key in json.indicators renders a line.
    // Color/visible/lineWidth from JSON override plugin settings defaults.
    if (json.indicators) {
      const palette = ['#2962FF', '#FF6D00', '#AA00FF', '#00BCD4', '#E91E63',
        '#4CAF50', '#FFC107', '#9C27B0', '#607D8B', '#795548'];
      const knownVisible: Record<string, boolean> = {
        sma_20: this.cfg.showSma20, sma_50: this.cfg.showSma50,
        sma_200: this.cfg.showSma200, ema_9: this.cfg.showEma9,
        ema_20: this.cfg.showEma20,
      };

      let pi = 0;
      for (const [key, ind] of Object.entries(json.indicators)) {
        if (!ind.data?.length) continue;

        // JSON visible > settings toggle. Unknown keys default to visible.
        const visible = ind.visible ?? (knownVisible[key] ?? true);
        if (!visible) continue;

        const color = ind.color ?? palette[pi % palette.length];
        pi++;

        const series = this.chart.addSeries(LineSeries, {
          color, priceLineVisible: false, lastValueVisible: true,
        });
        series.setData(normalizeTime(ind.data) as LineData<Time>[]);
      }
    }

    // Volume sub-chart
    if (this.cfg.showVolume && json.volume?.length) {
      const volumeSeries = this.chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'volume' },
        priceScaleId: 'volume',
      }, 1);
      volumeSeries.setData(normalizeTime(json.volume));
      this.chart.priceScale('volume').applyOptions({
        scaleMargins: { top: 0.8, bottom: 0 },
        visible: false,
      });
    }

    this.chart.timeScale().fitContent();

    const lw = chartEl.querySelector('.tv-lightweight-charts') as HTMLElement | null;
    if (lw) lw.style.overflow = 'visible';

    this.sizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      if (w > 0 && this.chart) {
        this.chart.resize(w, chartHeight);
        this.chart.timeScale().fitContent();
      }
    });
    this.sizeObserver.observe(container);
  }

  updateTheme(): void {
    if (!this.chart) return;
    const { bg: bgColor, fg: textColor, muted } = getObsidianColors();
    const gridColor = muted + '30';
    this.chart.applyOptions({
      layout: {
        background: { type: ColorType.Solid, color: bgColor },
        textColor,
      },
      grid: {
        vertLines: { color: gridColor, visible: this.cfg.gridVisible },
        horzLines: { color: gridColor, visible: this.cfg.gridVisible },
      },
      rightPriceScale: { borderColor: gridColor },
      timeScale: { borderColor: gridColor },
    });
  }

  resize(width: number, height: number): void {
    this.chart?.resize(width, height);
  }

  destroy(): void {
    this.sizeObserver?.disconnect();
    this.sizeObserver = null;
    this.chart?.remove();
    this.chart = null;
  }
}
