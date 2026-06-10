import { App, PluginSettingTab, Setting } from 'obsidian';
import type CandlestickChartPlugin from './main';

export interface CandlestickSettings {
  upColor: string;
  downColor: string;
  borderVisible: boolean;
  wickVisible: boolean;
  showVolume: boolean;
  showSma20: boolean;
  showSma50: boolean;
  showSma200: boolean;
  showEma9: boolean;
  showEma20: boolean;
  chartHeight: number;
  crosshairMode: number;
  gridVisible: boolean;
}

export const DEFAULT_SETTINGS: CandlestickSettings = {
  upColor: '#26a69a',
  downColor: '#ef5350',
  borderVisible: true,
  wickVisible: true,
  showVolume: true,
  showSma20: true,
  showSma50: true,
  showSma200: false,
  showEma9: true,
  showEma20: true,
  chartHeight: 530,
  crosshairMode: 1,
  gridVisible: true,
};

export class CandlestickSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: CandlestickChartPlugin) {
    super(app, plugin);
  }

  display(): void {
    this.containerEl.empty();
    this.containerEl.createEl('h3', { text: 'Candlestick Chart' });

    // ── Colors ──
    this.containerEl.createEl('h4', { text: 'Colors' });
    new Setting(this.containerEl)
      .setName('Up color')
      .addColorPicker(cp => cp.setValue(this.plugin.settings.upColor)
        .onChange(v => this.set('upColor', v)));
    new Setting(this.containerEl)
      .setName('Down color')
      .addColorPicker(cp => cp.setValue(this.plugin.settings.downColor)
        .onChange(v => this.set('downColor', v)));

    // ── Candles ──
    this.containerEl.createEl('h4', { text: 'Candles' });
    new Setting(this.containerEl)
      .setName('Border')
      .addToggle(t => t.setValue(this.plugin.settings.borderVisible)
        .onChange(v => this.set('borderVisible', v)));
    new Setting(this.containerEl)
      .setName('Wicks')
      .addToggle(t => t.setValue(this.plugin.settings.wickVisible)
        .onChange(v => this.set('wickVisible', v)));

    // ── Indicators ──
    this.containerEl.createEl('h4', { text: 'Indicators' });
    new Setting(this.containerEl)
      .setName('Volume')
      .addToggle(t => t.setValue(this.plugin.settings.showVolume)
        .onChange(v => this.set('showVolume', v)));
    new Setting(this.containerEl)
      .setName('SMA 20')
      .addToggle(t => t.setValue(this.plugin.settings.showSma20)
        .onChange(v => this.set('showSma20', v)));
    new Setting(this.containerEl)
      .setName('SMA 50')
      .addToggle(t => t.setValue(this.plugin.settings.showSma50)
        .onChange(v => this.set('showSma50', v)));
    new Setting(this.containerEl)
      .setName('SMA 200')
      .addToggle(t => t.setValue(this.plugin.settings.showSma200)
        .onChange(v => this.set('showSma200', v)));
    new Setting(this.containerEl)
      .setName('EMA 9')
      .addToggle(t => t.setValue(this.plugin.settings.showEma9)
        .onChange(v => this.set('showEma9', v)));
    new Setting(this.containerEl)
      .setName('EMA 20')
      .addToggle(t => t.setValue(this.plugin.settings.showEma20)
        .onChange(v => this.set('showEma20', v)));

    // ── Display ──
    this.containerEl.createEl('h4', { text: 'Display' });
    new Setting(this.containerEl)
      .setName('Chart height')
      .setDesc('Height of embedded chart in pixels (300–800)')
      .addSlider(s => s.setLimits(300, 800, 10).setValue(this.plugin.settings.chartHeight)
        .setDynamicTooltip()
        .onChange(v => this.set('chartHeight', v)));
    new Setting(this.containerEl)
      .setName('Grid lines')
      .addToggle(t => t.setValue(this.plugin.settings.gridVisible)
        .onChange(v => this.set('gridVisible', v)));
    new Setting(this.containerEl)
      .setName('Crosshair mode')
      .setDesc('0 = off, 1 = normal, 2 = magnet (snap to bar)')
      .addDropdown(d => d
        .addOption('0', 'Off')
        .addOption('1', 'Normal')
        .addOption('2', 'Magnet')
        .setValue(String(this.plugin.settings.crosshairMode))
        .onChange(v => this.set('crosshairMode', parseInt(v))));
  }

  private async set<K extends keyof CandlestickSettings>(key: K, value: CandlestickSettings[K]): Promise<void> {
    this.plugin.settings[key] = value;
    await this.plugin.saveSettings();
  }
}
