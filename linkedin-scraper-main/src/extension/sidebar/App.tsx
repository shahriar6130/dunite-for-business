import React from "react";
import { useSidebar } from "@/extension/sidebar/hooks/useSidebar";
import { useAlumni } from "@/extension/sidebar/hooks/useAlumni";
import { useProfile } from "@/extension/sidebar/hooks/useProfile";
import { LauncherButton } from "@/extension/sidebar/components/LauncherButton";
import { Sidebar } from "@/extension/sidebar/components/Sidebar";

export default function App() {
  const sidebar = useSidebar();
  const alumni = useAlumni();
  const profile = useProfile();

  return (
    <>
      <LauncherButton
        count={alumni.totalCount}
        isOpen={sidebar.isOpen}
        onClick={sidebar.toggle}
      />
      <Sidebar
        isOpen={sidebar.isOpen}
        isCollapsed={sidebar.isCollapsed}
        onClose={sidebar.close}
        onToggleCollapse={sidebar.toggleCollapse}
        profile={profile}
        alumni={alumni}
      />
    </>
  );
}
