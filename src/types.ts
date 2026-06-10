import type { CandlestickData, LineData, HistogramData, Time } from 'lightweight-charts';

export interface IndicatorConfig {
  data: LineData<Time>[];
  color?: string;
  visible?: boolean;
  lineWidth?: number;
}

export interface CandlestickJson {
  symbol: string;
  description?: string;
  precision?: number;
  period?: string;
  interval?: string;
  data: CandlestickData<Time>[];
  /** Indicator overlays — each key is a named indicator line. */
  indicators?: Record<string, IndicatorConfig>;
  volume?: HistogramData<Time>[];
}
