"use client";

import * as React from "react";
import { views as v3 } from "@/components/views";
import { getDesign, subscribeDesign, type DesignId } from "@/lib/design";
import { views as v1 } from "./v1/views";
import { views as v2 } from "./v2/views";

/*
 * Napevno, ne přes `import()`: donačítaný kus JS na telefonu umí tiše viset
 * (viz `lib/live-update.ts`). Data, účet a nastavení mají vzhledy společné.
 */
/* v4 má obrazovky v3, liší se jen barvami v globals.css. */
const VIEWS: Record<DesignId, typeof v3> = { v1, v2, v3, v4: v3 };

const ViewsContext = React.createContext<typeof v3 | null>(null);

/** Obrazovky právě vybraného vzhledu. */
export function useViews(): typeof v3 {
  const views = React.useContext(ViewsContext);
  if (!views) throw new Error("useViews mimo DesignRoot");
  return views;
}

export function DesignRoot({ children }: { children: React.ReactNode }) {
  // Prerender vzhled nezná; kreslit výchozí by při startu probliklo.
  const design = React.useSyncExternalStore(subscribeDesign, getDesign, () => null);
  if (!design) return null;

  const views = VIEWS[design];
  return (
    <ViewsContext.Provider value={views}>
      <views.Frame>{children}</views.Frame>
    </ViewsContext.Provider>
  );
}
