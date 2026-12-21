"use client";

import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderPlus,
  Gauge,
  ListTree,
  MoreHorizontal,
  Pencil,
  Plus,
  Settings2,
  Square,
  Star,
  Trash2,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Burst } from "@/components/ui/burst";
import { Dialog } from "@/components/ui/dialog";
import { HoldButton } from "@/components/ui/hold-button";
import { EntityIcon } from "@/components/ui/icon-picker";
import { SortableItem, SortableList } from "@/components/ui/sortable";
import { Field, Select } from "@/components/ui/input";
import { useStore } from "@/components/providers/store-provider";
import { useToast } from "@/components/providers/toast-provider";
import { EntryDialog } from "./entry-dialog";
import { CheckEntries, MetricEntries, OnceDetail } from "./metric-entries";
import { NodeDialog, type NodeDialogState } from "./node-dialog";
import { moveTargets } from "@/lib/actions";
import { formatDate } from "@/lib/date";
import { tapFeedback, winFeedback } from "@/lib/native";
import {
  childrenOf,
  liveChildrenOf,
  microwinsInSubtree,
  nodeById,
  onceEntry,
  pathOf,
  subtreeIds,
  summarizeFlag,
  summarizeMetric,
} from "@/lib/domain";
import type { TreeNode } from "@/lib/types";
import { cn, formatCompact, plural } from "@/lib/utils";
import { usePrefs } from "@/components/providers/use-prefs";
import { todayISO } from "@/lib/date";

/**
 * Strom úspěchů.
 *
 * Do složek se vchází, nerozbalují se - jinak se v tom s pár desítkami winů
 * nedá vyznat. Vidět je vždy jen obsah jedné složky; co je pod podsložkami,
 * je vidět až po vstupu do nich. Rozbalují se jen samotné winy (jejich
 * záznamy), protože ty už další úroveň nemají.
 */
export function TreeView() {
  const { state, deleteNode, reorderNodes, moveNode } = useStore();
  /** Otevřená složka; null = kořen. */
  const [folderId, setFolderId] = React.useState<string | null>(null);
  /** Rozbalené winy (ne složky) - záznamy pod řádkem. */
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const [entryFor, setEntryFor] = React.useState<TreeNode | null>(null);
  const [nodeRequest, setNodeRequest] = React.useState<NodeDialogState | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<TreeNode | null>(null);
  const [menuFor, setMenuFor] = React.useState<TreeNode | null>(null);
  const [settingsFor, setSettingsFor] = React.useState<TreeNode | null>(null);
  /** Archiv se ukazuje pod obsahem složky, a jen když si o něj člověk řekne. */
  const [showArchived, setShowArchived] = React.useState(false);

  const closeMenu = React.useCallback(() => setMenuFor(null), []);

  const trail = folderId ? pathOf(state.nodes, folderId) : [];

  // Otevřenou složku mohl smazat dialog uvnitř ní - pak by obrazovka zůstala
  // v neexistující cestě.
  React.useEffect(() => {
    if (folderId && !nodeById(state.nodes, folderId)) setFolderId(null);
  }, [folderId, state.nodes]);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const items = liveChildrenOf(state.nodes, folderId);
  const archived = childrenOf(state.nodes, folderId).filter((n) => n.archivedAt);
  const isRoot = folderId === null;

  // Prázdný archiv nemá co ukazovat - po vrácení poslední položky se panel
  // zavře sám, ať po sobě nezůstane prázdná lišta.
  React.useEffect(() => {
    if (archived.length === 0 && showArchived) setShowArchived(false);
  }, [archived.length, showArchived]);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold tracking-tight">Strom úspěchů</h2>

      <Card className="overflow-hidden p-0">
        <FolderBar
          trail={trail}
          archivedCount={archived.length}
          showArchived={showArchived}
          onToggleArchived={() => setShowArchived((v) => !v)}
          onOpen={setFolderId}
          onAddFolder={() => setNodeRequest({ kind: "category", parentId: folderId })}
          onAddWin={() => setNodeRequest({ kind: "metric", parentId: folderId })}
        />

        {items.length === 0 ? (
          <EmptyFolder
            isRoot={isRoot}
            onAddFolder={() => setNodeRequest({ kind: "category", parentId: folderId })}
            onAddWin={() => setNodeRequest({ kind: "metric", parentId: folderId })}
          />
        ) : (
          <SortableList
            ids={items.map((i) => i.id)}
            onReorder={reorderNodes}
            className="p-1.5 flex flex-col gap-0.5"
          >
            {items.map((node) => (
              <SortableItem key={node.id} id={node.id}>
                {node.kind === "category" ? (
                  <FolderRow
                    node={node}
                    onOpen={setFolderId}
                    onMenu={setMenuFor}
                  />
                ) : (
                  <WinRow
                    node={node}
                    open={expanded.has(node.id)}
                    onToggle={toggle}
                    onAddEntry={setEntryFor}
                    onMenu={setMenuFor}
                  />
                )}
              </SortableItem>
            ))}
          </SortableList>
        )}

        {showArchived && archived.length > 0 ? (
          <ArchivedSection nodes={archived} onDelete={setPendingDelete} />
        ) : null}
      </Card>

      <EntryDialog
        metric={entryFor}
        open={entryFor !== null}
        onOpenChange={(open) => !open && setEntryFor(null)}
      />
      <NodeDialog request={nodeRequest} onOpenChange={(open) => !open && setNodeRequest(null)} />

      <NodeMenu
        node={menuFor}
        onClose={closeMenu}
        onEdit={(node) => setNodeRequest({ kind: node.kind, parentId: node.parentId, node })}
        onSettings={setSettingsFor}
        onDelete={setPendingDelete}
      />

      {settingsFor ? (
        <FolderSettingsDialog node={settingsFor} onClose={() => setSettingsFor(null)} />
      ) : null}

      {pendingDelete ? (
        <DeleteDialog
          node={pendingDelete}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            deleteNode(pendingDelete.id);
            setPendingDelete(null);
          }}
        />
      ) : null}
    </section>
  );
}

