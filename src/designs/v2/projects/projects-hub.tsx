"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { Button } from "@/designs/v2/ui/button";
import { Card, CardContent } from "@/designs/v2/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Fab } from "@/designs/v2/ui/fab";
import { SortableItem, SortableList } from "@/components/ui/sortable";
import { TabPill, TabPills } from "@/designs/v2/ui/tab-pills";
import { useStore } from "@/components/providers/store-provider";
import { usePrefs, setPrefs } from "@/components/providers/use-prefs";
import { ADDON_TAB, HUB_TABS, type HubTab } from "@/lib/prefs";
import { Overview } from "@/designs/v2/projects/overviews";
import { AtomsPanel } from "@/designs/v2/atoms/atoms-panel";
import { TimeboxPanel } from "@/designs/v2/timebox/timebox-panel";
import { ProjectDialog } from "@/designs/v2/projects/project-dialog";
import { ProjectRow } from "@/designs/v2/projects/project-row";
import { TodoPanel } from "@/designs/v2/projects/todo-panel";
import {
  filterProjects,
  sortProjects,
  PROJECT_FILTER_LABEL,
  PROJECT_SORT_LABEL,
  type ProjectFilter,
  type ProjectSort,
} from "@/lib/projects";

/*
 * Záložky nad projekty. „Úkoly" a „Dnes" ukazovaly stejná data potřetí
 * a počtvrté - úkoly jsou v projektu, dnešek v přehledu - a zmizely.
 *
 * Seznam i výchozí pořadí bydlí v `lib/prefs.ts`: uživatel si je přeskládá
 * přímo tady tažením a ToDo i Time box se dají vypnout jako addony. První
 * záložka zleva je zároveň ta, na které se appka otevírá - proto se pořadí
 * vyplatí brát vážně.
 */
type Tab = HubTab;

const HUB_SCROLL_KEY = "microwins:hub-scroll";

function isTab(value: string | null): value is Tab {
  return HUB_TABS.some((t) => t.id === value);
}

/** Záložky, které se obejdou bez jediného projektu. */
const STANDALONE_TABS: Tab[] = ["todo", "timebox", "atoms"];

