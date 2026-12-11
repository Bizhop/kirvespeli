# Kirvespeli web

Vaatii Deno 2 (`.dvmrc`). Riippuvuudet ja komennot ovat tiedostossa `deno.json`, lukitus `deno.lock`-tiedostossa; `package.json` ei ole käytössä.

## Sovelluksen käynnistys
```
deno install --frozen
deno task start
```

Sovellus käynnistyy osoitteeseen http://localhost:1234 ja käyttää backendiä osoitteessa http://localhost:8080 (`.env.development`).

## Muut komennot
```
deno task build           # tuotantoversio hakemistoon dist/
deno task build:preview   # esikatselun koonti hakemistoon dist-preview/
deno task preview         # komponenttien esikatselu osoitteeseen http://localhost:1235
deno task format          # prettier
deno task format:check    # lähdekoodi, esikatselu, testit ja Vite-asetukset
deno task typecheck       # deno check: koko src/, test/ ja Vite-asetukset, tiukka tila
deno task lint            # koukkusääntö, käyttämättömät muuttujat ja eksplisiittinen any
deno task lint:hooks      # vain react-rules-of-hooks
deno task test            # käden järjestys, kortti-indeksit, liikkeen tilavertailu, esikatseludata, API-kutsut ja istunto
```

## Pelaajamäärä ja liittyminen

Aulan Pelaajia-sarake näyttää pelaajamäärän muodossa `n/6`. Enimmäismäärä tulee
backendin `maxPlayers`-kentästä. Täyteen peliin ei voi liittyä. Peli alkaa vasta, kun pelaajia
on vähintään kaksi; siihen asti pelinäkymässä näkyy teksti `Odotetaan pelaajia (vähintään 2)`. Liittymisyrityksen
jälkeen pelitilanne haetaan uudelleen myös virheen yhteydessä; hylätyn yrityksen
yhteydessä näytetään backendin virheviesti, esimerkiksi `Peli on täynnä`.
Aulan pelilista voidaan suodattaa painikkeilla `Liityttävät` (`canJoin`), `Omat pelit` (`joined`: käyttäjä on pelaajana) ja `Kaikki` (oletus).
Aulan pelinumero on laatikoitu painikelinkki, joka avaa pelinäkymän. Varsinainen
liittyminen tehdään pelinäkymän `Liity peliin` -painikkeella.

## Pistetaulukko

`ScoreCard` näyttää pelaajat istumajärjestyksessä, päättyneet pelit ja meneillään olevan pelin
(korostettu rivi). Pisteet piirretään käsin piirretyn näköisinä merkkeinä (`ScoreMark`):
1 = ympyrä, 2 = + pystyviiva, 3 = + vaakaviiva. Häviäjän ruutuun piirretään keppi tai kirves,
ja erän päättävän kirveen jälkeen on paksu viiva. Kirves käyttää annettua `shared/icons/kirves-valk.png`-grafiikkaa ja keppi sen
varresta erotettua `keppi.png`-kuvaa. Pistemerkit käyttävät `currentColor`ia; häviömerkin
värin voi vaihtaa CSS-muuttujalla
`--score-loss-color`. Saman ruudun aiemmat vedot pysyvät samanmuotoisina pisteiden kasvaessa.

Pistetaulukko on paperilappuna pöydän oikeassa alakulmassa (`ScoreSlip`). Lapun napautus avaa
taulukon pöydän päälle; uusi napautus, napautus lapun ulkopuolelle tai Esc sulkee sen.
Kun vahvistettu tilannekuva tuo uusia pisteitä, lappu avautuu itsestään viimeisen tikin
näyttöajan (3 s) jälkeen, uudet pisteet piirretään vetona kerrallaan istumajärjestyksessä ja sen jälkeen keppi tai kirves
(`ScoreMark`: viivat `stroke-dashoffset`-animaatiolla, keppi ja kirves pyyhkäisten), ja lappu
sulkeutuu 2,5 s viimeisen merkin jälkeen, ellei katsoja ole avannut tai koskenut sitä.
`scoreChanges.ts` päättelee uudet merkit ja niiden ajoituksen; ajoitukset ovat `motion.ts`:ssä.
Merkit ovat DOM:ssa heti ja piilossa piirtoon asti, joten vahvistettua tilaa ei viivytetä.
Ilman piirtoa näytetään ensimmäinen tilannekuva, pelin tai pelaajien vaihtuminen,
WebSocket-yhteyden palautuminen, uusinta ja useamman pelin hyppäys kerralla. Vähennetyn
liikkeen asetuksella merkit ilmestyvät samaan aikaan ilman piirtoa ja lappu ilman siirtymää.

Pelin viestit avataan pelin otsikon vieressä olevasta kuvakkeesta (`MessagesButton`); piste
kuvakkeessa kertoo viesteistä, jotka ovat tulleet viimeisen katsomisen jälkeen. Uusinnassa
kuvake on Tilanne-otsikon vieressä.