/**
 * Lišta složky: cesta zpět a obě zakládací tlačítka. Je v každé složce, takže
 * se nová složka i nový win dají založit rovnou tam, kde stojím.
 */
function FolderBar({
  trail,
  archivedCount,
  showArchived,
  onToggleArchived,
  onOpen,
  onAddFolder,
  onAddWin,
}: {
  trail: TreeNode[];
  archivedCount: number;
  showArchived: boolean;
  onToggleArchived: () => void;
  onOpen: (id: string | null) => void;
  onAddFolder: () => void;
  onAddWin: () => void;
}) {
  const parent = trail.length > 1 ? trail[trail.length - 2].id : null;

  return (
    <div className="flex items-center gap-1 border-b bg-muted/30 px-1.5 py-1.5">
      {trail.length > 0 ? (
        <IconAction label="O úroveň výš" onClick={() => onOpen(parent)}>
          <ArrowLeft />
        </IconAction>
      ) : (
        <span className="grid size-11 shrink-0 place-items-center text-muted-foreground">
          <ListTree className="size-4" />
        </span>
      )}

      {/* Dlouhá cesta se v úzkém okně odscrolluje, nesmí rozhodit lištu. */}
      <nav
        aria-label="Cesta ve stromu"
        className="scroll-quiet flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto whitespace-nowrap text-sm"
      >
        <Crumb label="Vše" active={trail.length === 0} onClick={() => onOpen(null)} />
        {trail.map((node, i) => (
          <React.Fragment key={node.id}>
            <ChevronRight className="size-3 shrink-0 text-muted-foreground/60" />
            <Crumb
              label={node.name}
              active={i === trail.length - 1}
              onClick={() => onOpen(node.id)}
            />
          </React.Fragment>
        ))}
      </nav>

      {/* Ve složce bez archivu tlačítko není: prázdný přepínač by jen mátl
          a lišta je na telefonu úzká. */}
      {archivedCount > 0 ? (
        <button
          type="button"
          onClick={onToggleArchived}
          aria-pressed={showArchived}
          aria-label={showArchived ? "Skrýt archiv" : `Ukázat archiv (${archivedCount})`}
          title={showArchived ? "Skrýt archiv" : "Ukázat archiv"}
          className={cn(
            "flex h-7 shrink-0 items-center gap-1 rounded-md px-1.5 text-xs transition-colors",
            showArchived
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <Archive className="size-4" />
          <span className="tabular">{archivedCount}</span>
        </button>
      ) : null}

      <IconAction label="Nová složka" onClick={onAddFolder}>
        <FolderPlus />
      </IconAction>
      <Button size="icon" variant="secondary" className="size-11" aria-label="Nový win" title="Nový win" onClick={onAddWin}>
        <Plus />
      </Button>
    </div>
  );
}

function Crumb({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      title={label}
      className={cn(
        // Cesta se odscrolluje, ale jedna dlouhá složka ji nesmí natáhnout přes celou lištu.
        "max-w-40 shrink-0 truncate rounded px-1.5 py-0.5 transition-colors",
        active
          ? "font-medium text-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function EmptyFolder({
  isRoot,
  onAddFolder,
  onAddWin,
}: {
  isRoot: boolean;
  onAddFolder: () => void;
  onAddWin: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <p className="text-sm font-medium">{isRoot ? "Zatím prázdno" : "Ve složce nic není"}</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        Založ složku (Business, Fitness) a pod ni win: číselný (
        <span className="font-mono text-xs">X cold calls za den</span>), zaškrtávací (Ranní
        protažení) nebo jednorázový.
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onAddFolder}>
          <FolderPlus /> Nová složka
        </Button>
        <Button size="sm" onClick={onAddWin}>
          <Plus /> Nový win
        </Button>
      </div>
    </div>
  );
}

/**
 * Archiv složky: co je odložené, ale nesmazané.
 *
 * Řádky jsou schválně hluché - nedá se do nich vejít, rozbalit je ani do nich
 * zapsat. Archivovaná věc má právě dvě budoucnosti: vrátit se, nebo zmizet.
 * Data z ní zůstávají ve statistikách tak jako tak.
 */
function ArchivedSection({
  nodes,
  onDelete,
}: {
  nodes: TreeNode[];
  onDelete: (node: TreeNode) => void;
}) {
  const { state, setNodeArchived } = useStore();
  const { toast } = useToast();

  return (
    <div className="border-t bg-muted/30 p-1.5">
      <p className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-muted-foreground">
        <Archive className="size-3.5" />
        Archiv · {nodes.length} {plural(nodes.length, "položka", "položky", "položek")}
      </p>

      <ul className="flex flex-col gap-0.5">
        {nodes.map((node) => {
          const wins = microwinsInSubtree(state, node.id);
          return (
            <li key={node.id}>
              <div className="flex items-center gap-2 rounded-md py-2 pl-2 pr-1.5">
                <span className="opacity-60">
                  {node.kind === "category" ? <FolderIcon node={node} /> : <KindIcon node={node} />}
                </span>

                <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                  <span className="min-w-0 truncate text-sm text-muted-foreground" title={node.name}>
                    {node.name}
                  </span>
                  {wins > 0 ? (
                    <span className="tabular shrink-0 text-xs text-muted-foreground/80">
                      {wins} {plural(wins, "microwin", "microwiny", "microwinů")} ve statistikách
                    </span>
                  ) : null}
                </span>

                <IconAction
                  label="Vrátit z archivu"
                  onClick={() => {
                    setNodeArchived(node.id, false);
                    toast({
                      tone: "info",
                      title: `Vráceno z archivu: ${node.name}`,
                      description: "Zase je ve stromu, kde bylo.",
                    });
                  }}
                >
                  <ArchiveRestore />
                </IconAction>
                <IconAction label="Smazat" onClick={() => onDelete(node)} destructive>
                  <Trash2 />
                </IconAction>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Vzácné akce řádku stromu za jedním tlačítkem, ať na každém řádku nestojí tři ikony. */
function NodeMenu({
  node,
  onClose,
  onEdit,
  onSettings,
  onDelete,
}: {
  node: TreeNode | null;
  onClose: () => void;
  onEdit: (node: TreeNode) => void;
  onSettings: (node: TreeNode) => void;
  onDelete: (node: TreeNode) => void;
}) {
  const actions = [
    { label: "Upravit", icon: Pencil, run: onEdit },
    { label: "Přesunout nebo archivovat", icon: Settings2, run: onSettings },
    { label: "Smazat", icon: Trash2, run: onDelete, destructive: true },
  ];

  return (
    <BottomSheet open={node !== null} onClose={onClose} title={node?.name ?? ""}>
      <div className="flex flex-col gap-1">
        {actions.map(({ label, icon: Icon, run, destructive }) => (
          <Button
            key={label}
            variant="ghost"
            className={cn("h-14 justify-start gap-3 px-3 text-base", destructive && "text-destructive")}
            onClick={() => {
              if (node) run(node);
              onClose();
            }}
          >
            <Icon className="size-5" /> {label}
          </Button>
        ))}
      </div>
    </BottomSheet>
  );
}

/** Řádek složky: levá část se dá klepnout a vejde se dovnitř. */
function FolderRow({
  node,
  onOpen,
  onMenu,
}: {
  node: TreeNode;
  onOpen: (id: string) => void;
  onMenu: (node: TreeNode) => void;
}) {
  const { state } = useStore();
  const { folderTrophy } = usePrefs();
  const wins = microwinsInSubtree(state, node.id);
  
  const today = todayISO();
  const hasWinToday = React.useMemo(() => {
    if (!folderTrophy || wins === 0) return false;
    const ids = new Set(subtreeIds(state.nodes, node.id));
    return state.microwins.some((m) => ids.has(m.metricId) && m.date === today);
  }, [state, node.id, folderTrophy, wins, today]);

  return (
    <li>
      <div className="flex items-center gap-1 overflow-hidden rounded-md pr-1.5 transition-colors hover:bg-accent/60">
        <button
          type="button"
          onClick={() => onOpen(node.id)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-3 pl-2.5 text-left"
        >
          <FolderIcon node={node} />
          {/* Na telefonu jde popis pod název - na jeden řádek se vedle tlačítek
              vejde tak sedm znaků a z názvu složky nezbude nic čitelného. */}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
            <span className="min-w-0 truncate text-sm font-medium">{node.name}</span>
            {/* Bez odznaku: rámeček kolem počtu dělal z každé složky vlastní
                krabičku a řádky se v seznamu ztrácely. Tlumený text sedí -
                je to údaj k názvu, ne stav, který si žádá pozornost. */}
            {wins > 0 ? (
              folderTrophy ? (
                <span className="flex items-center gap-1 shrink-0 text-xs text-muted-foreground">
                  <span className="tabular">{wins}</span>
                  <Trophy className={cn("size-3", hasWinToday ? "text-win fill-win/20" : "")} />
                </span>
              ) : (
                <span className="tabular shrink-0 text-xs text-muted-foreground">
                  {wins} {plural(wins, "microwin", "microwiny", "microwinů")}
                </span>
              )
            ) : null}
          </span>
        </button>

        <IconAction label={`Další možnosti: ${node.name}`} onClick={() => onMenu(node)}>
          <MoreHorizontal />
        </IconAction>
      </div>
    </li>
  );
}

/** Řádek winu: rozbaluje se na místě, hlavní akce je vpravo jako jeden znak. */
function WinRow({
  node,
  open,
  onToggle,
  onAddEntry,
  onMenu,
}: {
  node: TreeNode;
  open: boolean;
  onToggle: (id: string) => void;
  onAddEntry: (metric: TreeNode) => void;
  onMenu: (node: TreeNode) => void;
}) {
  const { state, today, toggleCheck } = useStore();
  const { toast } = useToast();
  const check = node.kind === "check" ? summarizeFlag(state, node, today) : null;

  const onCheck = () => {
    const res = toggleCheck(node.id);
    void (res.checked ? winFeedback() : tapFeedback());
    toast(
      res.checked
        ? { tone: "win", title: `Microwin! ${node.name}`, description: "Dnešek je odškrtnutý." }
        : { tone: "warn", title: "Odškrtnuto", description: `${node.name} - dnešní microwin padl.` },
    );
  };

  return (
    <li>
      <div className="flex items-center gap-1 rounded-xl pr-1.5 transition-colors hover:bg-accent/60">
        {/* Stejná stavba jako u složky: celá levá část je jedno tlačítko
            a šipka sedí na jeho konci. Rozdíl je jen v tom, co šipka dělá -
            u složky se jde dovnitř, tady se řádek rozbalí, což prozradí
            otočení o 90°. */}
        <button
          type="button"
          onClick={() => onToggle(node.id)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-3 pl-2.5 text-left"
        >
          <KindIcon node={node} />

          {/* Stejně jako u složek: na úzkém displeji patří odznaky pod název,
              jinak by z názvu winu zbylo pár písmen. */}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-1.5">
            <span className="min-w-0 truncate text-sm" title={node.name}>
              {node.name}
            </span>

            {node.kind === "metric" ? <MetricBadges node={node} /> : null}
            {node.kind === "check" && check ? <CheckBadges summary={check} /> : null}
            {node.kind === "once" ? <OnceBadge node={node} /> : null}
          </span>

          {/* Otočená šipka místo přeškálované: `rotate-90` se na ikoně
              neprojeví (spočtená rotace zůstane 0°), takže rozbalený stav
              kreslí rovnou druhá ikona. */}
          {open ? (
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          )}
        </button>

        <IconAction label={`Další možnosti: ${node.name}`} onClick={() => onMenu(node)}>
          <MoreHorizontal />
        </IconAction>

        {node.kind === "metric" ? (
          <Button
            size="icon"
            className="size-11 shrink-0"
            aria-label="Nový zápis"
            title="Nový zápis"
            onClick={() => onAddEntry(node)}
          >
            <Plus />
          </Button>
        ) : null}

        {node.kind === "check" && check ? (
          <Button
            size="icon"
            variant={check.doneToday ? "win" : "outline"}
            className="relative size-11 shrink-0"
            aria-pressed={check.doneToday}
            aria-label={check.doneToday ? "Odškrtnout dnešek" : "Zaškrtnout dnešek"}
            title={check.doneToday ? "Odškrtnout dnešek" : "Zaškrtnout dnešek"}
            onClick={onCheck}
          >
            {check.doneToday ? <Check className="mw-pop size-5" strokeWidth={3} /> : <Square />}
            <Burst done={check.doneToday} />
          </Button>
        ) : null}
      </div>

      {open ? (
        <div className="pb-2 pl-8 pr-2">
          {node.kind === "metric" ? <MetricEntries metric={node} /> : null}
          {node.kind === "check" ? <CheckEntries node={node} /> : null}
          {node.kind === "once" ? <OnceDetail node={node} /> : null}
        </div>
      ) : null}
    </li>
  );
}

/**
 * Ikona složky. Vlastní ikona se kreslí naplno, protože ji uživatel vybral
 * proto, aby šla poznat; složka bez ikony zůstává tlumeným `Folder` jako dřív,
 * takže se strom bez jediné vybrané ikony nezmění.
 */
function FolderIcon({ node }: { node: TreeNode }) {
  if (!node.icon) return <Folder className="size-4 shrink-0 text-muted-foreground" />;
  // `text-base` je kvůli emoji: to nemá vlastní velikost jako kreslená ikona
  // a v tenhle text-sm kontextu by vyšlo o dva pixely menší než sousedi.
  return <EntityIcon icon={node.icon} size="sm" className="shrink-0 text-base leading-none" />;
}

/* Stejná velikost jako složková ikona - jinak by se sloupec s ikonami mezi
   oběma typy řádků o dva pixely rozjel a šipky vpravo by nesouhlasily. */
function KindIcon({ node }: { node: TreeNode }) {
  if (node.kind === "metric") return <Gauge className="size-4 shrink-0 text-muted-foreground" />;
  if (node.kind === "check") return <Check className="size-4 shrink-0 text-muted-foreground" />;
  if (node.kind === "once") return <Star className="size-4 shrink-0 text-muted-foreground" />;
  return <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/50" />;
}

function MetricBadges({ node }: { node: TreeNode }) {
  const { state, today } = useStore();
  const summary = summarizeMetric(state, node, today);

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-1.5 sm:shrink-0">
      <Badge variant="outline" className="tabular max-w-full">
        {/* Pilulka zůstane na jednom řádku - dlouhá jednotka skončí "…", celá je v detailu. */}
        <span className="min-w-0 truncate">
          rekord {summary.record.value > 0 ? formatCompact(summary.record.value) : "—"}
          {summary.record.value > 0 && node.unit ? ` ${node.unit}` : ""}
        </span>
      </Badge>
      {summary.todayTotal > 0 ? (
        <Badge variant={summary.hasMicrowinToday ? "win" : "default"} className="tabular">
          {summary.hasMicrowinToday ? <Trophy /> : null}
          dnes {formatCompact(summary.todayTotal)}
        </Badge>
      ) : null}
    </span>
  );
}

function CheckBadges({ summary }: { summary: ReturnType<typeof summarizeFlag> }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <Badge variant="outline" className="tabular hidden sm:inline-flex">
        {summary.dayCount} {plural(summary.dayCount, "den", "dny", "dní")}
      </Badge>
      {summary.streak > 1 ? (
        <Badge variant="outline" className="tabular hidden sm:inline-flex">
          série {summary.streak}
        </Badge>
      ) : null}
      {summary.doneToday ? (
        <Badge variant="win">
          <Trophy /> dnes
        </Badge>
      ) : null}
    </span>
  );
}

function OnceBadge({ node }: { node: TreeNode }) {
  const { state } = useStore();
  const entry = onceEntry(state.entries, node.id);

  return (
    <span className="flex shrink-0 items-center">
      <Badge variant="outline" className="tabular">
        {entry ? formatDate(entry.date) : "bez data"}
      </Badge>
    </span>
  );
}

function IconAction({
  label,
  onClick,
  destructive,
  children,
}: {
  label: string;
  onClick: () => void;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "size-11 shrink-0 text-muted-foreground",
        destructive ? "hover:text-destructive" : "hover:text-foreground",
      )}
    >
      {children}
    </Button>
  );
}

/**
 * Nastavení složky. Zatím jen přesun - do vlastní podsložky to nejde, tím by
 * se strom zacyklil.
 */
function FolderSettingsDialog({ node, onClose }: { node: TreeNode; onClose: () => void }) {
  const { state, moveNode, setNodeArchived } = useStore();
  const { toast } = useToast();
  const [target, setTarget] = React.useState(node.parentId ?? "");

  const targets = React.useMemo(() => {
    return moveTargets(state, node.id)
      .map((n) => ({
        id: n.id,
        label: pathOf(state.nodes, n.id)
          .map((p) => p.name)
          .join(" / "),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, "cs"));
  }, [state, node.id]);

  const inside = childrenOf(state.nodes, node.id).length;
  const unchanged = (target || null) === node.parentId;

  const submit = () => {
    const to = target || null;
    moveNode(node.id, to);
    const name = to ? (nodeById(state.nodes, to)?.name ?? "") : "Vše";
    toast({ tone: "info", title: "Složka přesunuta", description: `${node.name} → ${name}` });
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Nastavení "${node.name}"`}
      description={node.kind === "category" ? "Přesun bere celý obsah složky včetně podsložek." : "Přesun objektu do jiné složky."}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Zrušit
          </Button>
          <Button disabled={unchanged} onClick={submit}>
            Přesunout
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field
          label="Umístit do složky"
          htmlFor="folder-target"
          hint={
            inside > 0
              ? `Pojede s ní ${inside} ${plural(inside, "položka", "položky", "položek")}.`
              : "Složka je prázdná."
          }
        >
          <FolderSelectTree
            nodes={state.nodes}
            validTargets={new Set(targets.map((t) => t.id))}
            value={target}
            onChange={setTarget}
          />
        </Field>

        {targets.length === 0 ? (
          <p className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
            Jiná složka, kam by šla přesunout, zatím není - vlastní podsložky to logicky
            nemůžou být.
          </p>
        ) : null}

        {/* Archivace vedle přesunu: obojí je "kam s tím", jen archiv je pryč
            ze stromu. Mazání zůstává v koši na řádku - to je nevratné. */}
        <div className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">
            {node.kind === "category"
              ? "Archivace schová složku i s obsahem. Záznamy a microwiny zůstanou ve statistikách - jen se s nimi přestane pracovat."
              : "Archivovaný win zmizí ze stromu a nedá se do něj zapisovat. Jeho záznamy a microwiny se dál počítají do statistik."}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              setNodeArchived(node.id, true);
              toast({
                tone: "info",
                title: `Archivováno: ${node.name}`,
                description: "Ze stromu je pryč, data zůstala ve statistikách.",
              });
              onClose();
            }}
          >
            <Archive /> Archivovat
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

function DeleteDialog({
  node,
  onCancel,
  onConfirm,
}: {
  node: TreeNode;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { state } = useStore();
  const ids = new Set(subtreeIds(state.nodes, node.id));
  const entries = state.entries.filter((e) => ids.has(e.metricId)).length;
  const wins = state.microwins.filter((m) => ids.has(m.metricId)).length;
  const nodes = ids.size - 1;

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Smazat "${node.name}"?`}
      description="Smazání je nevratné - záznamy i microwiny celého podstromu zmizí."
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Zrušit
          </Button>
          <HoldButton onConfirm={onConfirm}>
            <Trash2 /> Podržením smazat
          </HoldButton>
        </>
      }
    >
      <ul className="flex flex-col gap-1 rounded-lg border bg-muted/40 p-3 text-sm">
        <li>
          {nodes} {plural(nodes, "vnořený uzel", "vnořené uzly", "vnořených uzlů")}
        </li>
        <li>
          {entries} {plural(entries, "záznam", "záznamy", "záznamů")}
        </li>
        <li>
          {wins} {plural(wins, "microwin", "microwiny", "microwinů")}
        </li>
      </ul>
    </Dialog>
  );
}

function FolderSelectTree({
  nodes,
  validTargets,
  value,
  onChange,
}: {
  nodes: TreeNode[];
  validTargets: Set<string>;
  value: string;
  onChange: (id: string) => void;
}) {
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  
  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col rounded-md border border-input bg-background overflow-hidden max-h-[40vh] overflow-y-auto">
      <button
        type="button"
        onClick={() => onChange("")}
        className={cn(
          "flex items-center gap-2 px-3 py-2 text-sm transition-colors text-left",
          value === "" ? "bg-accent font-medium text-foreground" : "hover:bg-accent/50"
        )}
      >
        <ListTree className="size-4 shrink-0 text-muted-foreground" />
        Vše (kořen stromu)
      </button>
      <FolderSelectLevel
        parentId={null}
        nodes={nodes}
        validTargets={validTargets}
        value={value}
        onChange={onChange}
        expanded={expanded}
        onToggle={toggle}
        depth={0}
      />
    </div>
  );
}

function FolderSelectLevel({
  parentId,
  nodes,
  validTargets,
  value,
  onChange,
  expanded,
  onToggle,
  depth,
}: {
  parentId: string | null;
  nodes: TreeNode[];
  validTargets: Set<string>;
  value: string;
  onChange: (id: string) => void;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  depth: number;
}) {
  const children = childrenOf(nodes, parentId)
    .filter((n) => n.kind === "category" && validTargets.has(n.id));

  if (children.length === 0) return null;

  return (
    <div className="flex flex-col">
      {children.map((node) => {
        const isOpen = expanded.has(node.id);
        const isSelected = value === node.id;
        const hasValidChildren = childrenOf(nodes, node.id).some(
          (c) => c.kind === "category" && validTargets.has(c.id)
        );

        return (
          <React.Fragment key={node.id}>
            <div
              className={cn(
                "flex items-center gap-1 px-1 transition-colors text-left",
                isSelected ? "bg-accent text-foreground" : "hover:bg-accent/50"
              )}
            >
              {hasValidChildren ? (
                <button
                  type="button"
                  onClick={() => onToggle(node.id)}
                  className="p-1.5 shrink-0 text-muted-foreground hover:text-foreground"
                >
                  {isOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                </button>
              ) : (
                <div className="w-6.5 shrink-0" />
              )}
              
              <button
                type="button"
                onClick={() => onChange(node.id)}
                className={cn(
                  "flex flex-1 items-center gap-2 py-2 pr-2 text-sm min-w-0",
                  isSelected && "font-medium"
                )}
                style={{ paddingLeft: !hasValidChildren ? "0.375rem" : undefined }}
              >
                <FolderIcon node={node} />
                <span className="truncate">{node.name}</span>
              </button>
            </div>
            
            {isOpen && hasValidChildren && (
              <div className="flex flex-col border-l border-border/40" style={{ marginLeft: `${(depth + 1) * 1.5}rem` }}>
                <FolderSelectLevel
                  parentId={node.id}
                  nodes={nodes}
                  validTargets={validTargets}
                  value={value}
                  onChange={onChange}
                  expanded={expanded}
                  onToggle={onToggle}
                  depth={depth + 1}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
