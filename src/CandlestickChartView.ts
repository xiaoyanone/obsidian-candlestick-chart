import { TextFileView, type WorkspaceLeaf } from 'obsidian';
import { ChartRenderer } from './ChartRenderer';
import type { CandlestickSettings } from './settings';
import type { CandlestickJson } from './types';

export const VIEW_TYPE_CANDLESTICK = 'candlestick-chart-view';

export class CandlestickChartView extends TextFileView {
  private renderer: ChartRenderer;
  private rawData = '';
  private themeObserver: MutationObserver | null = null;

  constructor(leaf: WorkspaceLeaf, settings: CandlestickSettings) {
    super(leaf);
    this.renderer = new ChartRenderer(settings);
  }

  getViewType(): string {
    return VIEW_TYPE_CANDLESTICK;
  }

  getDisplayText(): string {
    return this.file?.basename ?? 'Candlestick Chart';
  }

  getIcon(): string {
    return 'chart-candlestick';
  }

  async onOpen(): Promise<void> {
    // Remove Obsidian's default content padding so chart fills the view
    this.contentEl.style.padding = '0';
    this.contentEl.style.margin = '0';
    this.setupThemeObserver();
  }

  async onClose(): Promise<void> {
    this.renderer.destroy();
    this.themeObserver?.disconnect();
    this.themeObserver = null;
  }

  onResize(): void {
    super.onResize();
    const w = this.contentEl.clientWidth;
    const h = this.contentEl.clientHeight;
    if (w > 0 && h > 0) {
      this.renderer.resize(w, h);
    }
  }

  getViewData(): string {
    return this.rawData;
  }

  setViewData(data: string, _clear: boolean): void {
    this.rawData = data;
    this.renderData(data);
  }

  clear(): void {
    this.rawData = '';
    this.renderer.destroy();
  }

  // Read-only: prevent Obsidian from auto-saving changes
  save(_clear?: boolean): Promise<void> {
    return Promise.resolve();
  }

  private renderData(data: string): void {
    try {
      const json: CandlestickJson = JSON.parse(data);
      if (!json.data || json.data.length === 0) {
        this.showError('No candle data found in file.');
        return;
      }
      const height = this.contentEl.clientHeight || window.innerHeight - 100;
      this.renderer.render(this.contentEl, json, height);
    } catch {
      this.contentEl.empty();
      this.contentEl.createDiv({
        text: 'JSON parse error. Check file format.',
        cls: 'candlestick-chart-error',
      });
    }
  }

  private showError(message: string): void {
    this.contentEl.empty();
    this.contentEl.createDiv({
      text: message,
      cls: 'candlestick-chart-error',
    });
  }

  private setupThemeObserver(): void {
    this.themeObserver = new MutationObserver(() => {
      this.renderer.updateTheme();
    });
    this.themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }
}
