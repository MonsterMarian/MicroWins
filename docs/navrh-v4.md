# MicroWins v4 „Volt“: odvážná kůže nad v3

v4 má stejné obrazovky jako v3 (`designs/design-root.tsx`: `v4: v3`). Liší se kůží v `src/app/globals.css`: proměnné v blocích `[data-design="v4"]` a pravidla na konci souboru. Zapíná se v Nastavení → Vzhled → Verze vzhledu → Nový v4.

První pokus o v4 (2026-12-24) jen vyměnil barvy v3 za uhel, oranžovou a limetku. Uživatel ho odmítl („vypadá to mega shit“) a byl smazán. Poučení: **výměna palety při stejném rozvržení není odvážná**. Oranžová s limetkou na hnědavém uhlu působila špinavě a každá barva zůstala v malém proužku jako dřív.

## Proč byla v3 „AI slop“

Generátory UI skládají to nejčastější, tedy výchozí barvy Tailwindu a shadcn/ui. v3 měla skoro beze změny:
- pozadí ve tmavé břidlicové modré (odstín 255),
- smaragdovou mátu pro postup a jantar pro microwiny,
- bílá tlačítka.

Barvy chodily jen v tenkých pruzích a štítcích, takže obrazovka působila šedě a bez značky.

## Co je ve v4 jinak

1. **Černobílý základ bez nádechu.** Neutrály mají nulovou sytost, takže nehnědnou ani nemodrají. Tmavý režim je skoro černý (#030303, karty #121212), světlý je šedý papír (#EEEEEE) s bílými kartami.
2. **Jedna elektrická barva, volt** `oklch(0.93 0.22 122)` (#D0FD20), **ve velkých plochách**:
   - **Hrdinská karta**: hlavní karta obrazovky je celá voltová a uvnitř je černá. Je to číslo microwinů v Dnes, dnešek ve Stromu a horní karta detailu projektu i úkolu. Háček `mw-hero` jen přepíše proměnné, takže všechno uvnitř (pruh, kolečko, tlačítka, `Figures`) zčerná samo.
   - plovoucí tlačítko a hlavní tlačítka,
   - místo ve spodní liště (voltová pilulka s černou ikonou),
   - odznak série a toasty.
3. **Výběr je inverzní.** Vybraná záložka je bílá na černé, nebo černá na bílé (`mw-pill`). Vybraná volba má obrys v barvě textu (`ring-primary`).
4. **Čísla jsou těžká a zúžená.** `.mw-score` má tloušťku 800 a šířku 78 % (Archivo má osu šířky v balíku). Na hrdinské kartě jsou čísla o třetinu větší. Název místa v hlavičce má 32 px, tloušťku 800 a šířku 85 %.
5. **Větší zaoblení**: `--radius` je 16 px místo 12 px.

## Pravidla barvy

- **Ve tmě** je volt i text: postup, „+4,2 % dnes“, série v Analýze.
- **Na světlé** je volt jen plocha. Jako text nebo čára by na bílé zmizel (kontrast 1,1 : 1), takže postup, čísla i dlaždice kalendáře jsou černé.
- **Nikde žádná oliva.** Volt přimíchaný do černé dává olivu. Štítky změn proto mají šedý podklad s voltovým textem. Vypnuté hlavní tlačítko zešedne místo poloprůhledného voltu. Minulé dny v týdenním grafu jsou ztmavený volt s 22 % černé.
- **Červená** (po termínu) je `oklch(0.68 0.22 25)` ve tmě a `oklch(0.56 0.23 27)` na světlé. Na voltu je tmavší `oklch(0.45 0.2 27)`.
- **Kontrast** je spočítaný: černá na voltu 16,7 : 1, text na kartách 17 až 19 : 1, šedý text 7 : 1 a víc, červená 5,2 až 5,7 : 1.

## Háčky v komponentách v3

`mw-hero` (Card v `overviews.tsx`, `today-panel.tsx`, `project-detail.tsx`, `task-detail.tsx`), `mw-pill` (`ui/tab-pills.tsx`), `mw-nav-pill` a `mw-tabbar` (`app-shell.tsx`). V ostatních vzhledech nedělají nic. v1 až v3 jsou po pixelech stejné (66 obrazovek).

## Co dál

- Na telefonu se v4 nezkoušela.
- Obsazené půlhodiny v time boxu mají ve tmě 10 % voltu, což dává tmavou olivu. Zatím nechané.
- Vyřazení v4: smazat řádek v `DESIGNS`, `v4: v3` ve `VIEWS`, bloky `[data-design="v4"]` a kůži na konci `globals.css` a položku `v4` v `syncStatusBar`. Háčky mohou zůstat.

## Zdroje

- [Why every AI-built website looks the same](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p)
- [AI design isn't ugly, it's fluent (UX Collective)](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-thats-the-problem-131b2f4eb78c)
- [LLM UI smells: audit checklist](https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.md)
- [Color & Contrast (impeccable)](https://cdn.jsdelivr.net/npm/@nqlib/nqui@0.6.3/docs/nqui-skills/impeccable/reference/color-and-contrast.md)
- [Refero: color](https://raw.githubusercontent.com/referodesign/refero_skill/f78b4eccf112d7a179b92afeafdd7e8684560ac2/references/color.md)
