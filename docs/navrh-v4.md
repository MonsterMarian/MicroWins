# MicroWins v4: v3 s odvážnými barvami

v4 má stejné obrazovky jako v3 (`designs/design-root.tsx`: `v4: v3`). Liší se jen barevné proměnné v `src/app/globals.css` (bloky `[data-design="v4"]`) a barva stavové lišty v `lib/native.ts`. Zapíná se v Nastavení → Vzhled → Verze vzhledu → Nový v4.

## Proč barvy v3 působily jako „AI slop“

Generátory UI skládají to nejčastější, co viděly, a to jsou výchozí barvy Tailwindu a shadcn/ui. v3 je měla skoro beze změny:

- **Pozadí a karty** byly tmavá břidlicová modř, odstín 255 (Tailwind `slate-900/800`). Zmiňované zdroje uvádějí modrou kolem odstínu 250 přímo jako „reflexní“ volbu, které se vyhnout.
- **Postup** byla smaragdová máta (odstín 165, `emerald-400`), **microwin** jantar (`amber-400`) a **chyba** červená (`red-500`). Celá paleta je tedy výchozí sada „slate + emerald + amber + red“, kterou má skoro každá vygenerovaná nástěnka.
- **Hlavní tlačítko** bylo bílé na tmavé a inkoustové na světlé. To je výchozí `primary` shadcn/ui. Tlačítko „Nový projekt“ tak nemělo žádnou barvu značky.
- **Dva stejně hlasité akcenty**: máta i jantar měly podobnou sytost i světlost a přetahovaly se o pozornost. Značka neměla jednu barvu, kterou by si ji člověk zapamatoval.

## Co dělají profesionální appky

- **Jedna barva značky, použitá s jistotou.** Strava má oranžovou, Spotify zelenou a Things modrou se žlutou. Barva značky patří akcím a tomu hlavnímu, zbytek je neutrální. Akcent má zhruba 10 % plochy (pravidlo 60-30-10).
- **Neutrály s nádechem značky, ne čistá šedá ani výchozí břidlice.** Sytost kolem 0,005 až 0,015 v OKLCH a odstín směrem k barvě značky.
- **Tmavý režim není černá ani námořnická modř.** Pozadí je tmavě šedé se světlostí zhruba 12 až 18 %. Plochy se zvedají po krocích světlosti.
- **Barva nese význam a dvě barvy se nepletou.** Liší se odstínem i světlostí, ne jen odstínem.
- **Kontrast podle WCAG**: text 4,5:1, velký text a prvky ovládání 3:1.
- **Pozor na druhou past.** Když se zakáže fialová, generátory sklouznou ke krémovému pozadí s tlumenou terakotou. v4 proto nemá krém ani tlumené barvy: neutrály jsou skoro bez barvy a oranžová je plně sytá.

## Paleta v4

| Úloha | Tmavý režim | Světlý režim |
|---|---|---|
| Pozadí | uhel `oklch(0.155 0.006 50)` #0E0B0A | `oklch(0.968 0.004 60)` #F6F4F2 |
| Karta | `oklch(0.205 0.007 50)` #1A1614 | bílá |
| Značka = hlavní tlačítko a microwin | signální oranžová `oklch(0.74 0.18 52)` #FF8421, text na ní tmavý | `oklch(0.66 0.2 46)` #EF5E00, text tmavý |
| Postup | limetka `oklch(0.88 0.2 128)` #B1EF4A | zelená `oklch(0.53 0.16 138)` #348008 |
| Chyba, po termínu | `oklch(0.68 0.2 20)` #FB5663 | `oklch(0.55 0.22 22)` #D40530 |
| Vybraná záložka | neutrální `oklch(0.36 0.012 50)` | `oklch(0.905 0.01 60)` |

- **Oranžová patří akcím a microwinům** (plovoucí tlačítko, Přidat, Vytvořit, počet microwinů, série). Vybraná záložka zůstala neutrální, protože ztmavená oranžová vypadala hnědě a přebíjela tlačítka.
- **Limetka a oranžová jsou od sebe daleko** odstínem (128 a 52) i světlostí, takže postup a microwin se nepletou. Červená má odstín 20, ne 40, aby se nepletla s oranžovou.
- **Volba „Barva postupu“ v Nastavení** (bílá, oranžová) platí i ve v4.
- **Kontrast** byl ověřený výpočtem pro všechny dvojice: text na pozadí i kartě, šedý text, text na tlačítku, postup na kolejnici, štítky změn a červená. Nejtěsnější je oranžové tlačítko na světlém pozadí (3,05:1, hranice je 3).

## Co dál

- Na telefonu se v4 nezkoušela (nebyl připojený).
- Minulé dny v týdenním grafu Dnes mají oranžovou s 50% krytím. Na uhlovém pozadí působí hnědě. Oprava by byla změna komponenty, ne barvy, a tu má v4 společnou s v3.
- Vyřazení v4 = smazat řádek v `DESIGNS`, `v4: v3` ve `VIEWS`, bloky `[data-design="v4"]` v `globals.css` a položku `v4` v `syncStatusBar`.

## Zdroje

- [Why every AI-built website looks the same (Tailwind indigo-500)](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p)
- [AI design isn't ugly, it's fluent (UX Collective)](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-thats-the-problem-131b2f4eb78c)
- [LLM UI smells: audit checklist](https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.md)
- [Color & Contrast (impeccable)](https://cdn.jsdelivr.net/npm/@nqlib/nqui@0.6.3/docs/nqui-skills/impeccable/reference/color-and-contrast.md)
- [Refero: color](https://raw.githubusercontent.com/referodesign/refero_skill/f78b4eccf112d7a179b92afeafdd7e8684560ac2/references/color.md)
- [The magic of dark mode color tinting (UX Movement)](https://uxmovement.substack.com/p/the-magic-of-dark-mode-color-tinting)
