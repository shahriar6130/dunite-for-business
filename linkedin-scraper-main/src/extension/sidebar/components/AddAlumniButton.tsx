import React from "react";
import { motion } from "framer-motion";
import { UserPlus, Check, Loader2, CloudUpload } from "lucide-react";
import type { ProfileData } from "@/core/types";

interface AddAlumniButtonProps {
  profile: ProfileData | null;
  loading: boolean;
  isAdded: boolean;
  onAdd: () => void;
}

export function AddAlumniButton({
  profile,
  loading,
  isAdded,
  onAdd,
}: AddAlumniButtonProps) {
  const disabled = !profile || loading || isAdded;

  return (
    <motion.button
      onClick={onAdd}
      disabled={disabled}
      className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-btn text-sm font-semibold transition-all cursor-pointer ${isAdded
          ? "bg-success/10 text-success border border-success/20"
          : "bg-brand-500 text-white hover:bg-brand-600 hover:shadow-card"
        } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none`}
      whileHover={!disabled ? { scale: 1.01, y: -1 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin" />
      ) : isAdded ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        >
          <Check size={15} strokeWidth={2.5} />
        </motion.div>
      ) : (
        <UserPlus size={15} strokeWidth={2} />
      )}
      <span>{loading ? "Reading..." : isAdded ? "Added" : "Add Alumni"}</span>
    </motion.button>
  );
}

interface SyncToDuniteButtonProps {
  profile: ProfileData | null;
  loading: boolean;
  isSynced: boolean;
  onSync: () => void;
}

export function SyncToDuniteButton({
  profile,
  loading,
  isSynced,
  onSync,
}: SyncToDuniteButtonProps) {
  // Synced profiles stay clickable — re-syncing upserts the same row,
  // useful for refreshing data or backfilling photos.
  const disabled = !profile || loading;

  return (
    <motion.button
      onClick={onSync}
      disabled={disabled}
      title={isSynced ? "Already synced — click to sync again" : undefined}
      className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-btn text-sm font-semibold transition-all cursor-pointer ${isSynced
          ? "bg-success/10 text-success border border-success/20"
          : "bg-surface-secondary text-brand-500 border border-brand-500/20 hover:bg-brand-500/10 hover:shadow-card"
        } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none`}
      whileHover={!disabled ? { scale: 1.01, y: -1 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin" />
      ) : isSynced ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        >
          <Check size={15} strokeWidth={2.5} />
        </motion.div>
      ) : (
        <CloudUpload size={15} strokeWidth={2} />
      )}
      <span>{loading ? "Syncing..." : isSynced ? "Synced — sync again" : "Sync to DUNITE"}</span>
    </motion.button>
  );
}
