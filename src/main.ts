import { Plugin, type TFile } from 'obsidian';
import { CandlestickChartView, VIEW_TYPE_CANDLESTICK } from './CandlestickChartView';
import { ChartRenderer } from './ChartRenderer';
import { CandlestickSettingTab, DEFAULT_SETTINGS, type CandlestickSettings } from './settings';
import type { CandlestickJson } from './types';

export default class CandlestickChartPlugin extends Plugin {
  settings!: CandlestickSettings;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addSettingTab(new CandlestickSettingTab(this.app, this));

    // ── ① TextFileView ──
    this.registerView(VIEW_TYPE_CANDLESTICK, (leaf) => new CandlestickChartView(leaf, this.settings));
    this.registerExtensions(['candlestick.json'], VIEW_TYPE_CANDLESTICK);

    // ── ② Code block processor ──
    const processor = this.registerMarkdownCodeBlockProcessor(
      'candlestick',
      async (source, el, _ctx) => {
        el.empty();
        const filePath = source.trim();
        if (!filePath) {
          el.createDiv({ text: 'No .candlestick.json file path.', cls: 'candlestick-chart-error' });
          return;
        }
        await this.renderChart(el, filePath);
      }
    );
    processor.sortOrder = -100;

    // ── ③ Ribbon ──
    this.addRibbonIcon('chart-candlestick', 'Open Candlestick Chart', () => {});
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  private async renderChart(el: HTMLElement, filePath: string): Promise<void> {
    let tfile = this.app.metadataCache.getFirstLinkpathDest(filePath, '');
    if (!tfile) {
      const af = this.app.vault.getAbstractFileByPath(filePath);
      if (af && 'extension' in af) tfile = af as TFile;
    }
    if (!tfile) {
      el.createDiv({ text: `File not found: ${filePath}`, cls: 'candlestick-chart-error' });
      return;
    }

    try {
      const content = await this.app.vault.read(tfile);
      const json: CandlestickJson = JSON.parse(content);
      if (!json.data?.length) {
        el.createDiv({ text: 'No candle data in file.', cls: 'candlestick-chart-error' });
        return;
      }
      new ChartRenderer(this.settings).render(el, json, 530);
    } catch {
      el.createDiv({ text: 'Parse error.', cls: 'candlestick-chart-error' });
    }
  }
}
