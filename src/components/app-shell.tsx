"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  Flame,
  FolderKanban,
  ListTree,
  Settings,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SortableItem, SortableList } from "@/components/ui/sortable";
import { SettingsDialog } from "@/components/settings-dialog";
import { useStore } from "@/components/providers/store-provider";
import { setPrefs, usePrefs } from "@/components/providers/use-prefs";
import { useTrackNavigation } from "@/components/providers/use-app-back";
import { useSwipeNav } from "@/components/providers/use-swipe-nav";
import { applyAccent, HUB_TABS, type HubTab } from "@/lib/prefs";
import { hubPlaces, PLACE_LABEL, placeOf, reorderPlaces, type HubPlace } from "@/lib/nav";
import { markBootSucceeded, startAutoUpdate } from "@/lib/live-update";
import { hideSplash, isNative, registerBackButton, syncStatusBar } from "@/lib/native";
import { closeTopLayer } from "@/components/ui/back-stack";
import { useCalendarWriter } from "@/components/timebox/use-calendar-writer";
import { dayName, dayOfMonth, monthGenitive } from "@/lib/date";
import { streaks } from "@/lib/stats";
import { cn, plural } from "@/lib/utils";
import { logoImage } from "@/lib/logo-image";

type PlaceId = HubPlace | "tree" | "stats";

interface NavItem {
  id: PlaceId;
  href: string;
  label: string;
  icon: LucideIcon;
}

const PLACE_ICON: Record<HubPlace, LucideIcon> = {
  today: Sun,
  projects: FolderKanban,
  timebox: CalendarClock,
};

/** Strom a Analýza nejsou záložky hubu, stojí v liště vždy na konci. */
const PAGES: NavItem[] = [
  { id: "tree", href: "/tree", label: "Strom", icon: ListTree },
  { id: "stats", href: "/stats", label: "Analýza", icon: BarChart3 },
];

const ROOT_PATHS = ["/", "/tree", "/stats"];

