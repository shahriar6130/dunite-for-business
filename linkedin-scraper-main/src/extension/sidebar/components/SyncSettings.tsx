import React from "react";
import { KeyRound, Save } from "lucide-react";
import {
  DEFAULT_SUPABASE_URL,
  getSyncConfig,
  saveSyncConfig,
} from "@/extension/sidebar/lib/syncService";

interface SyncSettingsProps {
  onSaved: (message: string) => void;
}

export function SyncSettings({ onSaved }: SyncSettingsProps) {
  const [supabaseUrl, setSupabaseUrl] = React.useState(DEFAULT_SUPABASE_URL);
  const [scraperSecret, setScraperSecret] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [configured, setConfigured] = React.useState(false);

  React.useEffect(() => {
    getSyncConfig().then((config) => {
      if (config) {
        setSupabaseUrl(config.supabaseUrl);
        setScraperSecret(config.scraperSecret);
        setConfigured(true);
      }
    });
  }, []);

  const handleSave = async () => {
    if (!scraperSecret.trim()) return;
    setSaving(true);
    await saveSyncConfig({
      supabaseUrl: supabaseUrl.trim().replace(/\/+$/, "") || DEFAULT_SUPABASE_URL,
      scraperSecret: scraperSecret.trim(),
    });
    setSaving(false);
    setConfigured(true);
    onSaved("Sync settings saved!");
  };

  return (
    <div className="bg-surface-secondary border border-border-light rounded-card p-3 space-y-2.5">
      <div className="flex items-center gap-2">
        <KeyRound size={13} strokeWidth={2} className="text-brand-500" />
        <span className="text-xs font-semibold text-text">DUNITE Sync</span>
        <span
          className={`ml-auto text-2xs font-medium px-1.5 py-0.5 rounded-pill ${
            configured
              ? "bg-brand-50 text-brand-600"
              : "bg-surface-tertiary text-text-tertiary"
          }`}
        >
          {configured ? "Configured" : "Not set"}
        </span>
      </div>

      <div className="space-y-1">
        <label className="text-2xs font-medium text-text-secondary">
          Supabase URL
        </label>
        <input
          type="text"
          value={supabaseUrl}
          onChange={(e) => setSupabaseUrl(e.target.value)}
          placeholder={DEFAULT_SUPABASE_URL}
          className="w-full px-2.5 py-1.5 text-xs rounded-btn border border-border bg-surface text-text placeholder:text-text-tertiary focus:outline-none focus:border-brand-500"
        />
      </div>

      <div className="space-y-1">
        <label className="text-2xs font-medium text-text-secondary">
          Sync secret
        </label>
        <input
          type="password"
          value={scraperSecret}
          onChange={(e) => setScraperSecret(e.target.value)}
          placeholder="Paste the scraper secret"
          className="w-full px-2.5 py-1.5 text-xs rounded-btn border border-border bg-surface text-text placeholder:text-text-tertiary focus:outline-none focus:border-brand-500"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={!scraperSecret.trim() || saving}
        className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-btn text-xs font-semibold transition-all ${
          !scraperSecret.trim() || saving
            ? "bg-surface-tertiary text-text-tertiary cursor-not-allowed"
            : "bg-brand-500 text-white hover:bg-brand-600 cursor-pointer"
        }`}
      >
        <Save size={13} strokeWidth={2} />
        <span>{saving ? "Saving..." : "Save settings"}</span>
      </button>
    </div>
  );
}