export function ProjectsHub() {
  const { state } = useStore();
  const { addons, tabOrder } = usePrefs();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [dialogOpen, setDialogOpen] = React.useState(false);

  /*
   * Návrat z detailu projektu je `router.push`, ne `back` - hub se tak
   * přemountuje a scroll i filtry skočí nahoru. Pozici proto schovalíme do
   * sessionStorage při odchodu a po mountu vrátíme. Žije jen v rámci běžící
   * appky, takže studený start začíná nahoře.
   */
  React.useEffect(() => {
    const saved = sessionStorage.getItem(HUB_SCROLL_KEY);
    if (saved !== null) {
      // Delay slightly to ensure DOM is ready after React renders the list
      setTimeout(() => window.scrollTo(0, Number(saved)), 10);
    }

    let timeoutId: number;
    const onScroll = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        sessionStorage.setItem(HUB_SCROLL_KEY, String(window.scrollY));
      }, 50);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timeoutId);
    };
  }, []);

  /*
   * Záložka žije v adrese, ne ve stavu komponenty. Jinak by se návrat z detailu
   * projektu vždycky vrátil na Přehled - historie prohlížeče o rozkliknuté
   * záložce nic neví. `replace` proto, aby přepínání záložek nezahltilo
   * historii a tlačítko Zpět vedlo rovnou z rozdělané práce ven.
   */
  const setTab = (next: Tab) => router.replace(`/?tab=${next}`, { scroll: false });

  const todoOn = addons.todo;

  /* Vypnutý addon svoji záložku nemá. Pořadí drží nastavení, viditelnost addony
     - proto filtr až tady, ne v uloženém pořadí: zapnutím addonu se záložka
     vrátí přesně tam, kde byla. */
  const tabs = React.useMemo(
    () =>
      tabOrder
        .filter((id) => {
          const addon = (Object.keys(ADDON_TAB) as (keyof typeof ADDON_TAB)[]).find(
            (key) => ADDON_TAB[key] === id,
          );
          return addon === undefined || addons[addon];
        })
        .map((id) => ({ id, label: HUB_TABS.find((t) => t.id === id)?.label ?? id })),
    [tabOrder, addons],
  );

  /*
   * Bez `?tab=` v adrese (studený start appky, klik na logo, spodní lišta) se
   * otevře **první záložka zleva**, tedy ta, kterou si uživatel přetáhl na
   * začátek. Dřív o tom rozhodoval obsah (něco k odškrtnutí = ToDo), jenže
   * appka pak startovala pokaždé jinde a pořadí záložek nic neznamenalo.
   */
  const requested = isTab(params.get("tab")) ? (params.get("tab") as Tab) : (tabs[0]?.id ?? "overview");
  /* Adresa může ukazovat na záložku, která už není vidět (vypnutý addon,
     odkaz z dřívějška). Místo prázdné obrazovky se spadne na první viditelnou. */
  const tab: Tab = tabs.some((t) => t.id === requested)
    ? requested
    : (tabs[0]?.id ?? "overview");

  /* Na úzkém telefonu se lišta nevejde - otevřená záložka se do ní dotočí. */
  const strip = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const active = strip.current?.querySelector('[data-active="true"]')?.getBoundingClientRect();
    if (!strip.current || !active) return;
    const view = strip.current.getBoundingClientRect();
    strip.current.scrollBy({ left: active.left + active.width / 2 - view.left - view.width / 2 });
  }, [tab]);

  /* Prázdná výzva k založení projektu platí jen tam, kde jsou projekty vidět.
     Na ToDo ani v time boxu by zakryla obrazovku, se kterou projekty
     nemají nic společného; atomizér si prázdný stav vysvětluje sám. */
  const noProjects = state.projects.length === 0 && !STANDALONE_TABS.includes(tab);

  return (
    <div className="flex flex-col gap-5">
      {/* Záložek je s addony víc, než se vejde na šířku telefonu - lišta se
          proto posouvá do boku a přes okraje obrazovky, ať se v ní neztratí
          půlka poslední. */}
      <div ref={strip} className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <TabPills active={tab}>
          <SortableList
            axis="x"
            ids={tabs.map((t) => t.id)}
            onReorder={(ids) => {
              const hidden = tabOrder.filter((id) => !ids.includes(id));
              setPrefs({ tabOrder: [...ids, ...hidden] as HubTab[] });
            }}
            className="flex flex-1"
          >
            {tabs.map((t) => (
              <SortableItem key={t.id} id={t.id} className="flex flex-1 rounded-xl bg-transparent">
                <TabPill active={tab === t.id} onClick={() => setTab(t.id)}>
                  {t.label}
                </TabPill>
              </SortableItem>
            ))}
          </SortableList>
        </TabPills>
      </div>

      {noProjects ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm font-medium">Zatím žádný projekt</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Projekt drží procenta, deadline a úkoly. Postup se zaznamenává den po dni, takže
              vznikne graf i deník změn.{todoOn ? " Na jednorázové věci je vedle ToDo." : ""}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" onClick={() => setDialogOpen(true)}>
                <Plus /> Nový projekt
              </Button>
              {todoOn ? (
                <Button size="sm" variant="outline" onClick={() => setTab("todo")}>
                  Otevřít ToDo
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      ) : tab === "todo" ? (
        <TodoPanel />
      ) : tab === "timebox" ? (
        <TimeboxPanel />
      ) : tab === "atoms" ? (
        <AtomsPanel />
      ) : tab === "overview" ? (
        <Overview onNewProject={() => setDialogOpen(true)} />
      ) : (
        <ProjectsTab onNewProject={() => setDialogOpen(true)} />
      )}

      <ProjectDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}

// --- projekty ---------------------------------------------------------------

function ProjectsTab({ onNewProject }: { onNewProject: () => void }) {
  const { state, today, reorderProjects } = useStore();
  const [filter, setFilter] = React.useState<ProjectFilter>("all");
  const [sort, setSort] = React.useState<ProjectSort>("custom");

  const rows = React.useMemo(() => {
    const filtered = filterProjects(state, filter, today);
    return sortProjects(state, filtered, sort);
  }, [state, filter, sort, today]);

  /* Přetahovat jde jen ve vlastním pořadí - v ostatních řazeních by se
     puštěný řádek okamžitě vrátil tam, kam ho posílá abeceda nebo procenta. */
  const draggable = sort === "custom";

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value as ProjectFilter)}
          aria-label="Filtr projektů"
          className="bg-card"
        >
          {Object.entries(PROJECT_FILTER_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value as ProjectSort)}
          aria-label="Řazení projektů"
          className="bg-card"
        >
          {Object.entries(PROJECT_SORT_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <p className="text-sm text-muted-foreground">Nic neodpovídá filtru.</p>
            <Button size="sm" variant="outline" onClick={onNewProject}>
              <Plus /> Nový projekt
            </Button>
          </div>
        ) : (
          <SortableList
            ids={rows.map((p) => p.id)}
            onReorder={reorderProjects}
            disabled={!draggable}
            className="divide-y"
          >
            {rows.map((project) => (
              <SortableItem key={project.id} id={project.id}>
                <ProjectRow project={project} />
              </SortableItem>
            ))}
          </SortableList>
        )}
      </Card>

      {rows.length > 1 ? (
        <p className="px-1 text-xs text-muted-foreground">
          {draggable
            ? "Podrž a přetáhni pro jiné pořadí."
            : "Přetahovat jde ve vlastním pořadí - přepni řazení vlevo nahoře."}
        </p>
      ) : null}

      <Fab onClick={onNewProject} aria-label="Nový projekt">
        <Plus /> Nový projekt
      </Fab>
    </div>
  );
}
