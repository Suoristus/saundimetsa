# Saundimetsä – Yläviisto-3D & Suomisaundi-pikseligrafiikka (prototyyppi)

> **Kierros 89 (23.12.2026):** 3D-näkymän korvaamat kuvat on poistettu (kylän talot ja hahmot, sisätilat, keikkataustat, 3D-kaupungit). Peli käyttää enää numeroita 8–10 ja 34 (K95: laitekuvat 44–55 ja lava 3 tulevat 3D-malleista) sekä `PX_STADI`-luettelon kuvia (muotokuvat, Tallinna ja Temppeli). Poistettujen numeroiden paikka on `js/pixel.js`:ssä tyhjä, eikä niitä käytetä uudelleen. Vanhat kuvat löytyvät gitin historiasta (versio v45). Alla oleva kuvaus kertoo osin kuvista, joita ei enää ole.

Kansiossa on viisi erää Saundimetsän yläviistosta kuvattua pikseligrafiikkaa (`01`–`55`). Kehityshaara `codex/ylaviisto-3d` käyttää kuvia pelissä. Tiedostojen numerointi vastaa `js/pixel.js`-luetteloa.

## Tyylireferenssi ja väripaletti

- **Suomisaundi-estetiikka (`suomisaundi.fi` & kotimainen skeneperinne):** Toisin kuin kliininen avaruus-/fraktaalipsytrance, kotimainen suomisaundi ammentaa boreaalisesta metsästä, kotikutoisesta huumorista, sarjakuvamaisesta surrealismista ja yöllisen metsäreivin UV-valoloistosta.
- **Paletti:** Syvä yöindigo (`#140d28`), havumetsän sammal ja punamulta sekä sähköiset UV-korostukset (happolime `#7dff6a`, UV-magenta `#ff5fa8`, sähkönsyaani `#4fc3ff`, lämmin meripihka `#ffd84a`). Kaikki elementit käyttävät yhtenäistä tummaa `#140d28`-ääriviivaa ja luoteesta (ylävasemmalta) tulevaa valoa.
- **Tarinan ja sääntöjen kunnioitus:** Kaikki logot ja kyltit ovat fiktiivisiä ja originaaleja – ei oikeiden artistien, bändien, festivaalien tai tuotemerkkien nimiä.

## Erä 1 (`01`–`10`) – rakennukset, luonto, pelaaja, käyttöliittymä ja logo

| Tiedosto | Koko (RGBA) | Rooli pelissä | Toteutustapa |
|---|---:|---|---|
| `03_bileaukio_lava.png` | 264×247 | Bileaukion metsälava | AG · Puulava, UV-kankaat, DJ-pöytä ja kaiutintornit |
| `08_ui_paneeli_9slice.png` | 328×236 | Valikko- ja dialogipaneeli | Uusi 9-slice-kehys (`#140d28` sisusta, kaiverrettu puu/sammalreuna, UV-sisäviiva ja kulmasienet) |
| `09_ui_napit_ja_hud.png` | 392×186 | Painikkeet, mittarit & HUD | Uusi UI-arkki: 3 nappitilaa (normaali / UV-hover / painettu), 3 mittaria (energia, inspiraatio, hype), 6 HUD-ikonia |
| `10_logo_saundimetsa.gif` | 640×360 (30 ruutua) | Päävalikon animoitu otsikkobanneri (musta chromakey/`screen`-tausta) | Käyttäjän toimittama 30 ruudun animoitu GIF (`10 fps`, 3 s jatkuva silmukka, musta `#000000`-ulkotausta pelin `mix-blend-mode: screen` / chromakey -käyttöä varten) |
| `10_logo_saundimetsa.png` | 640×360 | Päävalikon staattinen varakuva (musta tausta) | Staattinen PNG-versio (`reduceFx` / varakuva; aiempi läpinäkyvä alfa-versio tallessa nimellä `10_logo_saundimetsa_alpha.png`) |
| `10c_banneri_graffiti_ref.png` | 640×360 | Pääbannerin aiempi luonnos (referenssi) | Ohjelmallinen graffitiversio `Saundimetsä`-tekstistä |
| `10a_banneri_kasinpiirretty.png` | 640×360 | Pääbannerin vaihtoehto A (käsin piirretty) | Elävä käsin tussattu & sivellinmaalattu "SAUNDIMETSÄ"-teksti viistoviivoitetulla varjolla saman yötaivaan, revontulien, PA-tornien ja laserien edessä |
| `10b_banneri_spraymaalaus.png` | 640×360 | Pääbannerin vaihtoehto B (spraymaalaus) | Metsäreivigraffiti-henkinen "SAUNDIMETSÄ"-teksti aerosolihunnulla, rakeisella sumuliulla, maalivalumilla ja fat-cap-kiilloilla |
| `10_banneri_vertailu.png` | 680×888 | Aiempien tekstityylien vertailulevy | Vaihtoehdot `10a` ja `10b` päällekkäin natiivikoossa vertailua varten |

