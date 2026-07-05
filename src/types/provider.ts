export type CodexProviderCategory =
  | 'official'
  | 'cloud_provider'
  | 'aggregator'
  | 'third_party'
  | 'custom';

export interface CodexProvider {
  id: string;
  name: string;
  settingsConfig: {
    auth?: Record<string, unknown>;
    config: string;
  };
  websiteUrl?: string;
  category?: CodexProviderCategory;
  createdAt?: number;
  sortIndex?: number;
  notes?: string;
  icon?: string;
  iconColor?: string;
}

export interface SwitchCodexProviderResult {
  providerId: string;
  previousProviderId: string;
  configUpdated: boolean;
  warnings: string[];
}
