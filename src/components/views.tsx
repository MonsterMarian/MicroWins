"use client";

import * as React from "react";
import { SyncDialogs } from "@/components/account/adopt-dialog";
import { AuthGate } from "@/components/account/login-screen";
import { AppShell } from "@/components/app-shell";
import { StatsPage } from "@/components/pages/stats-page";
import { TreePage } from "@/components/pages/tree-page";
import { ProjectAnalytics } from "@/components/projects/project-analytics";
import { ProjectDetail } from "@/components/projects/project-detail";
import { ProjectsHub } from "@/components/projects/projects-hub";
import { TaskAnalytics } from "@/components/projects/task-analytics";
import { TaskDetail } from "@/components/projects/task-detail";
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
