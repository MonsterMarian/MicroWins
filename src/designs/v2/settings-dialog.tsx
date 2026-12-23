"use client";

import * as React from "react";
import {
  Camera,
  Loader2,
  LogIn,
  LogOut,
  Merge,
  Moon,
  RefreshCw,
  Sun,
  Trophy,
  UserRound,
} from "lucide-react";
import { Button } from "@/designs/v2/ui/button";
import { Dialog } from "@/designs/v2/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { usePrefs, setPrefs } from "@/components/providers/use-prefs";
import { useToast } from "@/components/providers/toast-provider";
import { useAccount } from "@/components/providers/use-account";
import { useSyncStatus } from "@/components/providers/use-sync";
import { ReloginDialog } from "@/designs/v2/account/login-screen";
import { avatarFromFile } from "@/lib/avatar";
import { signOut } from "@/lib/account";
import {
  progressLabel,
  progressPercent,
  reopenAdoption,
  SESSION_REVOKED,
  syncNow,
  type SyncStatus,
} from "@/lib/sync-runtime";
import { ProgressBar } from "@/designs/v2/ui/progress";
import { SwitchGroup, SwitchRow } from "@/designs/v2/ui/switch-row";
import { Chip, Choice } from "@/designs/v2/ui/choice";
import { TabPill, TabPills } from "@/designs/v2/ui/tab-pills";
import { ACCENTS, ADDONS, TODO_TTL_CHOICES, type Accent } from "@/lib/prefs";
import { timeboxRowCount } from "@/lib/timebox";
import {
  AI_PROVIDERS,
  DEFAULT_MODELS,
  DEFAULT_PROVIDER,
  getAiKey,
  getAiModel,
  getAiProvider,
  setAiKey,
  setAiModel,
  setAiProvider,
  type AiProvider,
} from "@/lib/ai";
import { Section } from "@/components/settings/section";
import { DueRulesSection } from "@/designs/v2/settings/due-rules-section";
import { CalendarSection } from "@/designs/v2/settings/calendar-section";
import { DesignChoice } from "@/components/settings/design-choice";
import { formatDuration } from "@/lib/todos";
import { logoImage } from "@/lib/logo-image";
import { getServerTheme, getTheme, setTheme, subscribeTheme } from "@/lib/theme";
import { cn, plural } from "@/lib/utils";

export function SettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [activeTab, setActiveTab] = React.useState<Tab>("main");

  React.useEffect(() => {
    if (!open) {
      setActiveTab("main");
    }
  }, [open]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Nastavení"
      description="Vzhled, data a chování appky."
      fullScreen
      /*
        Místo pod obsahem, ať se dá vytáhnout nahoru.
        Poslední přepínač sedí u dolní hrany přesně tam, kde má čtenář palec,
        kterým roluje - přečíst ho znamenalo dívat se pod vlastní ruku. S touhle
        rezervou se konec kterékoli záložky dá odrolovat do pohodlné výšky.
      */
      className="pb-[calc(33dvh+var(--mw-safe-bottom))]"
    >
      <div className="flex flex-col gap-6">
        <TabPills active={activeTab} inset>
          {TABS.map((tab) => (
            <TabPill key={tab.id} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </TabPill>
          ))}
        </TabPills>

        {activeTab === "main" ? (
          <div className="flex flex-col gap-8 animate-in-up">
            <AccountSection />
          </div>
        ) : activeTab === "appearance" ? (
          <div className="flex flex-col gap-8 animate-in-up">
            <Section title="Verze vzhledu" hint="Platí jen v tomhle zařízení, data jsou pořád stejná.">
              <DesignChoice />
            </Section>

            <Section title="Vzhled">
              <ThemeChoice />
              <SwitchGroup>
                <HeaderLogoChoice />
                <FolderTrophyChoice />
              </SwitchGroup>
            </Section>

            <Section title="Barva postupu" hint="Jantar u microwinů zůstává ve všech případech.">
              <AccentChoice />
            </Section>
          </div>
        ) : (
          <div className="flex flex-col gap-8 animate-in-up">
            <Section
              title="Addony"
              hint="Vypnutá část zmizí i se svou záložkou; data zůstanou. Appka se otevírá na první záložce zleva - pořadí si přetáhneš přímo v liště nad projekty."
            >
              <AddonChoice />
            </Section>

            <TimeboxHoursSection />
            <CalendarSection />
            <AiKeySection />
            <TodoExpirySection />
            <TodoDueSection />
            <TodoTimeboxLinkSection />
          </div>
        )}
      </div>
    </Dialog>
  );
}

