"use client";

import * as React from "react";
import { SyncDialogs } from "@/designs/v1/account/adopt-dialog";
import { AuthGate } from "@/designs/v1/account/login-screen";
import { AppShell } from "@/designs/v1/app-shell";
import { StatsPage } from "@/designs/v1/pages/stats-page";
import { TreePage } from "@/designs/v1/pages/tree-page";
import { ProjectAnalytics } from "@/designs/v1/projects/project-analytics";
import { ProjectDetail } from "@/designs/v1/projects/project-detail";
import { ProjectsHub } from "@/designs/v1/projects/projects-hub";
import { TaskAnalytics } from "@/designs/v1/projects/task-analytics";
import { TaskDetail } from "@/designs/v1/projects/task-detail";
import { ToastProvider } from "@/designs/v1/providers/toast-provider";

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