/** Statický export přidává lomítko na konec ("/tree/"), porovnává se bez něj. */
function normalizePath(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function isHubTab(value: string | null): value is HubTab {
  return HUB_TABS.some((t) => t.id === value);
}

/** Jedna navigace pro celou appku: místa hubu v uloženém pořadí, pak Strom a Analýza. */
function useNavItems(): { items: NavItem[]; hubCount: number; active: PlaceId | null } {
  const pathname = normalizePath(usePathname());
  const params = useSearchParams();
  const { addons, tabOrder } = usePrefs();

  const places = React.useMemo(() => hubPlaces(tabOrder, addons), [tabOrder, addons]);
  const items: NavItem[] = [
    ...places.map((e) => ({
      id: e.place,
      href: `/?tab=${e.tabs[0]}`,
      label: PLACE_LABEL[e.place],
      icon: PLACE_ICON[e.place],
    })),
    ...PAGES,
  ];

  let active: PlaceId | null = null;
  if (pathname === "/") {
    // Stejně jako hub: záložka vypnutá addonem spadne na první místo.
    const tab = params.get("tab");
    const place = isHubTab(tab) ? placeOf(tab) : null;
    active = places.find((e) => e.place === place)?.place ?? places[0]?.place ?? null;
  } else if (pathname.startsWith("/projects") || pathname.startsWith("/tasks")) {
    active = "projects";
  } else {
    active = PAGES.find((p) => pathname === p.href || pathname.startsWith(`${p.href}/`))?.id ?? null;
  }

  return { items, hubCount: places.length, active };
}

function StreakBadge() {
  const { state, today, hydrated } = useStore();
  const info = React.useMemo(() => streaks(state, today), [state, today]);

  if (!hydrated || info.current === 0) return null;

  return (
    <Badge
      variant={info.todayDone ? "win" : "outline"}
      title={info.todayDone ? "Dnešek už máš zapsaný" : "Dnes ještě žádný microwin"}
      className="tabular h-8 px-2.5 text-sm"
    >
      <Flame className={cn("size-4", info.todayDone ? "text-win" : "text-muted-foreground")} />
      {info.current} {plural(info.current, "den", "dny", "dní")}
    </Badge>
  );
}

/**
 * Nativní chování appky: schování splash screenu po prvním vykreslení
 * a hardwarové tlačítko Zpět. V prohlížeči se nic z toho nespustí.
 */
function useNativeShell() {
  const pathname = usePathname();
  const router = useRouter();
  const atRoot = React.useRef(true);
  atRoot.current = ROOT_PATHS.includes(normalizePath(pathname));

  React.useEffect(() => {
    void hideSplash();
    // Stavová lišta musí sednout na téma z localStorage (nastavuje ho skript
    // v layoutu ještě před prvním paintem). Přepínač v hlavičce už není,
    // takže se o to při startu nikdo jiný nepostará.
    void syncStatusBar(document.documentElement.classList.contains("dark"));
    // Doběhli jsme až sem, takže tenhle balík umí naběhnout - značka o
    // rozjetém startu může pryč, jinak by ho příští spuštění vrátilo zpět.
    markBootSucceeded();
    return startAutoUpdate();
  }, []);

  React.useEffect(() => {
    let cleanup = () => {};
    void registerBackButton(() => {
      // Otevřený spodní panel zavře Zpět jako první - tak to dělá každá
      // Android appka, a jinak by se pod ním odešlo z obrazovky.
      if (closeTopLayer()) return true;
      // Uvnitř detailu se vrátíme, na hlavním místě necháme systém appku zavřít.
      if (atRoot.current) return false;
      router.back();
      return true;
    }).then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, [router]);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { accent } = usePrefs();
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [native, setNative] = React.useState(false);

  useNativeShell();
  useCalendarWriter();
  useTrackNavigation();
  React.useEffect(() => setNative(isNative()), []);
  // Skript v hlavičce barvu nasadí před prvním paintem; tohle ji drží
  // v souladu i po přepnutí v Nastavení a po načtení zálohy.
  React.useEffect(() => applyAccent(accent), [accent]);

  return (
    <div className={cn("flex min-h-screen flex-col", native && "select-none")}>
      <header className="mw-safe-top mw-safe-x sticky top-0 z-40 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center gap-3 px-4">
          {/* Místo se čte z adresy, a `useSearchParams` chce kvůli statickému exportu Suspense. */}
          <React.Suspense fallback={<span className="flex-1" />}>
            <HeaderTitle />
          </React.Suspense>

          <div className="ml-auto flex items-center gap-1">
            <StreakBadge />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Nastavení"
              title="Nastavení"
              onClick={() => setSettingsOpen(true)}
              className="size-10"
            >
              <Settings className="size-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* pt-2, ne py-2: spodní odsazení řeší mw-pad-nav a py by ho přebilo. */}
      {/* pan-y: jinak si vodorovný tah vezme prohlížeč, pošle pointercancel a přejetí mezi místy se nikdy nedokončí. */}
      <main className="mw-pad-nav mx-auto w-full max-w-4xl flex-1 px-4 pt-2 [touch-action:pan-y_pinch-zoom]">
        {children}
      </main>

      <React.Suspense fallback={null}>
        <BottomNav />
      </React.Suspense>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}

/**
 * Název místa místo jména appky: na hlavním místě je to nadpis stránky,
 * v detailu projektu nebo úkolu jen tichá cesta zpátky, nadpis má detail sám.
 * Na širokém okně tu bydlí i navigace, spodní lišta tam není.
 */
function HeaderTitle() {
  const { headerLogo } = usePrefs();
  const { today } = useStore();
  const pathname = normalizePath(usePathname());
  const { items, active } = useNavItems();
  const atRoot = ROOT_PATHS.includes(pathname);
  const current = items.find((i) => i.id === active);

  /*
   * Přejíždění mezi místy platí jen na hlavních místech - v detailu projektu
   * nebo úkolu by odvedlo od rozdělané práce a v úkolu si vodorovný tah bere
   * posuvník hodnoty.
   */
  useSwipeNav(
    items.map((i) => i.href),
    atRoot && current ? current.href : "",
  );

  return (
    <>
      {headerLogo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoImage} alt="MicroWins" className="size-8 shrink-0 object-contain" />
      ) : null}
      {atRoot ? (
        <div className="min-w-0 sm:hidden">
          <h1 className="truncate text-2xl font-semibold tracking-tight">
            {current?.label ?? "MicroWins"}
          </h1>
          {/* Denní appka: který den to je, se nemá hledat jinde. */}
          {active === "today" ? (
            <p className="-mt-0.5 text-xs text-muted-foreground">
              {dayName(today)} {dayOfMonth(today)}. {monthGenitive(today)}
            </p>
          ) : null}
        </div>
      ) : (
        <span className="truncate text-base font-semibold text-muted-foreground sm:hidden">
          {current?.label ?? "MicroWins"}
        </span>
      )}

      <nav className="hidden items-center gap-1 sm:flex" aria-label="Hlavní navigace">
        {items.map(({ id, href, label, icon: Icon }) => (
          <Link
            key={id}
            href={href}
            aria-current={id === active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors",
              id === active
                ? "bg-segment text-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

const HUB_FLEX = ["", "flex-[1]", "flex-[2]", "flex-[3]"];

/**
 * Spodní lišta - jediná navigace appky. Místa hubu jdou podržením
 * přeskládat (první zleva se otevírá po spuštění), Strom a Analýza stojí
 * na konci napevno.
 */
function BottomNav() {
  const { tabOrder } = usePrefs();
  const { items, hubCount, active } = useNavItems();
  const index = items.findIndex((i) => i.id === active);
  const hub = items.slice(0, hubCount);

  return (
    <nav
      aria-label="Hlavní navigace"
      className="mw-tabbar mw-safe-bottom mw-safe-x fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur sm:hidden"
    >
      <div className="relative mx-auto flex w-full max-w-4xl">
        {index >= 0 ? (
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 flex justify-center pt-3 transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={{ width: `${100 / items.length}%`, transform: `translateX(${index * 100}%)` }}
          >
            <span className="mw-nav-pill h-8 w-14 rounded-full bg-segment" />
          </span>
        ) : null}
        <SortableList
          axis="x"
          ids={hub.map((i) => i.id)}
          onReorder={(ids) => setPrefs({ tabOrder: reorderPlaces(tabOrder, ids as HubPlace[]) })}
          className={cn("flex", HUB_FLEX[hubCount])}
        >
          {hub.map((item) => (
            <SortableItem key={item.id} id={item.id} className="flex flex-1 bg-transparent">
              <NavLink item={item} active={item.id === active} />
            </SortableItem>
          ))}
        </SortableList>
        {items.slice(hubCount).map((item) => (
          <NavLink key={item.id} item={item} active={item.id === active} />
        ))}
      </div>
    </nav>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-[4.25rem] flex-1 flex-col items-center gap-1.5 pt-4 text-xs font-medium leading-none transition-colors",
        active ? "font-semibold text-foreground" : "text-muted-foreground",
      )}
    >
      <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
      {item.label}
    </Link>
  );
}