*(Lisäksi `00_showcase.png` näyttää erän 1 assetit `01`–`10` ja `00_showcase_osa2.png` erän 2 assetit `11`–`22` tummalla metsätaustalla.)*

## Erä 2 (`11`–`22`): loput kartan maamerkit, erikoiskohteet ja 4 vuodenajan maastotiilet

| Tiedosto | Koko (RGBA) | Rooli pelissä | Toteutustapa |
|---|---:|---|---|

## Erä 3 (`23`–`34`) – hahmot ja dialogimuotokuvat

Kuvakulman ja mittakaavan mallina on `07_pelaaja_hahmo.png`. Hahmot renderöidään suoraan lopulliseen pikselikokoon (1×). Kamera katsoo 34° alaviistoon, suunnat ovat ±36° ja ±144°. Etukuvissa hahmot nostavat katsettaan, jotta ilmeet ja silmälasit erottuvat.

- Arkeissa `23`–`33` on neljä 66 × 120 px:n ruutua vierekkäin. Ruutujen vasemmat reunat ovat x = 0, 66, 132 ja 198. Tavallisen aikuisen hahmo on noin 44 × 110 px. Vaatteet, päähineet ja esineet vaikuttavat mittoihin.
- Arkkien `23`–`28` järjestys on etuvasen, etuoikea, takavasen ja takaoikea. Arkilla `29` ovat Pena edestä ja takaa, sitten Tomi Maybach edestä ja takaa. Arkkien `30`–`33` hahmot ovat taulukon mukaisessa järjestyksessä vasemmalta oikealle. Eemeli ja Mirri jakavat yhden ruudun.
- Arkilla `34` on neljä saraketta ja kolme riviä. Kehystetyn muotokuvan koko on 64 × 64 px. Ensimmäisen vasen yläkulma on (20, 22), sarakeväli 78 px ja riviväli 74 px vasemmasta yläkulmasta mitattuna.
- [Koontikuva](00_showcase_osa3_hahmot.png) näyttää hahmot kaksinkertaisina ja muotokuvat alkuperäiskoossa. Renderöijä `build_pixel_batch3_chars.py` tuottaa lisäksi vertailukuvan `scratch/compare_07_vs_batch3.png` pelaajasta, Liekki Latesta, Jöröstä ja Mullet Mohikaanista.

| Tiedosto | Koko (RGBA) | Hahmo(t) | Keskeiset tunnusmerkit |
|---|---:|---|---|
| `34_dialogimuotokuvat_pixel.png` | 340×260 | 12 kehystettyä 64×64 pikselimuotokuvaa | Pelaaja, Liekki Late, Jörö, Mullet Mohikaani, Riekko, Pahlav Fart, Dimmu Porokiri, Pena, Tomi Maybach, O.L.I.O., Tuija, Mirri |

## Erä 4 (`35`–`43`) – Intia, Israel ja Turkki

[Matkakohteiden koontikuva](00_showcase_osa4_matkat.png) näyttää kunkin maan omalla rivillään. Jokainen kohde on oma läpinäkyvä 320 × 256 px:n PNG-kuvansa. Ne on suunniteltu kartan kohdekuviksi ja matkavalikon kuvitukseksi. Pelin 800 × 520 px:n matkakohtauksia ei ole vaihdettu.

| Tiedosto | Aihe | Yksityiskohdat |
|---|---|---|

## Erä 5 (`44`–`55`) – studiolaitteet ja matkalöydöt

[Studion koontikuvassa](00_showcase_osa5_studio.png) on 12 läpinäkyvää 320 × 208 px:n PNG-kuvaa. Kuvat esittävät laitteita ja matkoilta saatuja esineitä. Säätimet ja näyttöjen arvot ovat kuvitusta. Rikkinäisen laitteen (`52`) ja Jörön mallintaman efektin (`53`) kuvat on erotettu toisistaan, jotta ne voi näyttää tarinan eri vaiheissa.

