import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_WIDTH } from "@/extension/sidebar/lib/constants";
import { SidebarHeader } from "@/extension/sidebar/components/SidebarHeader";
import { ProfileCard } from "@/extension/sidebar/components/ProfileCard";
import { AddAlumniButton, SyncToDuniteButton } from "@/extension/sidebar/components/AddAlumniButton";
import { CollectionStats } from "@/extension/sidebar/components/CollectionStats";
import { AlumniList } from "@/extension/sidebar/components/AlumniList";
import { ExportCard } from "@/extension/sidebar/components/ExportCard";
import { RecentActivity } from "@/extension/sidebar/components/RecentActivity";
import { SyncSettings } from "@/extension/sidebar/components/SyncSettings";
import { Toast } from "@/extension/sidebar/components/Toast";
import { exportCSV, exportExcel } from "@/extension/sidebar/lib/utils";
import { syncProfileToDunite, isProfileSynced, markAsSynced } from "@/extension/sidebar/lib/syncService";
import type { useProfile } from "@/extension/sidebar/hooks/useProfile";
import type { useAlumni } from "@/extension/sidebar/hooks/useAlumni";

interface SidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
  profile: ReturnType<typeof useProfile>;
  alumni: ReturnType<typeof useAlumni>;
}

export function Sidebar({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
  profile,
  alumni,
}: SidebarProps) {
  const [toast, setToast] = React.useState<{
    message: string;
    type: "success" | "error" | "warning";
  } | null>(null);
  const [syncing, setSyncing] = React.useState(false);
  const [isSynced, setIsSynced] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);

  const showToast = (message: string, type: "success" | "error" | "warning" = "success") => {
    setToast({ message, type });
  };

  // Check if current profile is already synced when profile changes
  React.useEffect(() => {
    if (profile.profile) {
      isProfileSynced(profile.profile.profileLink).then(setIsSynced);
    } else {
      setIsSynced(false);
    }
  }, [profile.profile?.profileLink]);

  const handleAddAlumni = () => {
    if (!profile.profile) return;
    const success = alumni.addAlumni(profile.profile);
    if (success) {
      showToast(`${profile.profile.name} added!`, "success");
    } else {
      showToast("Already in collection", "warning");
    }
  };

  const handleSync = async () => {
    if (!profile.profile) return;
    setSyncing(true);
    try {
      const result = await syncProfileToDunite(profile.profile);
      if (result.success) {
        await markAsSynced(profile.profile.profileLink);
        setIsSynced(true);
        showToast(`${profile.profile.name} synced to DUNITE!`, "success");
      } else {
        showToast(result.error ?? "Sync failed", "error");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Sync failed", "error");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 right-0 h-screen bg-surface shadow-sidebar flex flex-col border-l border-border-light"
          style={{ width: isCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH }}
        >
          <SidebarHeader
            isCollapsed={isCollapsed}
            onClose={onClose}
            onToggleCollapse={onToggleCollapse}
            onToggleSettings={() => setShowSettings((v) => !v)}
          />

          {!isCollapsed && (
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Sync Settings */}
              {showSettings && (
                <div className="px-4 pt-3">
                  <SyncSettings
                    onSaved={(message) => {
                      showToast(message, "success");
                      setShowSettings(false);
                    }}
                  />
                </div>
              )}

              {/* Profile Section */}
              <div className="px-4 pt-3 pb-2">
                <ProfileCard
                  profile={profile.profile}
                  loading={profile.loading}
                  error={profile.error}
                  onRetry={profile.refetch}
                />
              </div>

              {/* Add Alumni CTA */}
              <div className="px-4 pb-3 space-y-2">
                <AddAlumniButton
                  profile={profile.profile}
                  loading={profile.loading}
                  isAdded={
                    profile.profile
                      ? alumni.isAdded(profile.profile.profileLink)
                      : false
                  }
                  onAdd={handleAddAlumni}
                />
                <SyncToDuniteButton
                  profile={profile.profile}
                  loading={syncing}
                  isSynced={isSynced}
                  onSync={handleSync}
                />
              </div>

              {/* Stats */}
              <div className="px-4 pb-3">
                <CollectionStats
                  totalCount={alumni.totalCount}
                  todayCount={alumni.todayCount}
                />
              </div>

              {/* Alumni List */}
              <div className="flex-1 overflow-hidden flex flex-col px-4">
                <AlumniList
                  alumni={alumni.alumni}
                  searchAlumni={alumni.searchAlumni}
                  removeAlumni={alumni.removeAlumni}
                />
              </div>

              {/* Export */}
              <div className="px-4 py-3 border-t border-border-light">
                <ExportCard
                  count={alumni.totalCount}
                  onExportCSV={() => {
                    exportCSV(alumni.alumni);
                    showToast("CSV exported!", "success");
                  }}
                  onExportExcel={() => {
                    exportExcel(alumni.alumni);
                    showToast("Excel exported!", "success");
                  }}
                />
              </div>

              {/* Recent Activity */}
              <div className="px-4 pb-3">
                <RecentActivity alumni={alumni.alumni.slice(0, 3)} />
              </div>
            </div>
          )}

          {/* Toast */}
          {toast && (
            <Toast
              message={toast.message}
              type={toast.type}
              onDismiss={() => setToast(null)}
            />
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