Häviäjä voi ennen nostoa vaihtaa jakajan napsauttamalla pelaajan laatikkoa.
`DealerSelector` näyttää ohjeen pöydän keskellä; valinta toimii myös näppäimistöllä.
Nykyinen jakaja on merkitty, eikä hänen valintansa lähetä uutta toimintoa. Jakajaa voi
valita vain `SET_DEALER`-toiminnon ollessa sallittu; uusinnassa valinta on poistettu käytöstä.
Säännöt ovat backendin README:ssä.

## Komponenttien esikatselu
`src/preview/` on erillinen Vite-sivu (`vite.preview.config.ts`, portti 1235), joka näyttää komponentit staattisella datalla (`src/preview/data/`) ulkoasun tarkistamista varten. Jokainen komponentti on oma tiedostonsa `src/preview/pages/`-hakemistossa:
```tsx
import type { PreviewPage } from "../types.ts"
import Card from "../../components/kirves/Card.tsx"

export default {
  title: "Card",
  group: "Components",
  variants: { card: () => <Card card="AH" index={0} /> },
} satisfies PreviewPage
```
Uusi sivu lisätään listaan `src/preview/pages/index.ts`. Variantti valitaan välilehdistä;
vain valittu variantti on kerrallaan renderöitynä omassa `MemoryRouter`issaan.
Vaihto nollaa variantin paikallisen tilan. Callback-propseina käytetään
`logAction("nimi")`, joka kirjoittaa kutsun konsoliin ja sivun alareunaan.
Sivuvalikon (‹) ja otsikon välilehtineen (▴) voi piilottaa mobiiliasettelun tarkistamista
varten; yläkulmiin jäävät pienet palautuspainikkeet, ja valinta muistetaan selaimessa.
Esikatselun pelitilanteet (`src/preview/data/`) tehdään pelaamalla toimintoja pienellä
Kirves-moottorilla (`kirves.ts`), joka noudattaa backendin sääntöjä: nosto, jako, ässä tai
kakkonen valttikorttina, hylkäys, puhe, valtin vaihto, tikit, pakkaan meno, pisteytys,
poistumiset ja pelin loppu. Korttimäärät, pakan koko, tikkien voittajat, vuorot, toiminnot,
pisteet, viestit ja toimintoloki seuraavat pelatuista toiminnoista. Sääntöjä rikkova toiminto
kaatuu jo datan latauksessa, ja `deno task test` tarkistaa kaikki tilanteet.
Esikatselu ei ole mukana tuotantoversiossa. Esikatselu käyttää tavallista vierivää
taustaa ilman pakotettua kompositiotasoa korttien animaatioiden piirtohäiriöiden välttämiseksi.

## TypeScript

Tyyppitarkistus tehdään `deno check`illä (Denon oma TypeScript); `tsc`, `typescript`-riippuvuutta
tai `tsconfig.json`-tiedostoa ei ole. Kääntäjäasetukset (`strict`, `react-jsx`, `vite/client`) ovat
`deno.json`:n `compilerOptions`-kentässä. Editorissa tarvitaan Denon kielipalvelin.

- Kaikki ylläpidetty lähdekoodi, komponentit, esikatselu, simulaatiomoottori, testit ja
  Vite-asetukset ovat TypeScriptiä (`.ts`/`.tsx`). JS-siirtymäpoikkeuksia, `allowJs`- tai
  `checkJs`-asetuksia ei tarvita. `typecheck` tarkistaa koko `src/`- ja `test/`-hakemiston
  sekä molemmat Vite-asetukset; uudet alihakemistot tulevat mukaan automaattisesti.
- Suhteellisissa tuonneissa on `.ts`- tai `.tsx`-pääte. Selainkoodi käyttää DOM- ja
  `vite/client`-tyyppejä; Deno tarjoaa testien ja asetusten `node:`-rajapintojen tyypit.
- Esikatselusivut toteuttavat `PreviewPage`-sopimuksen (`src/preview/types.ts`).
  Simulaation `SimPlayer` kuvaa muuttuvaa sisäistä tilaa; `view()` palauttaa täyden
  `GameOut`-yhteensopivan tilannekuvan, jonka puuttuvat kortit ja maat ovat `null`.
  Puhtaiden apurien testit käyttävät vain niiden tarvitsemia kenttiä sisältäviä syötteitä.
- Testit ajetaan `deno test`illä. `test/*.test.ts` käyttää `node:test`iä, ja myös testien
  apurit tarkistetaan tiukasti. Muotoilu kattaa testit lähdekoodin ja asetusten lisäksi.
- `lint` tarkistaa säännöt `react-rules-of-hooks`, `no-unused-vars` ja `no-explicit-any`
  lähdekoodista, testeistä ja asetuksista. `lint:hooks` rajaa tarkistuksen koukkusääntöön.
  Deno ei tarkista `exhaustive-deps`-sääntöä;
  ESLintiä ei oteta käyttöön.
