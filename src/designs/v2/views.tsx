"use client";

import * as React from "react";
import { SyncDialogs } from "@/designs/v2/account/adopt-dialog";
import { AuthGate } from "@/designs/v2/account/login-screen";
import { AppShell } from "@/designs/v2/app-shell";
import { StatsPage } from "@/designs/v2/pages/stats-page";
import { TreePage } from "@/designs/v2/pages/tree-page";
import { ProjectAnalytics } from "@/designs/v2/projects/project-analytics";
import { ProjectDetail } from "@/designs/v2/projects/project-detail";
import { ProjectsHub } from "@/designs/v2/projects/projects-hub";
import { TaskAnalytics } from "@/designs/v2/projects/task-analytics";
import { TaskDetail } from "@/designs/v2/projects/task-detail";
import { ToastProvider } from "@/components/providers/toast-provider";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {/* Bez účtu se dál nejde - data žijí v databázi. */}
      <AuthGate>
        <AppShell>{children}</AppShell>
        <SyncDialogs />
      </AuthGate>
    </ToastProvider>
  );
}

export const views = {
  Frame,
  ProjectsHub,
  ProjectDetail,
  ProjectAnalytics,
  TaskDetail,
  TaskAnalytics,
  StatsPage,
  TreePage,
};