function FolderTrophyChoice() {
  const { folderTrophy } = usePrefs();

  return (
    <SwitchRow
      on={folderTrophy}
      onToggle={() => setPrefs({ folderTrophy: !folderTrophy })}
      title="Poháry u složek"
      hint="Místo slova „microwinů“ je ikona poháru. Oranžově svítí, když ten den přibyl microwin."
      icon={<Trophy className={cn("size-5", folderTrophy ? "text-win" : "text-muted-foreground")} />}
    />
  );
}

type Tab = "main" | "appearance" | "addons";

const TABS: { id: Tab; label: string }[] = [
  { id: "main", label: "Hlavní" },
  { id: "appearance", label: "Vzhled" },
  { id: "addons", label: "Addony" },
];

/**
 * Účet. Nahoře v Nastavení - appka bez něj nejede, data žijí v databázi
 * a v telefonu je jejich kopie pro chvíle bez signálu.
 *
 * Odhlášení se neptá: nic nemaže, appka se vrátí na přihlášení a kopie dat
 * v telefonu zůstane účtu, kterému patří.
 */
function AccountSection() {
  const account = useAccount();
  const sync = useSyncStatus();
  const { toast } = useToast();
  const [relogin, setRelogin] = React.useState(false);
  const { avatar } = usePrefs();
  const signedIn = account.status === "signed-in";
  const revoked = signedIn && sync.message === SESSION_REVOKED;

  const line = signedIn ? syncLine(sync) : "Zjišťuju přihlášení…";

  return (
    <Section
      title="Účet"
      hint={
        signedIn
          ? "Mezi zařízeními se synchronizují data i nastavení appky. Klíč k AI zůstává jen v tomhle zařízení."
          : undefined
      }
    >
      <div className="overflow-hidden rounded-2xl bg-muted">
        <div className="flex items-center gap-3 px-4 py-3">
          <AvatarButton email={signedIn ? account.email : ""} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              {signedIn ? account.email || "Přihlášeno" : "Účet"}
            </span>
            <span
              className={cn(
                "block text-xs",
                signedIn && sync.phase === "error" ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {line}
            </span>
          </span>
        </div>

        {/* Průběh přenosu i tady - kdo se dívá do Nastavení, chce vidět, kolik zbývá. */}
        {signedIn && sync.progress && progressPercent(sync.progress) !== null ? (
          <div className="px-3 pb-2.5">
            <ProgressBar value={progressPercent(sync.progress) ?? 0} size="sm" quiet />
          </div>
        ) : null}

        {/* Stejná patička jako u addonů - akce, které se nedělají každý den. */}
        {signedIn ? (
          <div className="flex flex-wrap items-center gap-1 border-t px-1.5 py-1">
            {avatar ? (
              <Button
                variant="ghost"
                size="sm"
                className="order-last ml-auto h-10 px-3 text-muted-foreground"
                onClick={() => setPrefs({ avatar: null })}
              >
                Odebrat fotku
              </Button>
            ) : null}
            {sync.phase === "off" || sync.phase === "checking" ? null : revoked ? (
              <Button variant="ghost" size="sm" className="h-10 px-3" onClick={() => setRelogin(true)}>
                <LogIn className="size-3.5" /> Přihlásit
              </Button>
            ) : sync.phase === "needs-adoption" ? (
              <Button variant="ghost" size="sm" className="h-10 px-3" onClick={reopenAdoption}>
                <Merge className="size-3.5" /> Spojit data s účtem
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="h-10 px-3"
                disabled={sync.phase === "syncing"}
                onClick={() => void syncNow()}
              >
                <RefreshCw className={cn("size-3.5", sync.phase === "syncing" && "animate-spin")} />
                Synchronizovat
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-10 px-3"
              onClick={async () => {
                await signOut();
                toast({ tone: "info", title: "Odhlášeno" });
              }}
            >
              <LogOut /> Odhlásit
            </Button>
          </div>
        ) : null}
      </div>

      {account.status === "signed-in" ? (
        <ReloginDialog email={account.email} open={relogin} onOpenChange={setRelogin} />
      ) : null}
    </Section>
  );
}

/**
 * Kolečko účtu. Ťuknutím se nahraje profilová fotka - z galerie nebo rovnou
 * z foťáku (systémový výběr souboru nabídne obojí). Zmenší se na malý čtverec
 * a uloží do nastavení, takže ji uvidí každé zařízení s tímhle účtem.
 */
function AvatarButton({ email }: { email: string }) {
  const { avatar } = usePrefs();
  const { toast } = useToast();
  const input = React.useRef<HTMLInputElement>(null);
  const [busy, setBusy] = React.useState(false);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      setPrefs({ avatar: await avatarFromFile(file) });
    } catch (e) {
      toast({
        tone: "warn",
        title: "Fotku nejde použít",
        description: e instanceof Error ? e.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        aria-label={avatar ? "Změnit profilovou fotku" : "Nahrát profilovou fotku"}
        title={avatar ? "Změnit fotku" : "Nahrát fotku"}
        className="relative size-11 shrink-0 rounded-full"
      >
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URI, statický export
          <img src={avatar} alt="" className="size-11 rounded-full object-cover" />
        ) : (
          <span className="grid size-11 place-items-center rounded-full bg-foreground text-sm font-semibold text-background">
            {email ? email.slice(0, 1).toUpperCase() : <UserRound className="size-4" />}
          </span>
        )}
        <span className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full border bg-background text-foreground shadow">
          {busy ? <Loader2 className="size-3 animate-spin" /> : <Camera className="size-3" />}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          void pick(file);
        }}
      />
    </>
  );
}

/** Jedna věta o tom, jak na tom synchronizace je. */
function syncLine(sync: SyncStatus): string {
  const waiting =
    sync.pending > 0
      ? ` · ${sync.pending} ${plural(sync.pending, "změna čeká", "změny čekají", "změn čeká")}`
      : "";
  switch (sync.phase) {
    case "checking":
      return sync.progress ? progressLabel(sync.progress) : "Zjišťuju, co je v účtu…";
    case "needs-adoption":
      return "Data z tohohle zařízení ještě nejsou v účtu.";
    case "syncing":
      return sync.progress ? progressLabel(sync.progress) : "Synchronizuju…";
    case "offline":
      return `Bez připojení - změny odejdou později${waiting}`;
    case "error":
      return sync.message ?? "Synchronizace se nepovedla.";
    case "idle":
      return sync.lastSyncAt
        ? `Synchronizováno v ${new Date(sync.lastSyncAt).toLocaleTimeString("cs-CZ", {
            hour: "2-digit",
            minute: "2-digit",
          })}${waiting}`
        : `Synchronizace zapnutá${waiting}`;
    default:
      return "Připojuju…";
  }
}

/** Addony - vypínače částí appky. Data vypnutého addonu v účtu zůstávají. */
function AddonChoice() {
  const { addons } = usePrefs();

  return (
    <SwitchGroup>
      {ADDONS.map((addon) => (
        <SwitchRow
          key={addon.id}
          on={addons[addon.id]}
          onToggle={() => setPrefs({ addons: { ...addons, [addon.id]: !addons[addon.id] } })}
          title={addon.label}
          hint={addon.hint}
        />
      ))}
    </SwitchGroup>
  );
}

/**
 * Rozsah mřížky time boxu.
 *
 * Výchozích 5-23 sedí na papírovou předlohu, ale budíček ani večerka nejsou
 * pro každého stejné. Konec **před** začátkem je platná volba: mřížka pak
 * přeteče přes půlnoc a hodiny po ní patří dalšímu dni - přesně tak, jak se
 * v ten čas plánuje.
 */
function TimeboxHoursSection() {
  const { addons, timeboxStart, timeboxEnd } = usePrefs();
  if (!addons.timebox) return null;

  const rows = timeboxRowCount(timeboxStart, timeboxEnd);

  return (
    <Section
      title="Mřížka time boxu"
      hint="Konec před začátkem znamená mřížku přes půlnoc - hodiny po ní se plánují na další den."
    >
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 text-sm">
          <span className="text-muted-foreground">Od</span>
          <Select
            value={String(timeboxStart)}
            onChange={(e) => setPrefs({ timeboxStart: Number(e.target.value) })}
            aria-label="První hodina mřížky"
            className="h-8 w-auto text-xs"
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}:00
              </option>
            ))}
          </Select>
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <span className="text-muted-foreground">Do</span>
          <Select
            value={String(timeboxEnd)}
            onChange={(e) => setPrefs({ timeboxEnd: Number(e.target.value) })}
            aria-label="Poslední hodina mřížky"
            className="h-8 w-auto text-xs"
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}:30
              </option>
            ))}
          </Select>
        </label>
        <span className="tabular text-xs text-muted-foreground">
          {rows} {plural(rows, "řádek", "řádky", "řádků")}
        </span>
      </div>
    </Section>
  );
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