- `src/types/kirves.ts` kuvaa backendin JSON:n staattisesti. Se ei validoi vastauksia ajon
  aikana. Kortti-indeksit (`PLAY_CARD`, `DISCARD`) ovat backendin `myCardsInHand`-indeksejä,
  eivät näyttöjärjestyksen paikkoja (`sortHandCards` palauttaa `{ card, index }`). Tyypit eivät
  korvaa backendin sääntötarkistuksia; sallitut toiminnot tulevat `availableActions`-kentässä.
  `declineCut` ja `keepExtraCard` lähetetään JSON-totuusarvoina.

## Huomioita
- Vite ajetaan Denolla (`deno run -A npm:vite`); riippuvuudet asennetaan `node_modules`-hakemistoon (`nodeModulesDir: auto`). Testit ovat `node:test`-testejä, jotka `deno test` ajaa.
- Rakennustyökalu on Vite (`vite.config.ts` sovellukselle, `vite.preview.config.ts` esikatselulle). Sovelluksen juuri on `src/`, tuotos `dist/` ja `.env`-tiedostot luetaan projektin juuresta.
- `deno task build` tyhjentää `dist/`-hakemiston. Esikatselu ei kuulu tuotantoversioon: `src/preview/` ei ole sovelluksen tuontipolulla.
- Kuvat (SVG, PNG) tuodaan tavallisella tuonnilla (`import x from "./x.svg"`), ja `construct.sh` tuottaa saman muodon. `build.assetsInlineLimit` on 0, joten kuvat pysyvät erillisinä välimuistitettavina tiedostoina eivätkä paisuta JS-pakettia.
- Tuetut selaimet ovat laitepohjaisia: työpöydällä uusimmat Chrome, Firefox ja Safari; mobiilissa uusin Chrome tai Safari tallennetuilla laitteilla: iPhone 13 mini, iPad Pro 11" (4. sukupolvi), Realme GT8 Pro ja Samsung Galaxy Tab S5e (LineageOS, Chrome; ei sisäänrakennettua WebView-selainta). Ominaisuutta saa käyttää ilman varavaihtoehtoa, kun se on tuettu kaikissa kolmessa selaimessa (Chrome, Firefox, Safari), mukaan lukien Baselinen "Newly available" -ominaisuudet. Firefoxia tuetaan vain työpöydällä, mutta puhelin- ja työpöytäasettelu jakavat saman CSS:n.
- Tavoitellut näkymäkoot (CSS-pikseleinä selaimen sisäalue, ei näytön resoluutio): pelisivun pitää mahtua niihin ilman vieritystä. Listaa täydennetään testaajien laitteilla.

  | Laite | Näkymä (viewport) | DPR | Näyttö |
  |---|---|---|---|
  | Pöytäkone, 1920×1200-näyttö | 1853 × 1047 | 2 | 1920 × 1200 |
  | Realme GT8 Pro (Chrome) | 360 × 588 | 3 | 360 × 784 |

  Playwright-tarkistukset tehdään näillä näkymäkoilla esikatselun `KirvesGame`-sivulla, esikatselun omat valikot piilotettuina. Lisäksi tietokoneasettelun alaraja tarkistetaan 1366 × 657 -koolla. DPR ei vaikuta asetteluun, vain terävyyteen.