| Tiedosto | Aihe | Yksityiskohdat |
|---|---|---|
| [`44_studio_syntikka.png`](44_studio_syntikka.png) | Syntikka | Puupäädyt, koskettimisto ja oskillaattorit |
| [`45_studio_muuk_313.png`](45_studio_muuk_313.png) | Muuk 313 | Musta syntikkamoduuli ja suodinkäyrä |
| [`46_studio_rumpukone.png`](46_studio_rumpukone.png) | Vanha rumpukone | Goan löytö, 16 askelta ja haalistunut California Homosapienss -tarra |
| [`47_studio_sampler.png`](47_studio_sampler.png) | Sampleri | 16 värillistä soittotyynyä ja aaltomuotonäyttö |
| [`49_studio_dekit.png`](49_studio_dekit.png) | Levysoittimet ja mikseri | Kaksi vinyylisoitinta ja ristiliuku |
| [`50_studio_monitorit.png`](50_studio_monitorit.png) | Studiomonitorit | Kaiutinpari yhteisessä kuvassa |
| [`51_studio_efektilaatikko.png`](51_studio_efektilaatikko.png) | Efektilaatikko | Kolme efektiosiota, kytkimet ja välijohdot |
| [`52_studio_akasha_ae7.png`](52_studio_akasha_ae7.png) | AKASHA AE-7 | Rikkinäinen kaikulaite, näyttö ja merkkivalot pimeinä |
| [`53_studio_emas_akasha.png`](53_studio_emas_akasha.png) | Emäs Akasha | Jörön mallintaman efektin käyttöliittymä |
| [`54_studio_ehon.png`](54_studio_ehon.png) | EHON | Liinaan kääritty, kaiverrettu bassokaikupaketti |
| [`55_studio_kangastus.png`](55_studio_kangastus.png) | Kangastus | Lasiputki, jonka sisällä väreilee kuumuus |

### Erien 4 ja 5 käyttö

Molemmat erät on piirretty ohjelmallisesti. Matkakohteiden pikseliruudukko on 160 × 128 ja studiolaitteiden 160 × 104. Kuvat on suurennettu kaksinkertaisiksi lähimmän naapurin menetelmällä. Näytä ne kokonaisina tai puolikoossa ilman pehmennystä. Koontikuvat on tarkoitettu esikatseluun.

Generaattori on artifaktikansion tiedostossa `scratch/build_pixel_batch45.py`. Se tarvitsee Pythonin, Pillow-kirjaston ja koontikuviin Windowsin Segoe UI -fontit. Komento `python scratch/build_pixel_batch45.py pixel-proto` tuottaa kuvat ja koonnit artifaktikansiossa. Generaattori ei muuta pelin koodia tai README:tä. Erien avaamisehdot säilyvät pelin omassa logiikassa.

## Tutkitut ilmaiset (CC0) nettiassetit ja niiden soveltuvuus

1. **surt – Forest Tiles (OpenGameArt, CC0):** Jo pelin `assets/tiles/forest_tiles.png`-tiedostossa oleva erinomainen kuusi-, lehtipuu-, kanto- ja kivisetti. Hämäräsävytettynä ja bioluminoivilla sienillä jatkettuna toimii suoraan (`06_sienimetsa_puut.png`).
2. **Kenney – Isometric Blocks / RPG / UI Pack / Fantasy UI Borders (kenney.nl, CC0):** Puhdas ja modulaarinen geometria (erityisesti isometriset perusmuodot ja UI-rakenteet), mutta tyyliltään hyvin pelkistettyä — vaatii uudelleenvärityksen ja sammal-/UV-yksityiskohtien lisäämisen istuakseen Suomisaundi-tunnelmaan.
3. **Kipperfalcon – 2D Isometric Forest Pixel Art (itch.io, CC0 1.0):** 32×32 isometriset maalaatat, puut ja kivet; hyvä pohjalaatoitus (ruoho, suo, polku) mahdolliselle varsinaiselle isometriselle tiilikartalle.
4. **PtDesigns – Seasonal Nature & Town Packs (itch.io, CC0):** Modulaarisia mökkejä, puita ja kausielementtejä (kevät/kesä/syksy/talvi), mikä sopisi hyvin Saundimetsän neljään vuodenaikaan.
5. **Pocket Panels (Oak & Cream) / Classic Dark Fantasy RPG UI Kit (itch.io, CC0):** Hyviä teknisiä 9-slice-malleja valikoihin ja inventaarioihin.

*Huomio lisensseistä:* Muita suoraan suomalaisiin lähikauppoihin (Siwa2000), DJ-metsälavoihin tai suomisaundi-kulttuuriin osuvia valmiita CC0-rakennuksia ei ole valmiina olemassa, joten keskeiset maamerkit ja käyttöliittymän ydin on kustannustehokkainta ja tyylillisesti yhtenäisintä tuottaa mittatilaustyönä ja yhdistää CC0-luontolaatoitukseen.
