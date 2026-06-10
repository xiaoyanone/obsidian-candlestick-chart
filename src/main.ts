import { Plugin, type TFile, MarkdownRenderChild } from 'obsidian';
import { CandlestickChartView, VIEW_TYPE_CANDLESTICK } from './CandlestickChartView';
import { ChartRenderer } from './ChartRenderer';
import { CandlestickSettingTab, DEFAULT_SETTINGS, type CandlestickSettings } from './settings';
import type { CandlestickJson } from './types';

class CandlestickRenderChild extends MarkdownRenderChild {
  constructor(
    container: HTMLElement,
    private filePath: string,
    private plugin: CandlestickChartPlugin,
    private sourcePath: string,
  ) {
    super(container);
  }

  async onload(): Promise<void> {
    await this.plugin.renderChart(this.containerEl, this.filePath, this.sourcePath);
  }
}

export default class CandlestickChartPlugin extends Plugin {
  settings!: CandlestickSettings;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addSettingTab(new CandlestickSettingTab(this.app, this));

    // ── TextFileView: full-screen on double-click ──
    this.registerView(VIEW_TYPE_CANDLESTICK, (leaf) => new CandlestickChartView(leaf, this.settings));
    this.registerExtensions(['candlestick.json'], VIEW_TYPE_CANDLESTICK);

    // ── Code block: ```candlestick ──
    const processor = this.registerMarkdownCodeBlockProcessor(
      'candlestick',
      async (source, el, ctx) => {
        el.empty();
        const filePath = source.trim();
        if (!filePath) {
          el.createDiv({ text: 'No .candlestick.json file path.', cls: 'candlestick-chart-error' });
          return;
        }
        ctx.addChild(new CandlestickRenderChild(el, filePath, this, ctx.sourcePath));
      }
    );
    processor.sortOrder = -100;
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  async renderChart(el: HTMLElement, filePath: string, sourcePath = ''): Promise<void> {
    let tfile = this.app.metadataCache.getFirstLinkpathDest(filePath, sourcePath);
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
      new ChartRenderer(this.settings).render(el, json, this.settings.chartHeight);
    } catch {
      el.createDiv({ text: 'Parse error.', cls: 'candlestick-chart-error' });
    }
  }
}
