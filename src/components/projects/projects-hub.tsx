"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Fab } from "@/components/ui/fab";
import { SortableItem, SortableList } from "@/components/ui/sortable";
import { TabPill, TabPills } from "@/components/ui/tab-pills";
import { useStore } from "@/components/providers/store-provider";
import { usePrefs } from "@/components/providers/use-prefs";
import { HUB_TABS, type HubTab } from "@/lib/prefs";
import { hubPlaces, placeOf } from "@/lib/nav";
import { Overview } from "./overviews";
import { AtomsPanel } from "@/components/atoms/atoms-panel";
import { TimeboxPanel } from "@/components/timebox/timebox-panel";
import { ProjectDialog } from "./project-dialog";
import { ProjectRow } from "./project-row";
import { TodoPanel } from "./todo-panel";
import {
  filterProjects,
  sortProjects,
  PROJECT_FILTER_LABEL,
  PROJECT_SORT_LABEL,
  type ProjectFilter,
  type ProjectSort,
} from "@/lib/projects";

/*
 * Hub na `/` kreslí tři místa spodní lišty: Dnes (přehled a ToDo), Projekty
 * (seznam a Atomy) a Time box. Které místo a záložka je otevřená, říká
 * `?tab=`; rozdělení záložek do míst a jejich pořadí drží `lib/nav.ts`.
 */
type Tab = HubTab;

const HUB_SCROLL_KEY = "microwins:hub-scroll";

function isTab(value: string | null): value is Tab {
  return HUB_TABS.some((t) => t.id === value);
}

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
   * projektu vždycky vrátil na první místo - historie prohlížeče o rozkliknuté
   * záložce nic neví. `replace` proto, aby přepínání nezahltilo historii
   * a tlačítko Zpět vedlo rovnou z rozdělané práce ven.
   */
  const setTab = (next: Tab) => router.replace(`/?tab=${next}`, { scroll: false });

  const todoOn = addons.todo;
  const places = React.useMemo(() => hubPlaces(tabOrder, addons), [tabOrder, addons]);

  /*
   * Bez `?tab=` v adrese (studený start appky, klik na logo) se otevře
   * **první místo zleva** ve spodní liště, tedy to, které si uživatel přetáhl
   * na začátek. Adresa může ukazovat i na záložku, kterou vypnul addon - pak
   * se spadne na první zapnutou záložku téhož místa, nebo na první místo.
   */
  const requested = isTab(params.get("tab")) ? (params.get("tab") as Tab) : null;
  const entry =
    (requested && places.find((e) => e.place === placeOf(requested))) || places[0];
  const tab: Tab = requested && entry.tabs.includes(requested) ? requested : entry.tabs[0];

  const newProject = () => setDialogOpen(true);
  const noProjects = state.projects.length === 0;

  const emptyProjects = (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-base font-semibold">Zatím žádný projekt</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Projekt drží procenta, deadline a úkoly. Postup se zaznamenává den po dni, takže
          vznikne graf i deník změn.{todoOn ? " Na jednorázové věci je ToDo v Dnes." : ""}
        </p>
        <Button onClick={newProject}>
          <Plus /> Nový projekt
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="flex flex-col gap-5">
      {entry.place === "today" ? (
        /* ToDo a přehled jsou jedno místo; pořadí sekcí drží uložené pořadí záložek. */
        entry.tabs.map((t) =>
          t === "todo" ? (
            <section key={t} aria-label="ToDo" className="flex flex-col gap-3">
              <TodoPanel />
            </section>
          ) : (
            <section key={t} aria-label="Přehled">
              {noProjects ? emptyProjects : <Overview onNewProject={newProject} />}
            </section>
          ),
        )
      ) : entry.place === "timebox" ? (
        <TimeboxPanel />
      ) : (
        <>
          {/* Atomy jsou druhý pohled na tytéž projekty, ne další místo v liště. */}
          {entry.tabs.length > 1 ? (
            <TabPills active={tab}>
              {entry.tabs.map((t) => (
                <TabPill key={t} active={tab === t} onClick={() => setTab(t)}>
                  {t === "projects" ? "Seznam" : "Atomy"}
                </TabPill>
              ))}
            </TabPills>
          ) : null}
          {tab === "atoms" ? (
            <AtomsPanel />
          ) : noProjects ? (
            emptyProjects
          ) : (
            <ProjectsTab onNewProject={newProject} />
          )}
        </>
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