- Peittokerrokset ovat natiiveja: pelin vilkaisu (`GamePeek`) on `showModal()`-modaali (`<dialog closedby="any">`) ja viestit (`MessagesButton`) `<dialog popover="auto">`, jonka kuvake avaa `command="toggle-popover"`-komennolla. Selain hoitaa kohdistuksen, Escin, ulkopuolisen napautuksen ja ylimmän kerroksen. Safarista puuttuu `closedby`, joten `GamePeek` sulkee ulkopuolisen napautuksen varakoodilla (painallus ja vapautus ulkopuolella). Viestipaneeli sijoitetaan ankkurisijoittelulla (`position-area`); Firefoxissa se sijoitetaan avattaessa painikkeen alle skriptillä. Avautumisessa on `@starting-style`-siirtymä, mutta sulkeutuminen on välitön, koska `overlay`-siirtymää ei ole Firefoxissa eikä Safarissa. MUI:n työkaluvihjeet renderöidään modaalin sisään, koska `body` jää modaalin alle. Sivun vierityslukkoa ei ole: `overscroll-behavior` modaalissa ja taustassa on vain parannus (ei Safarissa).
- `ScoreSlip` pysyy omana toteutuksenaan (`ClickAwayListener`, Esc-käsittelijä ja `inert`): lappu on pöydän kokokontin sisällä (`cqw`/`cqh`), mikä katoaisi ylimmässä kerroksessa; sen sulkeutumisanimaatio lappuun ei toimisi Firefoxissa ja Safarissa; ja itsestään avautuvana `popover="auto"`-elementtinä se sulkisi viestipaneelin ja päinvastoin. Asiaa voi harkita uudelleen, kun `overlay`-siirtymä ja ankkurisijoittelu toimivat kaikissa kolmessa selaimessa.
- `build.target: "baseline-widely-available"` (Vite 8:n oletus, nimetty näkyviin) vaikuttaa vain JS:n ja CSS:n syntaksin alentamiseen. Se ei ole tukipolitiikka eikä rajaa, mitä rajapintoja koodi saa käyttää.
- Liikkeeseen rekisteröidyt elementit (`CardMotion`, `motionRef`/`slotRef`) käyttävät `transform`-ominaisuutta, koska `baseTransform()` lukee ja animoi sitä. Muut elementit käyttävät erillisiä `translate`-, `rotate`- ja `scale`-ominaisuuksia. Oman käden viuhka ja istumapaikkojen korttien kulmat lasketaan `sibling-index()`- ja `sibling-count()`-funktioilla; omassa kädessä indeksi lasketaan `.card-slot`-elementillä rekisteröityihin `--slot-index`- ja `--slot-count`-ominaisuuksiin (`@property`), jotta lapsi perii luvut.
- Asetustiedostoissa `root` on `src/` tai `src/preview/`, joten polut (`envDir`, `cacheDir`, `server.fs.allow`) annetaan absoluuttisina. Suhteellinen `envDir` ei löydä `.env`-tiedostoja. Molemmat kehityspalvelimet sallivat projektihakemiston, jotta Denon `node_modules`-hakemistossa olevat fontit voidaan palvella.
- Esikatselun juuri on `src/preview/`, joten jaettu `styles/style.css` tuodaan `index.tsx`:ssä eikä linkillä. Kehityspalvelin ei palvele juuren ulkopuolista linkkiä.
- Deno ei nosta välillisiä riippuvuuksia käytettäväksi (kuten npm): jokaisen tuodun paketin pitää olla `deno.json`:n `imports`-kentässä (esim. `Box` tuodaan `@mui/material`ista, ei `@mui/system`ista). CI rakentaa myös esikatselun (`build:preview`), jolloin sen tuonnit ja resurssit tarkistuvat.
- Ympäristömuuttujat luetaan `import.meta.env`-olion kautta, ja vain `VITE_`-alkuiset muuttujat päätyvät selaimeen.

