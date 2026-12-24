// Sama kuvaluettelo pelille ja offline-välimuistille. Numerot vastaavat piirrosarkkeja ja ovat pysyviä:
// tyhjä paikka on kuva, jonka 3D-näkymä korvasi (K89). Uusi kuva luettelon loppuun.
const PX_FILES=['',
 '','','03_bileaukio_lava.png','','','','','08_ui_paneeli_9slice.png','09_ui_napit_ja_hud.png','10_logo_saundimetsa.png',
 '','','','','','','','','','',
 '','','','','','','','','','',
 '','','','34_dialogimuotokuvat_pixel.png',
 '','','','','','',
 '','','','44_studio_syntikka.png',
 '45_studio_muuk_313.png','46_studio_rumpukone.png','47_studio_sampler.png','',
 '49_studio_dekit.png','50_studio_monitorit.png','51_studio_efektilaatikko.png','52_studio_akasha_ae7.png',
 '53_studio_emas_akasha.png','54_studio_ehon.png','55_studio_kangastus.png','','','','','',
 '','','','','','','','','','',
 ''
].map(f=>f?'assets/pixel-proto/'+f:'');
function pxUrl(n){return PX_FILES[n]||''}
function pxImg(n){return asImg('px'+n)}
// Kuvat kansiosta stadi/: kolme ensimmäistä ovat Kallion kommuunin tarinan kuvat (career.js), sitten muotokuvat ja matkakuvat dialogeihin.
const PX_STADI=[
 'kommuuni','levykauppa','ratikkapysakki','por_simeoni','por_marjaana','por_archie_jacobson',
 'por_sirke','por_tino_hartikainen','por_retu_pekko','por_pirista_pitaja','por_fani_fiia','por_toimittaja_kaisu',
 'por_kerjalainen','por_klubin_omistaja','kiertue_tallinnan_lautta','kiertue_yojuna',
 // Tallinnan ja Temppelin kadut piirtyvät vielä 2D:nä (kaupunki.js)
 'archie_jacobson','sirke','astra_jarvenranta','astra_kaatunut_puu','astra_kanto_sienet','astra_koivu',
 'astra_manty','astra_nuotio','astra_teltta_ryhma','kallio_penkki_istutus','kallio_puistopuu_1','kallio_puistopuu_2',
 'katu_mainospilari','katu_pyorarivi','katulamppu','kaupunkitalo_funkis','kaupunkitalo_jugend','kaupunkitalo_punatiili',
 'keskusta_arvorakennus','masala_bussipysakki','otakko_toisen','pasila_kerrostalo_1','porvoo_mukula_katu','porvoo_puutalo',
 'rotuaari_talo','sisapiha_penkki','sisapiha_poyta','sisapiha_pyorateline','sisapiha_roskakatos','stadi_bussi',
 'stadi_kioski','stadi_kulmatalo_baari','stadi_rapattu_talo','stadi_roskis_tolppa','temppeli_kallio','ulk_tallinna_terminaali',
 'ulk_tallinna_vanhakaupunki','viro_lautta_laituri'
].map(n=>'assets/pixel-proto/stadi/'+n+'.png');