/**
 * Klíč ke Gemini pro návrhy z brain dumpu.
 *
 * Nebydlí v `prefs.ts` schválně: nastavení se celé propisuje do zálohy
 * (`backup.ts`) a záloha se posílá mailem nebo leží na disku, takže by z ní
 * klíč dřív nebo později vypadl někomu do rukou. Leží proto ve vlastním klíči
 * localStorage, zůstává na jednom zařízení a do zálohy se nedává.
 *
 * Uložený klíč se ani nevypisuje zpátky - z obrazovky jde jen přepsat nebo
 * smazat. Ukazovat ho není proč a je to o jedno místo míň, odkud se dá omylem
 * vyfotit nebo sdílet obrazovku.
 */
function AiKeySection() {
  const { addons } = usePrefs();
  const { toast } = useToast();
  const [provider, setProvider] = React.useState<AiProvider>(DEFAULT_PROVIDER);
  const [hasKey, setHasKey] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const [model, setModel] = React.useState(DEFAULT_MODELS[DEFAULT_PROVIDER]);

  /** Klíč i model si drží každý poskytovatel svůj - přepnutí je jen přečte. */
  const load = React.useCallback((next: AiProvider) => {
    setProvider(next);
    setHasKey(getAiKey(next) !== "");
    setModel(getAiModel(next));
    setDraft("");
  }, []);

  React.useEffect(() => load(getAiProvider()), [load]);

  if (!addons.timebox) return null;

  const save = () => {
    const value = draft.trim();
    if (!value) return;
    setAiKey(value, provider);
    setDraft("");
    setHasKey(true);
    toast({ tone: "info", title: "Klíč uložený", description: "Zůstává jen v tomhle zařízení." });
  };

  return (
    <Section
      title="Návrhy z brain dumpu"
      hint="Klíč zůstává jen tady a do zálohy se nedává. Ven odchází samotný text brain dumpu, a jen když klikneš na Navrhnout."
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-1.5">
          {AI_PROVIDERS.map((p) => {
            const active = provider === p.id;
            return (
              <Choice
                key={p.id}
                active={active}
                onClick={() => {
                  setAiProvider(p.id);
                  load(p.id);
                }}
                className="flex-1 pr-7"
              >
                <span className="block text-sm font-medium">{p.label}</span>
                <span className="block text-xs text-muted-foreground">{p.hint}</span>
              </Choice>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Input
            type="password"
            value={draft}
            autoComplete="off"
            spellCheck={false}
            placeholder={hasKey ? "Klíč je uložený - sem napiš nový" : `Klíč k ${provider === "claude" ? "Anthropic" : "Gemini"} API`}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
            }}
            aria-label="Klíč k API"
            className="h-8 flex-1 text-xs"
          />
          <Button size="sm" disabled={draft.trim() === ""} onClick={save}>
            Uložit
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Model</span>
          <Input
            value={model}
            spellCheck={false}
            onChange={(e) => setModel(e.target.value)}
            onBlur={() => setAiModel(model || DEFAULT_MODELS[provider], provider)}
            aria-label="Model"
            className="h-8 w-56 text-xs"
          />
          {hasKey ? (
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto hover:text-destructive"
              onClick={() => {
                setAiKey("", provider);
                setHasKey(false);
                toast({ tone: "info", title: "Klíč smazaný" });
              }}
            >
              Smazat klíč
            </Button>
          ) : null}
        </div>
      </div>
    </Section>
  );
}

/**
 * Mizení odškrtnutých položek ToDo.
 *
 * Šest hodin bylo do téhle chvíle napevno v kódu a nešlo s tím nic dělat -
 * komu položky mizely moc brzy (nebo pozdě), neměl kam sáhnout. Vypínač je
 * schválně nad dobou: zvolená doba se drží i po vypnutí, takže zpětné zapnutí
 * vrátí přesně to, co si člověk nastavil.
 *
 * Sekce zmizí spolu s vypnutým addonem ToDo - nastavovat něco, co není vidět,
 * je jen matoucí.
 */
function TodoExpirySection() {
  const { addons, todoExpire, todoTtlMinutes } = usePrefs();
  if (!addons.todo) return null;

  return (
    <Section
      title="Mizení v ToDo"
      hint="Odškrtnutá položka zůstane dole pod otevřenými a pak se smaže sama. Do té doby jde vrátit zpět."
    >
      <SwitchRow
        on={todoExpire}
        onToggle={() => setPrefs({ todoExpire: !todoExpire })}
        title="Mazat odškrtnuté"
        hint={
          todoExpire ? `Zmizí za ${formatDuration(todoTtlMinutes * 60_000)}.` : "Nic nemizí, mažeš si sám."
        }
      />

      {todoExpire ? (
        <div className="flex flex-wrap gap-1.5">
          {TODO_TTL_CHOICES.map((minutes) => (
            <Chip
              key={minutes}
              active={todoTtlMinutes === minutes}
              onClick={() => setPrefs({ todoTtlMinutes: minutes })}
            >
              {formatDuration(minutes * 60_000)}
            </Chip>
          ))}
        </div>
      ) : null}
    </Section>
  );
}

/**
 * Propojení ToDo s time boxem. Otevřené položky se ukazují v pásu nad listem
 * dne a ťuknutím se plánují do mřížky; kdo chce list čistý - jen věci, které
 * si nadiktoval sám - propojení vypne. Data se nemažou, jen se přestanou
 * nabízet. Viditelné jen s oběma zapnutými addony.
 */
function TodoTimeboxLinkSection() {
  const { addons, todoInTimebox } = usePrefs();
  if (!addons.todo || !addons.timebox) return null;

  return (
    <Section
      title="Propojení s time boxem"
      hint="Otevřené položky ToDo se ukazují v pásu nad listem dne time boxu."
    >
      <SwitchRow
        on={todoInTimebox}
        onToggle={() => setPrefs({ todoInTimebox: !todoInTimebox })}
        title="Ukazovat ToDo v time boxu"
        hint={
          todoInTimebox
            ? "Otevřené položky čekají v pásu nad listem dne."
            : "List dne je čistý - jen to, co si napíšeš sám."
        }
      />
    </Section>
  );
}

/** Rychlé termíny mají smysl jen tam, kde je ToDo zapnuté. */
function TodoDueSection() {
  const { addons } = usePrefs();
  if (!addons.todo) return null;
  return <DueRulesSection />;
}

/** Vzorek barvy - vlastní třída, ne `--progress` (ta ukazuje jen zvolenou). */
const SWATCH: Record<Accent, string> = {
  green: "mw-swatch-green",
  white: "mw-swatch-white",
  orange: "mw-swatch-orange",
};

function AccentChoice() {
  const { accent } = usePrefs();

  return (
    <div className="grid grid-cols-3 gap-2">
      {ACCENTS.map((a) => {
        const active = accent === a.id;
        return (
          <Choice
            key={a.id}
            active={active}
            onClick={() => setPrefs({ accent: a.id })}
            className="flex flex-col gap-2"
          >
            <span className="text-sm font-semibold">{a.label}</span>
            <span className="h-2 w-full overflow-hidden rounded-full bg-track">
              <span className={cn("block h-full w-2/3 rounded-full", SWATCH[a.id])} />
            </span>
            <span className="text-xs text-muted-foreground">{a.hint}</span>
          </Choice>
        );
      })}
    </div>
  );
}

function HeaderLogoChoice() {
  const { headerLogo } = usePrefs();

  return (
    <SwitchRow
      on={headerLogo}
      onToggle={() => setPrefs({ headerLogo: !headerLogo })}
      title="Logo v hlavičce"
      hint="Nová ikonka vedle názvu; ikonu appky mění vždy."
      icon={
        // eslint-disable-next-line @next/next/no-img-element 
        <img src={logoImage} alt="" className={cn("size-7 object-contain", !headerLogo && "opacity-40")} />
      }
    />
  );
}

function ThemeChoice() {
  /* Ze store, ne z vlastního stavu: téma může přepnout i synchronizace
     z jiného zařízení a volba tu musí sedět. */
  const dark = React.useSyncExternalStore(subscribeTheme, getTheme, getServerTheme) === "dark";

  return (
    <TabPills active={String(dark)} inset>
      <TabPill active={dark} onClick={() => setTheme("dark")}>
        <Moon /> Tmavé
      </TabPill>
      <TabPill active={!dark} onClick={() => setTheme("light")}>
        <Sun /> Světlé
      </TabPill>
    </TabPills>
  );
}