## Osoitteet
- Kehitys: `.env.development` (`VITE_API_URL` http://localhost:8080, `VITE_WEB_SOCKET_URL` `ws://localhost:8080/api/refresh`).
- Tuotanto: https://kirvespeli.bizhop.fi (`.env.production`, samat `VITE_`-muuttujat). Backend on saman osoitteen `/api`-polun takana, WebSocket `wss://kirvespeli.bizhop.fi/api/refresh`. Proxy-vaatimukset ovat backendin README:ssä.

## API-kutsut ja kirjautuminen

`src/api/` sisältää tyypitetyt `fetch`-kutsut. `http.ts` (`request`, `apiUrl`, `ApiError`, `isAbortError`)
lisää osoitteeseen `VITE_API_URL` + `/api/` ja lähettää `Authorization`-otsakkeen sellaisenaan
(ei `Bearer`-etuliitettä; backendin arvo alkaa `JWT `). Tyhjä vastaus on `undefined`. Virhe on `ApiError`
(`kind` `http` tai `network`, `status`, `message` backendin `message`-kentästä tai suomenkielinen
oletus); keskeytys heittää alkuperäisen `AbortError`in. Uudelleenyrityksiä ei ole. `auth.ts` sisältää
`login`, `restore` ja `updateUser`, `kirves.ts` jokaisen pelin päätepisteen. Pelisivujen koukut kutsuvat `kirves.ts`:n funktioita istunnon
`gameRequest`-suojauksen kautta.

Käyttäjän istunto kuuluu `src/auth/`-hakemistolle. `token.ts` on ainoa paikka, joka tuntee
`localStorage`-avaimen `kirves-token` (`http.ts` lukee tokenin `getToken()`illa). `session.ts` on
Reactista riippumaton ohjain: se pitää tilan, sukupolvilaskurin ja keskeytettävät pyynnöt. Uloskirjautuminen,
uusi kirjautuminen, palautuksen valmistuminen ja `dispose()` korottavat sukupolvea ja keskeyttävät
kesken olevat pyynnöt, jolloin myöhästyneet vastaukset hylätään. `AuthProvider` ja `useAuth` tuovat tilan
Reactiin (`useSyncExternalStore`).

Tila (`useAuth()`): `status` (`restoring`, `anonymous`, `authenticated`), `user` (ilman `jwt`:tä),
`loginError`, `loggingIn`, `updateError`, `updating`, istunnon `sessionKey` sekä
`login`, `loginFailed`, `logout`, `updateUser` ja `gameRequest`.
- `restoring` on alkutila vain, jos tallennettu token on olemassa; muuten tila on heti `anonymous`.
  Palautus epäonnistuu hiljaa: token poistetaan ja näytetään kirjautuminen ilman virheilmoitusta.
- Etusivulle ohjataan vasta tilassa `anonymous`, ja Google One Tap näytetään vain siinä (ei
  palautuksen aikana).
- Kirjautumisen vastauksen `jwt` tallennetaan tokeniksi; jos se puuttuu, kirjautuminen epäonnistuu.
  Nimimerkin tallennus säilyttää tokenin, ellei vastaus sisällä uutta `jwt`:tä. Päivityksen 401
  päättää istunnon; muut virheet näkyvät `updateError`ina.

Nimimerkkilomake on hallittu React-lomake: Tallenna on käytössä vain muuttuneelle arvolle,
Enter lähettää lomakkeen, ja keskeneräinen tallennus estää uuden lähetyksen. Vahvistettu
käyttäjäpäivitys tai käyttäjän vaihto palauttaa lomakkeen alkutilaan. Hylätty tallennus säilyttää
syötetyn nimimerkin ja näyttää istunnon `updateError`-viestin. Lomakkeella ei ole erillistä
lomakekirjastoa.

MUI käyttää Emotionia (`@emotion/react`, `@emotion/styled`); sovellus määrittää oman
Emotion-välimuistin (`@emotion/cache`). Korttien liike käyttää Web Animations -rajapintaa,
pisteiden piirto CSS/SVG-animaatioita. Erillistä animaatiokirjastoa ei tarvita.

Pelipyynnön 401 päättää istunnon ja keskeyttää muut pelipyynnöt. Sivun keskeyttämä tai
vanhaan istuntoon kuuluva pyyntö ei voi päättää uutta istuntoa. Pelin omistajuus- ja
ylläpito-oikeuden puute palauttaa 403:n, samoin tuntematon käyttäjä; nämä eivät kirjaa ulos.
Ota backendin 403-muutos käyttöön ennen tätä web-versiota. Vanha web toimii uuden backendin
kanssa; uusi web tulkitsisi vanhan backendin omistajuus-401:n istunnon päättymiseksi.

## Pelisivujen tila ja päivitykset

`src/game/hooks.ts`:n `useGames` omistaa aulan pelilistan sekä erilliset loki- ja
uusintaresurssit. `useGame(id)` omistaa live-pelin vahvistetut tilannekuvat. Koukut
liittävät Reactista riippumattoman `resource.ts`-ohjaimen näkymään `useSyncExternalStore`lla.
Näkymäkomponenttien nimetyt viennit saavat edelleen datan propseina esikatselua varten.
GamePeek säilyttää oman tilannekuvansa ja keskeyttää haun suljettaessa tai kohteen vaihtuessa.

Yksi resurssin haku on kerrallaan käynnissä. Haun aikana saapuvat päivityspyynnöt
yhdistyvät yhdeksi seuraavaksi hauksi; kelvolliset välitilanteet näytetään heti. STOMP
`/topic/refresh` kertoo vain muuttuneen pelin numeron, ja koko katsojakohtainen tilanne
haetaan HTTP:llä. Tilaus tehdään kirjautuneena reitin pelinumerolle myös ensimmäisen
haun epäonnistuessa. Yhteyden avauduttua ja palautuessa tilauksen jälkeen haetaan uusi
tilanne; sen kortti- ja pisteanimaatiot ohitetaan.

Liittyminen ja pelitoiminto hakevat vahvistetun tilanteen myös ilman socket-ilmoitusta.
Myös hylätty liittyminen päivittää tilanteen ja säilyttää backendin virheviestin. Luonti,
poisto ja palautus päivittävät aulan listan; luonnin palauttaman listan jälkeen tehdään
sama vahvistushaku. Muutosta edeltävä kesken oleva haku hylätään. Uusi muutos on estetty
kunnes muutos ja sitä seuraavat haut valmistuvat; epäonnistuneen haun voi uusia.
Virheet, lataus ja palautuksen vahvistus näkyvät sivulla ilman `alert()`-ikkunoita.
Korttien paljastus kuuluu vain siihen tilannekuvaan, jossa se valittiin.

Reitin, lokin, uusintavalinnan tai istunnon vaihto nollaa omistetun datan ja keskeyttää
pyynnöt. Keskeytyssignaalin lisäksi sukupolvi estää myöhästyneen vastauksen tallentamisen.
`sessionKey` vaihtuu myös uudella kirjautumisella samaan käyttäjään. Istunnon palautuksen
aikana ei tehdä pelipyyntöjä eikä ohjata etusivulle.

## Pelipöytä ja teema

`RenderGame` käyttää samaa `Table`-näkymää pelissä ja lokin uusinnassa. Paikat valitaan
`Table.tsx`:n `seatPresets`-taulukosta 1–6 pelaajalle. Katsoja on alhaalla, seuraava pelaaja
vasemmalla ja pelijärjestys jatkuu myötäpäivään. Sivustakatsoja ja uusinta käyttävät
backendin istumajärjestystä. Uusinnassa ei ole omaa kättä, toimintopalkkia tai valintoja.
Pöytä on koko pelialueen levyinen (uusinnassa enintään 1000 px, live-pelissä tietokoneella
enintään 1400 px); pisteet ovat pöydän lapussa ja viestit
otsikon kuvakkeen takana.

Live-peli välittää `fitViewport`-asetuksen `RenderGame`-komponentille. Pöytä käyttää kaikilla
laitteilla otsikon jälkeen jäljellä olevan näkymäkorkeuden; käsi ja toimintopalkki pysyvät
samalla ruudulla. Puhelimessa ja tabletilla korkeus on enintään 730 px. Tietokoneella (leveys
yli 1100 px) korkeus on 520–1100 px, pöydän leveys kasvaa näkymäkorkeuden mukaan 1000 px:stä
1400 px:iin ja käden kortit ovat enintään 120 px leveitä; alle 520 px korkealla näkymällä sivu
vierii. Matalalla näkymällä (enintään 780 px) otsikko ja valinnat ovat tiiviitä. `RenderGame` mittaa pelialueen yläreunan
sivun alusta `--game-top`-muuttujaan ja päivittää sen, kun yläpuolinen sisältö (yläpalkki,
otsikko) muuttaa kokoaan. Käden ja toimintopalkin rivit varaavat kiinteän korkeuden, joten
pöytä ei muuta kokoaan jaossa, kortteja pelattaessa tai toimintojen vaihtuessa; vain
ylimääräisen kortin seliteteksti ja pitkät poistumisviestit voivat kasvattaa riviä. Pöydän
istuimet, pakka, keskikortit ja tikkikortit skaalautuvat pöydän mittojen mukaan nimetyssä
`card-table`-kokosäiliössä: pöydälle pelatut kortit ja korttiselät kasvavat pöydän korkeuden
mukana. Uusinnan pöytä on kiinteästi 610 px korkea.

Esikatselun `Table`-sivulla `fit ...` -variantit näyttävät samat tilanteet sovitettuna
näkymäkorkeuteen. `KirvesGame`-sivu näyttää yläpalkin ja otsikon kanssa koko pelisivun
sellaisena kuin se on live-pelissä. Mukana ovat 1–6 pelaajaa, puhe, kaksinpelin puhe värjäyksen jälkeen,
valtin valinta, yhteinen, ylimääräinen kortti, hylkäys ja poistumistilanteet. Tuettu mobiiliasettelu on puhelimessa pystysuunta ja iPad
Pro 11" (4. sukupolvi) pysty- ja vaakasuunta; puhelimen vaakasuuntaa ei ole sovitettu.
Esikatselun `ScoreSlip`-sivun `drawing`-variantit käyvät läpi jakojen pisteet, kepin ja
kirveen sääntöjen mukaisesti (Seuraava tilanne, Toista, Alusta), myös näkymäkorkeuteen
sovitettuna. `ScoreMark`-sivun `drawing` piirtää kaikki merkit, ja `MessagesButton`-sivu
näyttää viestikuvakkeen.

Yhteinen MUI-teema on `src/theme.ts`:ssä; sovellus ja esikatselu käyttävät sitä.
Vihreä huopatausta tehdään CSS-liukuvärillä. Abel ja Alegreya Sans SC 700 tulevat
`@fontsource`-paketeista paikallisina fonttitiedostoina ilman Google Fonts -pyyntöjä.

`shared/Icon.tsx`:n kuvakartta määrittää kuvakkeet ja suomenkieliset selitteet. Vanhan
mallin jakaja- ja puhekuvat ovat `shared/icons/`-hakemistossa 128 px PNG-kuvina.
Otsikon kirves säilyttää alkuperäisen kokonsa. Ilmoittautunut pelaaja (`declared.svg`) on vaihdettava
paikkamerkki; lopullisen kuvan voi vaihtaa kuvakarttaan.
Jakaja- ja puhekuvakkeet piilotetaan tikkejä pelattaessa. Vuoro näkyy pelaajan paikan
sykkivänä hehkukorostuksena ja tekstinä (`turnActivity`: Nostaa, Jakaa, Päättää hakin,
Hylkää kortin, Puhuu, Valitsee valtin, Lyö, Valitsee jakajan, Kuittaa poistumisen). Teksti on
paikan yläpuolella. Ala-vasemmalla ja ala-oikealla paikalla se on paikan alapuolella, koska
pelatut kortit ovat paikan yläpuolella, ja omalla alapaikalla vasemmalla puolella, koska oma
käsi peittää alapuolen puhelimessa. Eileiset (ensimmäisenä kaksi tikkiä voittanut, `eileisetHolder`) merkitään paikkaan.
Puhumattomassa jaossa (`handType`: yhteinen, väkinäinen tai hakki) pelaavien paikoissa on
merkintä julistetun pelaajan kuvakkeen sijaan, ja pöydän keskellä on yhteenveto, esim.
`Yhteinen: Asko ja Ville`. Ylimääräinen kortti näkyy paikassa suurennettuna ja korostettuna.
Pisteet näytetään vain pistetaulukossa.
`folded` himmentää pakkaan menneen ja `inGame: false` sivussa olevan pelaajan.
Poistumistaan kuittaamaton pelaaja (`departurePending`) näytetään tilalla Poistumassa
himmentämättä, jotta hänen korttinsa näkyvät.

Kortin leveys tulee CSS-muuttujasta `--card-w`, korkeus suhteesta 10/7. Käden, pöydälle
pelattujen korttien, pakan ja pelaajan korttiselkien koot säädetään `style.css`:ssä.
`SvgImage` käyttää oletuksena kokoa 140×200 vain ilman kokopropseja tai CSS-luokkaa.
Puhe- ja valttivalinnat näytetään saman toimintopalkin kuvakkeina käden vieressä.
Puhekuvakkeiden alla on näkyvä teksti. Kun joku on jo sanonut Värjäisin, myöhemmille
puhujille ei tarjota Värjäisin-vaihtoehtoa (se ei vaikuttaisi mihinkään, sillä valtin valitsee
ensimmäinen värjääjä): otsikko on `Puhe: <nimi> värjäisi`, ja vaihtoehdot ovat Päältä ja
Viitenä (työkaluvihje: `<nimi> valitsee valtin`).
`SelectionButton` antaa molemmille saman läpinäkyvän ulkoasun, selitteen ja orgaanisen
nosto-/kasvuanimaation. Ryhmien näkyvät otsikot ovat `Puhe` ja `Valitse valtti`.
Kuvakkeiden suomenkieliset selitteet näkyvät työkaluvihjeinä ja saavutettavina niminä.
Valinnat toimivat näppäimistöllä; vähennetyn liikkeen asetus poistaa siirtymäanimaation
ja pienentää korostusta. Valttivalinnasta jätetään nykyinen valtti pois.
`SPEAK` ja `SPEAK_SUIT` ovat edelleen erilliset backend-toiminnot.
Kun valtti on tiedossa, oma käsi järjestetään vasemmalta oikealle: punainen jokeri,
musta jokeri, jätkät (risti, pata, hertta, ruutu), muut valtit ässästä kakkoseen ja lopuksi
muut maat ässästä kakkoseen. Muiden maiden keskinäinen järjestys on aina risti, pata,
hertta, ruutu (valtti ohitetaan), joten se pysyy vakaana korttien poistuessa kädestä.
Ilman valttia näytetään saatu järjestys. Järjestys koskee vain näkymää: `handOrder.ts`
säilyttää korttien alkuperäiset indeksit `PLAY_CARD`- ja `DISCARD`-kutsuja varten eikä
muuta backendin korttilistaa tai pöydälle pelattujen korttien järjestystä. Päätöstä odottava
ylimääräinen kortti pysyy erillisenä käden vieressä.
Käden kortteja voi valita vain `PLAY_CARD`- tai `DISCARD`-toiminnon ollessa sallittu.
Pelatessa pyydettyä maata on tunnustettava: muut kortit himmennetään ja niiden valinta estetään,
jos kädessä on pyydettyä maata. Jätkät ja jokerit ovat aina valttia. Poisheitossa (`DISCARD`)
maapakkoa ei käytetä. Backend tarkistaa peluun myös palvelimella.
Tikin voittokortti pysyy kuvapuoli ylöspäin kolme sekuntia, korostuu ja pomppaa kahdesti.
Sen jälkeen se kääntyy selkäpuoli ylöspäin puolen sekunnin animaatiolla. Seuraavat päivitykset
eivät aloita korostusta uudelleen. Vähennetty liike poistaa pompun ja käännösanimaation,
mutta säilyttää kolmen sekunnin näyttöajan; lokitoistossa viivettä ei käytetä.
Viimeisen voittokortin voi paljastaa uudelleen 1,5 sekunniksi.
Viiden tikin jälkeen Näytä kortit paljastaa kaikki pöytäkortit.
Kolmeen pisteeseen päässyt pelaaja saa painikkeen Kuittaa poistuminen; muut näkevät tekstin
`Odotetaan poistumisen kuittausta: <nimet>`. Kaikille näytetään paikallisesti laskeva
`Peli jatkuu automaattisesti <n> s kuluttua`, ja pelin ylläpitäjä saa painikkeen Jatka peliä
(`CONTINUE_GAME`), joka ei korosta häntä vuorossa olevaksi. Kuittausta odotettaessa Näytä kortit on käytössä,
vaikka jako olisi päättynyt ennen viittä tikkiä.

Esikatselun `Table` näyttää kaikki pelaajamäärät sekä odotuksen, noston, puheen (myös
kaksinpelissä värjäyksen jälkeen), yhteisen, väkinäisen, valttivalinnan, jakajavalinnan, ylimääräisen kortin, hylkäyksen, sivustakatsojan, uusinnan
ja poistumisen kuittauksen tilat (oma, muiden odotus, ylläpitäjän jatko, usea poistuja, kuitattu, ennenaikainen
jaon loppu ja pelin päättävä poistuminen).
`Seat` näyttää pelaajan eri tilat ja `Icon` kaikki kuvakkeet.
`Hand` esittelee oman käden erikseen: pelattava käsi, vuoron odotus, hylkäys, ylimääräinen
kortti, viimeinen kortti ja tyhjä käsi. Esikatselu käyttää pelin korttikokoa ja käsiasettelua. Mukana ovat myös
jokerit ja jätkät sekä valtin vaihdon vaikutus käteen.

## Korttien animaatiot

Animaatiot kuvaavat vain backendin vahvistamia tilannekuvia; vahvistettua tilaa tai toimintoja ei
viivytetä animaatioiden takia. `cardMotion.ts` vertaa edellistä ja uutta tilannekuvaa ja
kertoo sallitut liikkeet, `CardMotion.tsx` mittaa korttien paikat pöydän suhteen ja toteuttaa
liikkeet Web Animations -rajapinnalla. Ajoitukset ovat `motion.ts`:ssä.

- Oman käden kortit tunnistetaan kortin koodista; `PLAY_CARD`- ja `DISCARD`-indeksit ovat
  erillään. Kortit siirtyvät uusille paikoilleen valtin vaihtuessa ja korttien poistuessa.
- Oma pelattu kortti lentää kädestä omaan pöytäriviin vasta vahvistuksen jälkeen. Muiden
  pelaama kortti ilmestyy suoraan pöytäriviin lyhyellä häivytyksellä.
- Uusi jako tulee pakasta omaan käteen porrastetusti (enintään noin 0,6 s). Pidetty
  ylimääräinen kortti siirtyy käteen; hylätty ja pöydältä poistuva kortti häivytetään.
  Nostossa saatu ylimääräinen kortti ei estä uusien käsikorttien jakoanimaatiota.
- Nosto- ja valttikortti häivytetään paikalleen, ja pakka siirtyy jakajan vaihtuessa.
- Kortti kääntyy kuva- ja selkäpuolen välillä (voitetut tikit, 1,5 s paljastus, Näytä kortit).
  Piilotetun kortin kuvaa ei ole DOM:ssa.

Yksityisyys: liikkeeseen rekisteröidään vain oma käsi, pöytärivit, pakka sekä nosto- ja
valttikortit. Muiden pelaajien korttiselät ja oman paikan korttimäärä päivittyvät heti ilman
liikettä, eikä mikään liike riipu toisen pelaajan piilotetuista korteista, niiden järjestyksestä
tai ylimääräisen kortin sijainnista. Testit tarkistavat, että samat julkiset muutokset antavat
kaikille katsojille samat julkiset ohjeet.

Ilman animaatiota näytetään: ensimmäinen tilannekuva, pelin tai pelaajien vaihtuminen,
WebSocket-yhteyden palautuminen (tilanne haetaan uudelleen), uusinta (myös korttien käännöt), piilossa oleva
välilehti sekä epäselvät muutokset (esim. pöydällä useampi uusi pelattu kortti kerralla, eli
välistä puuttuu tilannekuvia). Backend voi pisteyttää ja jakaa uuden käden samassa
toiminnossa, jolloin viimeistä tikkiä ei näytetä vaan pöytä häivytetään ja uusi käsi jaetaan.
Uusi tilannekuva keskeyttää käynnissä olevat liikkeet, ja leveyden muutos mittaa paikat
uudelleen. Vähennetyn liikkeen asetuksella kaikki tilat näytetään heti ilman siirtoja tai
kääntöjä; asetuksen muutos huomioidaan heti.

Esikatselun `CardMotion` käy läpi tilannekuvasarjoja painikkeilla: pelatut kortit ja uusi
jako, valtin vaihto ja ylimääräinen kortti, nosto, paljastus, nopeat päivitykset, uusintahypyt sekä samat
julkiset tapahtumat kahden pelaajan ja sivustakatsojan näkymissä.

## Tarkistukset ja julkaisu

CI tekee lukitun asennuksen (`deno install --frozen`), muotoilun tarkistuksen, tiukan
tyyppitarkistuksen, lint-sääntöjen tarkistuksen, testit sekä sovelluksen ja esikatselun
koonnit. Sovelluksen koonti tuottaa edelleen `dist/index.html`:n; julkaisu synkronoi vain
`dist/`-hakemiston. `dist-preview/` on erillinen paikallinen tarkistustuotos.

Kirjautumisen ja pelitoimintojen selaintarkistukset voidaan tehdä paikallisesti jäljitellyillä
API- ja WebSocket-vastauksilla. Oikea Google-kirjautuminen, One Tap / FedCM ja backendin
sääntöjen sekä käyttöoikeuksien yhteistoiminta vaativat toimivan backendin ja oikean istunnon.
