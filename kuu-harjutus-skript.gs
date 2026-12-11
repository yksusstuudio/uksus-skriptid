/**
 * KUU HARJUTUS · skript
 *
 * See skript elab sinu privaatses tabelis (seal, kus on vahekaart „Kuuharjutus“) ja teeb kõik ise:
 *  • loob ühise tabeli, mida osalejad täidavad, ja jagab selle lingiga;
 *  • lisab nimekirja kirjutatud inimese igale kuu vahekaardile ja paneb X-id päevadele enne liitumist;
 *  • tõstab pausil olija uuelt kuult välja ja tagasi, kui ta valib uuesti „Osalen“;
 *  • „Eemalda“ + „Kinnitan eemaldamise“ kustutab inimese ja tema tulemused kõigilt vahekaartidelt;
 *  • hoiab keelevaliku kõigil vahekaartidel ühesugusena;
 *  • teeb reeglitest Google'i dokumendi ja paneb lingi vahekaardile „Reeglid“;
 *  • paneb tagasi nime, millel on selle kuu kirjeid, kui keegi selle kustutab või ära tõstab;
 *  • lukustab taseme pärast esimest nädalat ja vanad päevad;
 *  • teeb 20. kuupäeval järgmise kuu vahekaardi (kui harjutus on plaanis kirjas);
 *  • kuu lõppedes paneb tulemused lukku ja peidab vana kuu vahekaardi;
 *  • saadab sulle e-kirjaga valmis WhatsAppi postitused;
 *  • „Lisa uus grupp“: teine grupp saab oma ühise tabeli ja plaani vahekaardi („Kuuharjutus · nimi“), mille harjutused
 *    tulevad põhiplaanist; lingi, loosi ja postitused teeb skript igale grupile eraldi.
 *
 * Skript elab oma failis (näiteks „Kuu harjutus.gs“) ega sega sama tabeli teisi skripte:
 * tal pole funktsiooni onOpen, oma menüü lisab ta eraldi päästikuga ja kustutab ainult oma päästikud.
 *
 * PAIGALDUS JA UUENDAMINE (arvutis)
 *  1. Ava oma privaatne tabel → Laiendused → Apps Script.
 *  2. Ava fail „Kuu harjutus.gs“ (kui seda pole: + → Skript). Teisi faile ära puutu.
 *     Tühjenda see fail, kleebi see skript sinna ja vajuta Salvesta (💾).
 *     Skripti viimane rida on „SKRIPTI LÕPP“: kui seda pole, jäi kleepimine poolikuks.
 *  3. Vali ülal nupu „Käivita“ (Run) kõrval funktsioon kuuHarjutusSeadista ja vajuta „Käivita“.
 *     Google küsib luba ja hoiatab, et rakendus pole kontrollitud. See on sinu enda skript:
 *     vali oma konto → Täpsemalt (Advanced) → Ava … (Go to …) → Luba (Allow).
 *  4. Mine tabelisse ja laadi leht uuesti. Menüüribale tuleb „Kuu harjutus“ (ja teiste skriptide menüüd jäävad alles).
 *  5. Lõpus näitab skript ühise tabeli linki. Pane see WhatsAppi grupi kirjeldusse.
 *  Uuendamisel jäävad ühine tabel, link ja kõik kirjed samaks: skript uuendab vahekaardid ise.
 *  Plaanileht „Kuuharjutus“ tehakse uuendamisel uueks; sinu plaan, e-post ja linnukesed tulevad sinna üle.
 */

// Kõik on ühe nime (KuuHarjutus) all, et nimed ei läheks teiste skriptidega segi.
var KuuHarjutus = (function () {

// ---------------------------------------------------------------- seaded (ära muuda)
var TZ = 'Europe/Tallinn';
var VER = 'KH10';                                    // plaani vahekaardi tunnus (lahter T1)
var POSTID = '7';                                    // postituste (uus harjutus, nädala seis) valemite versioon; muutub, kui nende tekst muutub
var PUB_NAME = 'Kuu harjutus | Monthly challenge';
var DOC_NAME = 'Kuu harjutus · Reeglid | Rules';  // ühise tabeli nimi Drive'is
var T_GUIDE = 'Juhend | Guide', T_ROSTER = 'Nimekiri | Roster', T_BOARD = 'Ülevaade | Board',
    T_FAME = 'Autahvel | Fame', T_RULES = 'Reeglid | Rules', T_PLAN = 'Kuuharjutus';
var LANG = "'" + T_GUIDE + "'!$C$3";
var ET_M = ['Jaanuar', 'Veebruar', 'Märts', 'Aprill', 'Mai', 'Juuni', 'Juuli', 'August', 'September', 'Oktoober', 'November', 'Detsember'];
var ET_G = ['jaanuari', 'veebruari', 'märtsi', 'aprilli', 'mai', 'juuni', 'juuli', 'augusti', 'septembri', 'oktoobri', 'novembri', 'detsembri'];
var EN_S = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var IN = 'Osalen · In', PAUSE = 'Paus · Pause', REMOVE = 'Eemalda · Remove', CONFIRM = 'Kinnitan eemaldamise · Confirm removal';
var PUB_VER = 9;                                    // ühise tabeli kujunduse versioon
var LANG_LABEL = 'Keel / Language';
var KEEL = [[T_GUIDE, 'C3'], [T_ROSTER, 'D2'], [T_BOARD, 'C3'], [T_FAME, 'B3'], [T_RULES, 'C3']];   // kuu vahekaartidel C1
var CUR_LABEL = '▶ Praegune kuu · This month';
var N = 100;          // osalejate kohti (kuni v8 oli 50: vanem tabel saab read juurde, vt laienda_)
var N_VANA = 50;
var R0 = 5;           // kuu vahekaardil esimene osaleja (read 5–104)
var RR0 = 4;          // nimekirjas esimene nimi (read 4–103); kuu vahekaardi rida = nimekirja rida + 1
var FD = 4;           // veerg D = kuu 1. päev
var AW = 49;          // veerg AW: kuu vahekaardi seaded (read 1–20)
var FAME0 = 5, FAMEN = 36, FAME_GID = 29;   // Autahvel: kuude nimed A5:A40, vahekaardi gid veerus AC
var PL0 = 3, PLN = 24;                      // plaani read 3–26
var O_JUHIS = '2x päevad: kirjuta siia ainult päevade numbrid komaga, näiteks 7, 21. Tühi lahter tähendab, et sel kuul topeltpäevi pole. Kuu vahekaardi 2x-rida muutub kohe samaks ja lahtri märkusesse tuleb kinnitus. Kuu vahekaardil 2x-i lisada ei saa, skript võtab päevad alati siit.';
var C_LINK = 'C29', C_EMAIL = 'C30', C_PREVIEW = 'C31', C_LOOS_ARV = 'C32', C_LOOS = 'D32', C_LOOS_TULEMUS = 'E32', POST0 = 37;
var C_KUU = 'D33', C_KUU_TULEMUS = 'E33', C_PROOV = 'D34', C_PROOV_TULEMUS = 'E34', POST0_VANA = 35;   // KH5–KH8: postitused read 35–38 (KH9: 37–40 nagu praegu)
var PL_2X = 15;       // plaani tulp O: topeltpäevad (näiteks „7, 21“)
var PILETID = 40;      // kuu vahekaardi veerg AN: loosipiletid
var FAME_WIN = 10;    // Autahvli veerg J: loosivõitjad
var SEERIA = 50, KOHT = 51, KUU_TULPI = 51;   // kuu vahekaardi AX (päevi järjest) ja AY (koht edetabelis)
var EKS = 'Endine osaleja';                  // eemaldatu nimi lõppenud kuudes
var T_LOGI = 'Kuu harjutuse muudatused', VARU = 'Kuu harjutuse varukoopiad';   // privaatse tabeli logi, varukoopiate kaust
var ORANZ = ['#FFD9B3', '#9A4A0C'], VANA_KOLLANE = '#fff1c2';   // alla eesmärgi (v9; enne kollane)
var POSTS = ['Uus harjutus', 'Start', 'Nädala seis', 'Tulemused', 'Eesmärk täis'];
var NPOST = POSTS.length;     // postituste read POST0 … POST0+NPOST-1 (Eesmärk täis lisandus 27.10)
var MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
// Vana (v4) plaani eeltäidetud väärtused: need ei kirjuta uut plaani üle.
var V4 = {
  '2026-10': ['Kätekõverdused', 'Push-ups', 30, 50, 100, 'kätekõverdust', 'põlvedelt või käed laual', '100 või 30 kitsast', 'push-ups', 'on knees or hands on a table', '100 or 30 diamond'],
  '2026-11': ['Plank', 'Plank', 60, 120, 60, 'sekundit', '3 × 20 s', '60 s pingutatud plank', 'seconds', '3 × 20 s', '60 s RKC plank'],
  '2026-12': ['Püstolkükid', 'Pistol squats', 40, 50, 40, 'püstolkükki (mõlemad jalad kokku)', 'toolile', 'aeglaselt, toeta', 'pistol squats (both legs together)', 'to a chair', 'slow, no support']
};

// ================================================================ menüü

function menuu() {
  SpreadsheetApp.getUi().createMenu('Kuu harjutus')
    .addItem('Seadista', 'kuuHarjutusSeadista')
    .addItem('Ava ühine tabel', 'kuuHarjutusLink')
    .addSeparator()
    .addItem('Loo uus kuu vahekaart kohe', 'kuuHarjutusUusKuuleht')
    .addItem('Uuenda eelvaade', 'kuuHarjutusEelvaade')
    .addItem('Saada proov e-postiga', 'kuuHarjutusProov')
    .addSeparator()
    .addItem('Loosi võitjad', 'kuuHarjutusLoos')
    .addSeparator()
    .addItem('Lisa uus grupp', 'kuuHarjutusLisaGrupp')
    .addToUi();
}

// Selle skripti päästikud (ka vanade versioonide omad). Teiste skriptide päästikutesse ei puutu.
var MINU_PAASTIKUD = ['kuuHarjutusMenuu', 'kuuHarjutusOine', 'kuuHarjutusHommik', 'kuuHarjutusMuudatus', 'kuuHarjutusPlaan', 'kuuHarjutusYlevaade', 'kuuHarjutusNimekiri', 'kuuHarjutusKloon', 'kuuHarjutusVersioon', 'oine', 'hommik', 'muudatus'];

// Ühekordne seadistus. Võib käivitada ka mitu korda: olemasolevat ühist tabelit ta uuesti ei tee.
// Google peatab skripti 6 minuti pärast. Kui aega jääb väheks, jätab Seadista järgmise grupi tabeli uuenduse ja öise
// kontrolli pooleli. Järgmine Seadista jätkab sealt: selle koodiga (EHITUS) juba uuendatud tabeleid ta enam ei uuenda.
var AJAPIIR = 150000, HOOLDUSE_PIIR = 240000, SEADISTA_ALGUS = 0, JATKA = false;
function aegaOn_(piir) { return Date.now() - SEADISTA_ALGUS < piir; }
var POOLELI = 'Seadista jättis ajapuudusel osa tööd tegemata (Google lubab ühe käivituse jaoks 6 minutit). Skript teeb ülejäänu ise minuti pärast, sul pole vaja midagi teha.';

// Ühise tabeli uuendus uue koodi järgi. Tagastab vea teksti või ''.
function uuendaPub_(pub) {
  var props = props_(), viga = '';
  if (JATKA && props.getProperty('EHITUS:' + pub.getId()) === EHITUS) return '';
  try { varukoopia_(pub); } catch (err) {}                   // vanad koopiad prügikasti
  var lukk = LockService.getScriptLock();
  if (!lukk.tryLock(120000)) throw new Error('Skript on praegu hõivatud. Proovi minuti pärast uuesti.');
  var uv;
  try {
    try { sobita_(pub, tana_(), true, true); } catch (err) {}  // ootel nimed ja puuduvad liitumiskuupäevad enne uuendust
    uv = uuenda_(pub);
  } finally { lukk.releaseLock(); }
  if (uv.length) viga = 'Osa uuendusi jäi tegemata, käivita Seadista uuesti. (' + uv.join('; ') + ')';
  else props.setProperty('EHITUS:' + pub.getId(), EHITUS);
  return viga;
}

function seadista() {
  SEADISTA_ALGUS = Date.now();
  PropertiesService.getScriptProperties().setProperty('SEADISTA_KAIB', String(SEADISTA_ALGUS));
  try { return seadista1_(); } finally { PropertiesService.getScriptProperties().deleteProperty('SEADISTA_KAIB'); }
}

function seadista1_() {
  var priv = SpreadsheetApp.getActive();
  GRUPP_ = null; KUUD_ = null;
  var props = props_();
  JATKA = props.getProperty('SEADISTA_JATKA') === EHITUS;
  props.setProperty('PRIV_ID', priv.getId());
  tz_(priv);

  var plan = plaan_(priv), vana = null;
  if (!plan) {
    vana = priv.getSheetByName(T_PLAN);
    if (vana) vana.setName(vabaNimi_(priv, T_PLAN + ' (vana)'));
  }
  var pub = avalik_(), viga = '', vastTehtud = !pub;
  if (!pub) {
    pub = impordi_(pubNimi_(), kaust_(priv));
    props.setProperty('PUB_ID', pub.getId());
    props.setProperty('PUB_VER:' + pub.getId(), String(PUB_VER));
    props.setProperty('EHITUS:' + pub.getId(), EHITUS);
  }
  tz_(pub);
  if (pub.getName() !== pubNimi_()) pub.rename(pubNimi_());
  if (!vastTehtud) viga = uuendaPub_(pub);                  // olemasolev tabel saab uue koodiga uued tekstid ja kujunduse

  var mall = pub.getSheetByName(T_PLAN);
  if (!plan) {
    var src = mall, ajutine = null;
    if (!src) { ajutine = impordi_(PUB_NAME + ' (ajutine)', null); src = ajutine.getSheetByName(T_PLAN); }
    plan = src.copyTo(priv).setName(vabaNimi_(priv, T_PLAN));
    if (ajutine) DriveApp.getFileById(ajutine.getId()).setTrashed(true);
    if (plan.isSheetHidden()) plan.showSheet();
    plan.hideColumns(20, 2);
    priv.setActiveSheet(plan);
    priv.moveActiveSheet(1);
    [C_LOOS, C_KUU, C_PROOV].forEach(function (a1) { plan.getRange(a1).insertCheckboxes().setValue(false); });
    var on = plan.getRange(POST0, 2, NPOST, 1), onV = on.getValues();
    on.insertCheckboxes();
    on.setValues(onV.map(function (r) { return [r[0] !== false && String(r[0]).toUpperCase() !== 'FALSE']; }));
    if (vana) migreeri_(vana, plan);
    if (vana && /^KH([5-9]|10)$/.test(String(vana.getRange('T1').getValue()))) priv.deleteSheet(vana);   // kõik on uuel vahekaardil
    try { plan.autoResizeRows(PL0, PLN); } catch (err) {}
    props.setProperty('POSTID', POSTID);                      // uus vahekaart tuli praegusest mallist
  }
  if (mall) pub.deleteSheet(mall);
  plan.getRange(PL0 - 1, PL_2X).setNote(O_JUHIS);                                                  // juhis tulba O pealkirjal, ka juba olemasoleval vahekaardil
  try { postiValemid_(plan); } catch (err) { viga += (viga ? ' ' : '') + 'Postituste tekste ei saanud uuendada: ' + (err && err.message ? err.message : err); }
  try { auhinnad_(plan); } catch (err) { viga += (viga ? ' ' : '') + 'Auhindade tabelit ei saanud teha: ' + (err && err.message ? err.message : err); }

  var jagatud = true;
  try {
    DriveApp.getFileById(pub.getId()).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.EDIT);
  } catch (err) { jagatud = false; }
  plan.getRange(C_LINK).setValue(pub.getUrl());
  lingid_(pub);
  var dok = '';
  try { dok = reeglid_(pub); } catch (err) { viga = 'Reeglite dokumenti ei saanud teha: ' + (err && err.message ? err.message : err); }
  var teised = [];                                           // teised grupid: igaühel oma ühine tabel
  grupid_(priv).forEach(function (g) {
    if (!g || !grupiNimi_(g)) return;
    grupiga_(g, function () {
      try { var x = grupiSeadista_(priv, g); teised.push(x); if (x.viga) viga += (viga ? ' ' : '') + x.nimi + ': ' + x.viga; }
      catch (err) { viga += (viga ? ' ' : '') + grupiNimi_(g) + ': ' + (err && err.message ? err.message : err); }
    });
  });

  paastikud_(priv, [pub].concat(teised.map(function (x) { return x.pub; })).map(function (p) { return p.getId(); }));
  try { menuu(); } catch (err) {}

  var pooleli = teised.some(function (x) { return x.pooleli; });
  if (!pooleli && aegaOn_(HOOLDUSE_PIIR)) {
    try { hooldus_(); } catch (err) { viga += (viga ? ' ' : '') + String(err && err.message ? err.message : err); }
  } else pooleli = true;
  if (pooleli) {
    viga = POOLELI + (viga ? ' ' + viga : ''); props.setProperty('SEADISTA_JATKA', EHITUS);
    // Erik 2.11: „et ta ise käivituks mitu korda järjest“. Käsitsi Seadista jätkab ise minuti pärast (sama nagu uue koodi järel).
    if (!AUTO_JOOKS) try {
      var sp = PropertiesService.getScriptProperties();
      sp.setProperty('AUTO_OOTEL', EHITUS); sp.setProperty('AUTO_KORD', '0'); autoJargmine_(60 * 1000);
    } catch (err) {}
  }
  else { props.deleteProperty('SEADISTA_JATKA'); PropertiesService.getScriptProperties().setProperty('SEADISTATUD', EHITUS); }

  var url = pub.getUrl();
  var html = '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#2B241E">' +
    (pooleli ? '<p style="font-size:16px;color:#B00020"><b>Peaaegu valmis.</b> Skript teeb ülejäänu ise minuti pärast, sul pole vaja midagi teha.</p>'
             : '<p style="font-size:16px"><b>Valmis!</b> Ühine tabel on olemas ja hoiab end ise korras.</p>') +
    '<p><a href="' + url + '" target="_blank" style="font-weight:bold;color:#8B6B47">👉 Ava ühine tabel</a></p>' +
    '<p>Link osalejatele (kopeeri ja pane WhatsAppi grupi kirjeldusse):<br>' +
    '<input value="' + url + '" readonly onclick="this.select()" style="width:100%;padding:6px;font-size:13px"></p>' +
    (jagatud ? '' : '<p style="color:#B00020">Jagamine ei õnnestunud. Ava ühine tabel → Jaga → Üldine juurdepääs: ' +
      '„Kõik, kellel on link“ ja roll „Redigeerija“.</p>') +
    teised.map(function (x) {
      return '<p><b>' + html_(x.nimi) + '</b>: <a href="' + x.pub.getUrl() + '" target="_blank" style="font-weight:bold;color:#8B6B47">👉 ava ühine tabel</a><br>' +
        '<input value="' + x.pub.getUrl() + '" readonly onclick="this.select()" style="width:100%;padding:6px;font-size:13px">' +
        (x.jagatud ? '' : '<br><span style="color:#B00020">Jagamine ei õnnestunud, jaga see tabel lingiga ise.</span>') + '</p>';
    }).join('') +
    '<p>Postitused tulevad sulle e-kirjaga: uus harjutus 20. kuupäeval, start 1. kuupäeval, nädala seis ' +
    'pühapäeviti ja tulemused 3. kuupäeval. Plaan on vahekaardil „Kuuharjutus“.</p>' +
    (dok ? '<p>Reeglid dokumendina (link on ka vahekaardil „Reeglid“): <a href="' + dok + '" target="_blank">ava</a></p>' : '') +
    (viga ? '<p style="color:#B00020">Märkus: ' + html_(viga) + '</p>' : '') + '</div>';
  try {
    SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(480).setHeight(360 + 90 * teised.length), 'Kuu harjutus');
  } catch (err) { Logger.log('Ühine tabel: ' + url + (viga ? '\n' + viga : '')); }
  return viga;
}

function naitaLinki() {
  var ui = SpreadsheetApp.getUi(), lingid = koigile_(null, function () {
    var pub = avalik_();
    return pub ? { nimi: GRUPP_ ? GRUPP_.nimi : '', url: pub.getUrl() } : null;
  }).filter(Boolean);
  if (!lingid.length) { ui.alert('Ühist tabelit veel pole. Vali „Kuu harjutus → Seadista“.'); return; }
  ui.showModalDialog(HtmlService.createHtmlOutput(
    '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5">' + lingid.map(function (l) {
      return '<p><a href="' + l.url + '" target="_blank" style="font-weight:bold;color:#8B6B47">👉 Ava ' + (l.nimi ? html_(l.nimi) + ' grupi' : '') + ' ühine tabel</a><br>' +
        'Link osalejatele:<br><input value="' + l.url + '" readonly onclick="this.select()" style="width:100%;padding:6px"></p>';
    }).join('') + '</div>').setWidth(440).setHeight(60 + 110 * lingid.length), 'Kuu harjutus');
}

// Teeb puuduva kuu vahekaardi kohe: kõigepealt selle kuu oma, siis järgmise kuu oma.
function looUusKuuleht() {
  SpreadsheetApp.getUi().alert(looKuuKohe_().tekst);
}

function looKuuKohe_() {
  var pub = avalik_(), plan = plaan_();
  if (!pub || !plan) return { tekst: 'Vali enne „Kuu harjutus → Seadista“.' };
  KUUD_ = null;
  var t = tana_(), d = ymd_(t), k = kuuLeht_(pub, d[0], d[1]) ? jargmine_(d[0], d[1]) : [d[0], d[1]];
  var nimi = ET_M[k[1] - 1] + ' ' + k[0];
  if (kuuLeht_(pub, k[0], k[1])) return { tekst: 'Vahekaart „' + lehenimi_(k[0], k[1]) + '“ on ühises tabelis juba olemas.' };
  var cfg = planRida_(plan, k[0], k[1]);
  if (!cfg) return { tekst: 'Kirjuta enne vahekaardile „Kuuharjutus“ kuu ' + nimi + ' harjutus ja numbrid (tulbad C–H).' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) return { tekst: 'Skript on praegu hõivatud. Proovi minuti pärast uuesti.' };
  try { looKuu_(pub, k[0], k[1], cfg, t, topelt_(plan, k[0], k[1])); } finally { lock.releaseLock(); }
  return { tekst: 'Valmis: ühises tabelis on nüüd vahekaart „' + lehenimi_(k[0], k[1]) + '“. (' + Utilities.formatDate(new Date(), TZ, 'd.MM HH:mm') + ')' };
}

// Arvutab eelvaate numbrid lahtri C31 kuupäeva järgi.
function uuendaEelvaade() {
  var pub = avalik_(), plan = plaan_();
  if (!pub || !plan) { SpreadsheetApp.getUi().alert('Vali enne „Kuu harjutus → Seadista“.'); return; }
  var d0 = toSerial_(plan.getRange(C_PREVIEW).getValue());
  if (d0 === null) { plan.getRange(C_PREVIEW).setFormula('=TODAY()'); d0 = tana_(); }
  statistika_(plan, pub, d0);
  SpreadsheetApp.flush();
  plan.getParent().toast('Eelvaade on uuendatud.', 'Kuu harjutus', 5);
}

// Saadab kõik sisse lülitatud postitused kohe sulle (eelvaate kuupäeva järgi).
function saadaProov() {
  var plan = plaan_();
  if (!plan || !avalik_()) { SpreadsheetApp.getUi().alert('Vali enne „Kuu harjutus → Seadista“.'); return; }
  SpreadsheetApp.getUi().alert(saadaProov_(plan).tekst);
}

function saadaProov_(plan) {
  var pub = avalik_();
  if (!pub) return { tekst: 'Vali enne „Kuu harjutus → Seadista“.' };
  var d0 = toSerial_(plan.getRange(C_PREVIEW).getValue());
  if (d0 === null) { plan.getRange(C_PREVIEW).setFormula('=TODAY()'); d0 = tana_(); }
  statistika_(plan, pub, d0);
  SpreadsheetApp.flush();
  var rows = plan.getRange(POST0, 1, NPOST, 12).getValues(), to = saaja_(plan), saadetud = [], vahele = [];
  rows.forEach(function (r, i) {
    if (r[1] !== true) return;
    var et = String(r[4]), en = String(r[11]);
    if (!et || et.charAt(0) === '(') { vahele.push(POSTS[i] + ' ' + et); return; }
    saada_(to, POSTS[i], et, en, true, i === 3 ? kysitlus_(eelmine_.apply(null, ymd_(d0).slice(0, 2))) : null);
    saadetud.push(POSTS[i]);
  });
  return { tekst: (saadetud.length ? 'Saatsin aadressile ' + to + ': ' + saadetud.join(', ') + '.' : 'Ühtegi postitust ei saadetud.') +
    (vahele.length ? ' Vahele jäi: ' + vahele.join('; ') : '') + ' (' + Utilities.formatDate(new Date(), TZ, 'd.MM HH:mm') + ')' };
}

// ================================================================ päästikud

// Iga öö kell 0–1.
function oine() {
  try { hooldus_(); } finally {
    try { koondSaada_(26 * 3600 * 1000); } catch (err) { Logger.log(err); }   // varu: kui hommikune töö jäi vahele, ei jää kirjad seisma
  }
}

// Iga päev kell 10 (10.00–10.15): postitused ja meeldetuletused; numbrid arvutatakse sel ajal uuesti.
function hommik() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(120000)) throw new Error('Skript oli hõivatud.');
  try {
    var vead = [];
    koigile_(null, function () { try { hommik1_(); } catch (err) { vead.push(err && err.message ? err.message : String(err)); } });
    koondSaada_();                                          // Erik 6.12: kõik selle päeva kirjad (ka öised) ühes kirjas
    if (vead.length) throw new Error(vead.join(' | '));
  } finally { lock.releaseLock(); }
}

function hommik1_() {
  {
    var pub = avalik_(), plan = plaan_();
    if (!pub || !plan) return;
    var t = tana_(), d = ymd_(t), nx = jargmine_(d[0], d[1]), pv = eelmine_(d[0], d[1]);
    try { kommentaarid_(pub); } catch (err) {}                // vead tulevad öise hoolduse teatesse
    plan.getRange(C_PREVIEW).setFormula('=TODAY()');
    statistika_(plan, pub, t);
    SpreadsheetApp.flush();
    var props = props_(), to = saaja_(plan);
    var rows = plan.getRange(POST0, 1, NPOST, 12).getValues();
    var paev = new Date(Date.UTC(d[0], d[1] - 1, d[2])).getUTCDay();   // 0 = pühapäev
    var todo = [];
    if (d[2] >= 20 && kuuLeht_(pub, nx[0], nx[1])) todo.push([0, 'uus:' + nx[0] + '-' + nx[1]]);
    if (d[2] <= 2 && kuuLeht_(pub, d[0], d[1])) todo.push([1, 'start:' + d[0] + '-' + d[1]]);
    if (paev === 0 && d[2] > 2 && kuuLeht_(pub, d[0], d[1])) todo.push([2, 'nadal:' + t]);
    if (d[2] >= 3 && d[2] <= 5 && kuuLeht_(pub, pv[0], pv[1])) todo.push([3, 'tulemused:' + pv[0] + '-' + pv[1]]);
    if (kuuLeht_(pub, d[0], d[1])) todo.push([4, 'eesmark:' + d[0] + '-' + d[1]]);   // kord kuus; tekst on „(…“, kuni eesmärk pole täis
    todo.forEach(function (x) {
      var r = rows[x[0]], et = String(r[4]), en = String(r[11]);
      if (props.getProperty(x[1]) || r[1] !== true || !et || et.charAt(0) === '(') return;
      saada_(to, POSTS[x[0]], et, en, false, x[0] === 3 ? kysitlus_(pv) : null);
      props.setProperty(x[1], new Date().toISOString());
    });
    var proovi = function (fn) { try { fn(); } catch (err) { Logger.log(err); } };
    proovi(function () { kaitseKoik_(pub, t); });                  // lukud ka siis, kui öine hooldus jäi pooleli
    if (!GRUPP_) proovi(function () { if (d[2] >= 28) jargmineKuu_(plan, d, props, to); });   // teise grupi plaan tuleb põhiplaanist
    if (paev === 0) proovi(function () { vaiksed_(pub, t, props, to); });
    proovi(function () { tervis_(props, t, to); });
    if (!GRUPP_) meeldetuleta_(pub, plan, t, props, to);
  }
}

// Kuu 28. päeval: kui järgmise kuu harjutus on plaanis kirjutamata, kopeerin selle kuu oma (tulbad C–N) ja annan teada.
function jargmineKuu_(plan, d, props, to) {
  var n = jargmine_(d[0], d[1]), key = 'autoplaan:' + n[0] + '-' + n[1];
  if (props.getProperty(key)) return;
  var i = planiRida_(plan, n[0], n[1]), j = planiRida_(plan, d[0], d[1]);
  if (i < 0 || j < 0 || str_(plan.getRange(PL0 + i, 3).getValue()) || !planRida_(plan, d[0], d[1])) return;
  plan.getRange(PL0 + i, 3, 1, 12).setValues(plan.getRange(PL0 + j, 3, 1, 12).getValues().map(function (r) { return r.map(txt_); }));
  props.setProperty(key, new Date().toISOString());
  var g = ET_G[n[1] - 1], ex = str_(plan.getRange(PL0 + j, 3).getValue());
  var tekst = g.charAt(0).toUpperCase() + g.slice(1) + ' harjutus oli plaanis kirjutamata, seepärast panin sinna sama harjutuse mis praegu (' + ex + ').' +
    '\n\nKui tahad teist harjutust, muuda vahekaardil „Kuuharjutus“ ' + g + ' rida. Uus kuu vahekaart tuleb ühisesse tabelisse järgmisel ööl.';
  kiri_({ to: to, subject: 'Kuu harjutus: ' + g + ' harjutus on sama mis praegu', body: tekst,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">' + html_(tekst) + '</div>', name: 'Kuu harjutus' });
}

// Pühapäeval: kes pole viimasel 3 päeval midagi kirja pannud (liitunud vähemalt 3 päeva tagasi). Ainult sulle.
function vaiksed_(pub, t, props, to) {
  var key = 'vaiksed:' + t;
  if (props.getProperty(key)) return;
  var m = kuulehed_(pub, true).filter(function (x) { return !x.frozen && x.start <= t - 3 && t <= x.end + 1; }).pop();
  if (!m) return;
  var liit = pub.getSheetByName(T_ROSTER).getRange(RR0, 4, N, 1).getValues();
  var v = m.sh.getRange(R0, 1, N, FD + 30).getValues(), a = t - 3 - m.start, nimed = [];
  v.forEach(function (r, k) {
    var nimi = str_(r[0]), j = toSerial_(liit[k][0]);
    if (!nimi || (j !== null && j > t - 3)) return;
    var tyhi = true;
    for (var c = a; c < a + 3 && c < m.days; c++) if (str_(r[FD - 1 + c]) !== '') tyhi = false;
    if (tyhi) nimed.push(nimi);
  });
  props.setProperty(key, new Date().toISOString());
  if (!nimed.length) return;
  var tekst = 'Viimasel 3 päeval pole kirja pannud (' + nimed.length + '):\n' + nimed.join('\n') +
    '\n\nVõib-olla tasub neile meelde tuletada. Seda kirja näed ainult sina.';
  kiri_({ to: to, subject: 'Kuu harjutus: ' + nimed.length + ' inimest on 3 päeva vaiksed', body: tekst,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">' + html_(tekst) + '</div>', name: 'Kuu harjutus' });
}

// Kui öine hooldus pole 30 tundi õnnestunud, saad kirja (kord päevas).
function tervis_(props, t, to) {
  var ok = Number(props.getProperty('OINE_OK')) || 0;
  if (!ok || Date.now() - ok < 30 * 3600 * 1000 || props.getProperty('TERVIS') === String(t)) return;
  var viga = props.getProperty('OINE_VIGA') || 'öine hooldus ei käivitunud';
  var tekst = 'Kuu harjutuse öine hooldus pole alates ' + Utilities.formatDate(new Date(ok), TZ, 'd.MM HH:mm') + ' õnnestunud.\n\nPõhjus: ' + viga +
    '\n\nAva oma tabel ja vali „Kuu harjutus → Seadista“. Kui see ei aita, saada see kiri edasi sellele, kes skripti tegi.';
  kiri_({ to: to, subject: 'Kuu harjutus: öine hooldus ei tööta', body: tekst,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">' + html_(tekst) + '</div>', name: 'Kuu harjutus' });
  props.setProperty('TERVIS', String(t));
}

// Tulemuste kirjale lisaks: küsimus, kuidas harjutus sobis (vasta emojiga).
function kysitlus_(k) {
  var g = ET_G[k[1] - 1], en = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][k[1] - 1];
  return ['📊 Kuidas ' + g + ' harjutus sobis? Vasta emojiga:\n😴 liiga kerge\n👌 paras\n🥵 liiga raske',
          '📊 How was the ' + en + ' exercise? Reply with an emoji:\n😴 too easy\n👌 just right\n🥵 too hard'];
}

// Käivitub, kui keegi muudab ühist tabelit.
function muudatus(e) {
  if (!e || !e.range) return;
  try { if (e.source) PropertiesService.getScriptProperties().setProperty('MUUDATUS_AEG:' + e.source.getId(), String(Date.now())); } catch (err) {}
  var g = e.source ? PropertiesService.getScriptProperties().getProperty('GRUPP:' + e.source.getId()) : null;
  // Erik 4.11: Eriku tulemus ei jõudnud kohe Swedi. Kopeerimine käib ka siis, kui muu töötlus viskas vea.
  var tee = function () { try { muudatus1_(e); } finally { kloonEdasi_(e); } };
  if (g) return grupiga_(g, tee);
  GRUPP_ = null;
  tee();
}

function muudatus1_(e) {
  var sh = e.range.getSheet(), nimi = sh.getName(), row = e.range.getRow(), col = e.range.getColumn();
  logi_(e);
  if (row <= 3) {                                            // keelevalik: kõik vahekaardid vahetavad keelt
    var a1 = keeleLahter_(sh);
    if (a1) {
      var c = sh.getRange(a1);
      if (row === c.getRow() && col === c.getColumn()) { keel_(e.source, str_(c.getValue())); return; }
    }
  }
  if (nimi === T_BOARD) {                                    // teise kuu ülevaade kehtib 5 minutit
    if (row === 4 && col === 3 && str_(sh.getRange('C4').getValue()) !== CUR_LABEL) ylevaateTaimer_();
    return;
  }
  if (nimi === T_ROSTER) {
    if (e.range.getLastColumn() < 2 || (col > 3 && !(EPOST_UUS && col <= EP && e.range.getLastColumn() >= EP)) || e.range.getLastRow() < RR0) return;
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(25000)) { nimekiriTaimer_(); return; }   // Erik 3.10: nimi jäi ilma kuupäevata; proovi umbes minuti pärast uuesti, mitte alles öösel
    var teated = [];
    try {
      laienda_(e.source); teated = sobita_(e.source, tana_(), true);
      if (pausidLoppu_(e.source, tana_(), true))               // Erik 3.11: uus nimi kohe pausil olijate ette, mitte alles öösel
        try { e.source.toast('Nimi tõsteti pausil olijate ette, et kuu vahekaardile ei jääks tühje ridu. / The name moved above the paused people, so the month tab has no empty rows.', 'Kuu harjutus', 10); } catch (err) {}
    } finally { lock.releaseLock(); }
    teata_(e, teated);
    return;
  }
  if (row < R0 && e.range.getLastRow() >= 4 && row <= 4 && col < FD + 31 && e.range.getLastColumn() >= FD) topeltTagasi_(e, sh);
  if (row < R0 || sh.getMaxColumns() < AW || sh.getRange(1, AW).getValue() !== 'KUULEHT') return;   // edasi ainult kuu vahekaardid
  if (e.range.getLastColumn() >= FD && col < FD + 31) { puhastaPaevad_(e.range); if (col >= FD) return; }
  if (e.range.getNumRows() !== 1 || e.range.getLastColumn() !== col) return;
  if (col === 2) tase_(e, sh, tana_());
  else if (col === 3 && !tiim_(e, sh, tana_())) {            // tiimi nimi: liigsed tühikud ära, et sama tiim loeks samaks
    var v = e.range.getValue(), s = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : v;
    if (s !== v) e.range.setValue(txt_(s));
  }
}

// Kuu vahekaardi 2x-rida muudab ainult plaan (tulp O). Käsitsi muudatus võetakse kohe tagasi.
function topeltTagasi_(e, sh) {
  var m = kuuInfo_(sh);
  if (!m) return;
  var plan = plaan_(), d = ymd_(m.start);
  if (!plan) return;
  if (topeltKuusse_(m, topelt_(plan, d[0], d[1])))
    teata_({ range: sh.getRange(4, FD), source: e.source }, ['2x päevi saab muuta ainult plaani vahekaardil (tulp O). Siin tehtud muudatus võeti tagasi.']);
}

// Eriku tulemused: põhigrupis tehtud muudatus läheb kohe samaks ka teiste gruppide tabelisse.
// Teises grupis Eriku rida (tase ja päevad) muuta ei saa, see võetakse põhigrupist tagasi. Tiim jääb igal grupil oma.
var KLOON = 'Erik';
function kloonEdasi_(e) {
  var r = e.range, sh = r.getSheet();
  if (r.getLastRow() < R0 || r.getRow() >= R0 + N || r.getLastColumn() < 2 || r.getColumn() >= FD + 31) return;
  if (r.getColumn() === 3 && r.getLastColumn() === 3) return;
  var m = kuuInfo_(sh);
  if (!m || m.frozen) return;
  var k = kloonRida_(e.source);
  if (k < 0 || R0 + k < r.getRow() || R0 + k > r.getLastRow()) return;
  var lock = LockService.getScriptLock(), muutus = false;
  if (!lock.tryLock(20000)) { kloonTaimer_('lukk'); return; }   // Erik 4.11: ei jää enam ööd ootama, proovib minuti pärast uuesti
  try { muutus = kloon_(tana_(), m.start); }
  catch (err) { kloonTaimer_(err && err.message ? err.message : String(err)); }
  finally { lock.releaseLock(); }
  if (GRUPP_ && muutus) teata_({ range: sh.getRange(R0 + k, Math.max(r.getColumn(), 2)), source: e.source },
    [KLOON + ' kirjutab oma tulemused põhigrupi tabelisse ja need tulevad siia ise. Siin tehtud muudatus võeti tagasi. / ' +
     KLOON + '\'s results come from the main group\'s sheet, so this change was undone.']);
}

// Kopeerimine jäi tegemata (skript oli hõivatud või tuli viga): umbes minuti pärast proovitakse uuesti (kuni 10 korda),
// minutikontroll teeb sama, kui ühekordne päästik peaks kaduma. Viimane abinõu on öine samm.
var KLOON_PAASTIK = 'kuuHarjutusKloon';
function kloonTaimer_(miks) {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('KLOON_OOTEL')) p.setProperty('KLOON_OOTEL', String(Date.now()));
  try { Logger.log('Eriku kopeerimine ootel: ' + miks); } catch (err) {}
  try {
    if (ScriptApp.getProjectTriggers().some(function (x) { return x.getHandlerFunction() === KLOON_PAASTIK; })) return;
    ScriptApp.newTrigger(KLOON_PAASTIK).timeBased().after(60 * 1000).create();
  } catch (err) {}
}
function kloonOotel() {
  var p = PropertiesService.getScriptProperties();
  try { ScriptApp.getProjectTriggers().forEach(function (x) { if (x.getHandlerFunction() === KLOON_PAASTIK) ScriptApp.deleteTrigger(x); }); } catch (err) {}
  if (!p.getProperty('KLOON_OOTEL') || !p.getProperty('PRIV_ID')) return;
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) { kloonUuesti_(p, 'lukk'); return; }
  try {
    GRUPP_ = null; KUUD_ = null;
    kloon_(tana_());
    p.deleteProperty('KLOON_OOTEL'); p.deleteProperty('KLOON_PROOVID');
  } catch (err) { kloonUuesti_(p, err && err.message ? err.message : String(err)); }
  finally { lock.releaseLock(); }
}
function kloonUuesti_(p, miks) {
  var n = Number(p.getProperty('KLOON_PROOVID')) || 0;
  if (n >= 10) { p.deleteProperty('KLOON_OOTEL'); p.deleteProperty('KLOON_PROOVID'); return; }   // öine samm teeb ära
  p.setProperty('KLOON_PROOVID', String(n + 1));
  kloonTaimer_(miks);
}

// Eriku koht nimekirjas (0 …), -1 kui teda pole.
function kloonRida_(pub) {
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro) return -1;
  var v = ro.getRange(RR0, 2, N, 1).getValues();
  for (var k = 0; k < N; k++) if (str_(v[k][0]).toLowerCase() === KLOON.toLowerCase()) return k;
  return -1;
}

// Kas kuu vahekaardi real k on Erik (pausi ajal on nimi tühi)?
function kloonKuus_(m, k) { return str_(m.sh.getRange(R0 + k, 1).getValue()).toLowerCase() === KLOON.toLowerCase(); }

// Kopeerib Eriku taseme ja päevad põhigrupi lukustamata kuudest (algus = ainult see kuu) teiste gruppide samadesse kuudesse.
// Kui teises grupis Erikut veel pole, lisab skript ta sealsesse nimekirja. Tagastab true, kui midagi muutus.
function kloon_(t, algus) {
  var priv = privaatne_(), teised = grupid_(priv).slice(1), muutus = false;
  if (!teised.length) return false;
  var allikas = grupiga_(null, function () {
    var pub = avalik_(), k = pub ? kloonRida_(pub) : -1;
    if (k < 0) return [];
    return kuulehed_(pub, true).filter(function (m) {
      return !m.frozen && t <= m.end + 1 && (!algus || m.start === algus) && kloonKuus_(m, k);
    }).map(function (m) {
      var r = m.sh.getRange(R0 + k, 2, 1, 33);
      return { start: m.start, v: r.getValues()[0], f: r.getNumberFormats()[0] };
    });
  });
  if (!allikas.length) return false;
  teised.forEach(function (g) {
    grupiga_(g, function () {
      var pub = avalik_();
      if (!pub) return;
      var k = kloonRida_(pub);
      if (k < 0) {
        var ro = pub.getSheetByName(T_ROSTER), v = ro ? ro.getRange(RR0, 2, N, 4).getValues() : [];
        for (var i = 0; i < v.length && k < 0; i++) if (!str_(v[i][0]) && !str_(v[i][3])) k = i;
        if (k < 0) return;                                   // nimekiri on täis
        ro.getRange(RR0 + k, 2).setValue(KLOON);
        sobita_(pub, t, true);
        k = kloonRida_(pub);
        if (k < 0) return;
        muutus = true;
      }
      allikas.forEach(function (a) {
        var m = kuulehed_(pub, true).filter(function (x) { return x.start === a.start && !x.frozen; })[0];
        if (!m || !kloonKuus_(m, k)) return;
        var r = m.sh.getRange(R0 + k, 2, 1, 33), v = r.getValues()[0], f = r.getNumberFormats()[0];
        var erinev = function (i) { return String(v[i]) !== String(a.v[i]) || f[i] !== a.f[i]; };
        if (erinev(0)) {
          m.sh.getRange(R0 + k, 2).setValue(txt_(a.v[0])).setNumberFormat(a.f[0]);
          muutus = true;
        }
        for (var j = 2; j < 33; j++) if (erinev(j)) {
          m.sh.getRange(R0 + k, FD, 1, 31).setNumberFormats([a.f.slice(2)]);
          reeglitaKirjuta_(m.sh.getRange(R0 + k, FD, 1, 31), function (x) { x.setValues([a.v.slice(2).map(txt_)]); });
          muutus = true;
          break;
        }
      });
    });
  });
  return muutus;
}

// Teade jääb lahtri märkusena näha (telefonis toasti ei näe). Öösel kustuvad.
function teata_(e, teated) {
  if (!teated || !teated.length) return;
  var tekst = teated.join('\n\n');
  try { e.range.getCell(1, 1).setNote('Kuu harjutus:\n' + tekst); } catch (err) {}
  try { e.source.toast(tekst, 'Kuu harjutus', 10); } catch (err) {}
}

// Päevade lahtrid: „j“ → „J“, tühikud ära, kellaaeg (1:30) → sekundid (90). Kleepimise kaitse (Erik 13.10): valem asendub oma
// väärtusega ja lahtrisse jääb ainult number 0–999, J (kuni 2 rea kohta), H või X (ainult enne liitumist), muu kustub.
// Kleepimine ei kontrolli lahtri reeglit ja toob kaasa allika reegli, seega pannakse päevade reegel ka tagasi.
function puhastaPaevad_(rng) {
  var sh = rng.getSheet(), m = kuuInfo_(sh);
  if (!m) return;
  var r0 = Math.max(rng.getRow(), R0), r1 = Math.min(rng.getLastRow(), R0 + N - 1), c0 = Math.max(rng.getColumn(), FD), c1 = Math.min(rng.getLastColumn(), FD + 30);
  if (r1 < r0 || c1 < c0) return;
  var r = sh.getRange(r0, c0, r1 - r0 + 1, c1 - c0 + 1);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;                            // öine hooldus teeb tüübikontrolli hiljem
  try {
    if (!paevadeKontroll_(m, r, true) && r.getNumRows() * r.getNumColumns() > 1) paevaReeglid_(sh);
  } finally { lock.releaseLock(); }
}

// Kontrollib päevalahtreid. ranged: ka J-piir ja X-reegel (muudatuse ajal); öösel ainult tüüp ja valemid.
// Tagastab true, kui midagi kirjutati (siis pandi ka reegel tagasi).
function paevadeKontroll_(m, r, ranged) {
  var sh = m.sh, v = r.getValues(), f = r.getFormulas(), d = null, muutus = false, vorm = [];
  var r0 = r.getRow(), c0 = r.getColumn(), liitus = null;
  var uus = v.map(function (row, i) {
    var jArv = null;
    return row.map(function (x, j) {
      var y = paevaVaartus_(x, function () { return (d = d || r.getDisplayValues())[i][j]; });
      if (typeof y === 'string' && /^\d+([.,]\d+)?$/.test(y)) y = Number(y.replace(',', '.'));
      var ok = y === '' || y === null || (typeof y === 'number' && isFinite(y) && y >= 0 && y < 1000 && (!m.plank || plankOk_(y) || koikLoeb_(eripaev_(m, c0 + j - FD + 1)))) || y === 'H' || y === 'J' || y === 'X';
      if (ok && ranged && y === 'X') {
        if (!liitus) { var ro = sh.getParent().getSheetByName(T_ROSTER); liitus = ro ? ro.getRange(RR0, 4, N, 1).getValues() : []; }
        var lj = liitus[r0 + i - R0] ? toSerial_(liitus[r0 + i - R0][0]) : null;
        ok = m.start + (c0 + j - FD) < Math.max(lj || 0, m.start);
      }
      if (ok && ranged && y === 'J') {
        if (jArv === null) {                                   // J-sid selles reas väljaspool kleebitud ala
          var rida = sh.getRange(r0 + i, FD, 1, 31).getValues()[0];
          jArv = rida.filter(function (z, k) { return k < c0 - FD || k >= c0 - FD + v[i].length ? String(z).trim().toUpperCase() === 'J' : false; }).length;
        }
        if (jArv >= 2) ok = false; else jArv++;
      }
      if (!ok) y = '';
      if (typeof y === 'number' && (f[i][j] || x instanceof Date)) vorm.push([i, j]);
      if (y !== x || f[i][j]) muutus = true;
      return y === null ? '' : y;
    });
  });
  if (!muutus) return false;
  reeglitaKirjuta_(r, function (x) { x.setValues(uus.map(function (row) { return row.map(txt_); })); });
  vorm.forEach(function (p) { r.getCell(p[0] + 1, p[1] + 1).setNumberFormat('0'); });
  return true;
}

function paevaVaartus_(x, kuva) {
  if (x instanceof Date) {
    var m = String(kuva()).trim().match(/^(\d+):(\d{2})(?::(\d{2}))?(?:\s*([AP])\.?M\.?)?$/i);   // ka „1:30:00 AM“
    if (!m) return x;
    if (m[4]) m[1] = String(Number(m[1]) % 12 + (/p/i.test(m[4]) ? 12 : 0));
    return Number(m[3] || 0) ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : Number(m[1]) * 60 + Number(m[2]);
  }
  if (typeof x !== 'string') return x;
  var s = x.replace(/\s+/g, ' ').trim();
  if (/^[jhx]$/i.test(s)) return s.toUpperCase();
  return s;
}

// Iga muudatus läheb privaatse tabeli vahekaardile „Muudatused“ (viimased 5000 rida).
function logi_(e) {
  try {
    var id = props_().getProperty('PRIV_ID');
    if (!id) return;
    var priv = SpreadsheetApp.openById(id), lg = priv.getSheetByName(T_LOGI);
    if (!lg) {
      lg = priv.insertSheet(T_LOGI);
      lg.getRange(1, 1, 1, 5).setValues([['Aeg', 'Vahekaart', 'Lahter', 'Oli', 'Sai']]).setFontWeight('bold');
      lg.setFrozenRows(1);
    }
    var r = e.range, n = r.getNumRows() * r.getNumColumns();
    var uus = e.value !== undefined ? e.value : n === 1 ? r.getValue() : '(' + n + ' lahtrit)';
    lg.appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), (GRUPP_ ? GRUPP_.nimi + ' · ' : '') + r.getSheet().getName(), r.getA1Notation(),
      txt_(e.oldValue === undefined ? '' : e.oldValue), txt_(uus === undefined ? '' : uus)]);
  } catch (err) {}
}

// Nimekirja muudatus jäi teise käivituse (näiteks Seadista või öise kontrolli) taha ootama: sama grupi kõik ootel nimed
// sobitatakse umbes minuti pärast. Viie nurjunud katse järel jääb see öise kontrolli hooleks.
function nimekiriTaimer_() {
  var tr = ScriptApp.getProjectTriggers().filter(function (x) { return x.getHandlerFunction() === 'kuuHarjutusNimekiri'; });
  if (tr.length) return;
  ScriptApp.newTrigger('kuuHarjutusNimekiri').timeBased().after(60 * 1000).create();
}

function nimekiri() {
  ScriptApp.getProjectTriggers().forEach(function (x) { if (x.getHandlerFunction() === 'kuuHarjutusNimekiri') ScriptApp.deleteTrigger(x); });
  var p = PropertiesService.getScriptProperties(), lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) {
    var n = Number(p.getProperty('NIMEKIRI_PROOVID')) || 0;
    if (n < 5) { p.setProperty('NIMEKIRI_PROOVID', String(n + 1)); nimekiriTaimer_(); }
    return;
  }
  try {
    p.deleteProperty('NIMEKIRI_PROOVID');
    koigile_(null, function () {
      var pub = avalik_();
      if (pub) { laienda_(pub); sobita_(pub, tana_(), true, true); pausidLoppu_(pub, tana_(), true); }
    });
  } finally { lock.releaseLock(); }
}

function ylevaateTaimer_() {
  var props = props_(), vana = Number(props.getProperty('YLEVAADE')) || 0;
  props.setProperty('YLEVAADE', String(Date.now()));
  var tr = ScriptApp.getProjectTriggers().filter(function (x) { return x.getHandlerFunction() === 'kuuHarjutusYlevaade'; });
  if (tr.length && Date.now() - vana < 10 * 60 * 1000) return;
  tr.forEach(function (x) { ScriptApp.deleteTrigger(x); });   // vana päästik jäi kuidagi alles
  ScriptApp.newTrigger('kuuHarjutusYlevaade').timeBased().after(5 * 60 * 1000).create();
}

// 5 minutit pärast viimast valikut läheb Ülevaade tagasi praegusele kuule.
function ylevaade() {
  var aeg = Number(props_().getProperty('YLEVAADE')) || 0, jaanud = aeg + 5 * 60 * 1000 - Date.now();
  ScriptApp.getProjectTriggers().forEach(function (tr) { if (tr.getHandlerFunction() === 'kuuHarjutusYlevaade') ScriptApp.deleteTrigger(tr); });
  if (jaanud > 30000) { ScriptApp.newTrigger('kuuHarjutusYlevaade').timeBased().after(jaanud).create(); return; }
  koigile_(null, function () {
    var pub = avalik_(), b = pub && pub.getSheetByName(T_BOARD);
    if (b && str_(b.getRange('C4').getValue()) !== CUR_LABEL) b.getRange('C4').setValue(CUR_LABEL);
  });
}

// Öine hooldus: nimekiri, kuu lõpp, uus kuu, plaani muudatused, lukud, numbrid.
function hooldus_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(120000)) throw new Error('Skript oli hõivatud, proovin järgmisel ööl uuesti.');
  try {
    var vead = [];
    koigile_(null, function () {
      try { hooldus1_(); } catch (err) { vead.push(err && err.message ? err.message : String(err)); }
    });
    if (vead.length) throw new Error(vead.join(' | '));
  } finally { lock.releaseLock(); }
}

function hooldus1_() {
  {
    var pub = avalik_();
    if (!pub) throw new Error('Ühist tabelit' + (GRUPP_ ? ' (' + GRUPP_.nimi + ')' : '') + ' ei leitud. Vali privaatses tabelis „Kuu harjutus → Seadista“.');
    var priv = privaatne_(), plan = plaan_(priv), t = tana_(), vead = [];
    var samm = function (nimi, fn) {
      try { fn(); } catch (err) { vead.push(nimi + ': ' + (err && err.message ? err.message : err)); }
    };
    samm('ajavöönd', function () { tz_(pub); tz_(priv); });
    samm('vanad koopiad', function () { varukoopia_(pub); });
    samm('read', function () { laienda_(pub); });
    samm('e-posti veerg', function () { epostVeerg_(pub); });
    samm('keel', function () { keel_(pub, 'Eesti'); });           // igaüks valib keele ise, hommikul on see jälle eesti
    samm('lõppenud kuu', function () { kuulehed_(pub, true).forEach(function (m) { if (!m.frozen && t > m.end) staatiline_(m); }); });
    samm('nimekiri', function () { sobita_(pub, t, false); });
    samm('märkused', function () { markused_(pub); });
    samm('kommentaarid', function () { kommentaarid_(pub); });
    samm('pausile', function () { autoPaus_(pub, plan, t); });
    samm('kirjeteta pausile', function () { kirjeteta_(pub, plan, t); });
    samm('40 päeva kirjeteta', function () { kustuta40_(pub, plan, t); });
    samm('osalejate register', function () { regSynk_(pub); });
    samm('päevad', function () { kuulehed_(pub, true).forEach(function (m) { if (!m.frozen) puhastaPaevad2_(m); }); });
    samm('tasemed', function () { tasemed_(pub, t); });
    samm('graafik', function () { graafik_(pub); });
    if (plan) samm('auhinnad', function () { auhinnad_(plan); });
    samm('loosivõitjad', function () { voitjadVaade_(pub, false); });
    samm('kuu lõpp', function () {
      kuulehed_(pub).forEach(function (m) { if (!m.frozen && t > m.end + 1) kylmuta_(pub, m); });
    });
    samm('loosi vahekaart', function () { KUUD_ = null; loosiLeht_(pub, plan); if (varuloos_(pub)) voitjadVaade_(pub, true); });
    if (plan) samm('loosi viisid', function () { loosiViisid_(plan, pub); });
    if (plan) samm('postituste tekstid', function () { postiValemid_(plan); });
    if (plan && GRUPP_) samm('grupi valemid', function () { var p = grupid_(priv)[0]; if (p) grupiValemid_(plan, p); });
    if (GRUPP_) samm('pealkiri', function () { pealkiri_(pub); });
    if (plan) {
      samm('uus kuu', function () { uuedKuud_(pub, plan, t); });
      samm('plaan', function () { synk_(pub, plan, t); });
    }
    samm('vana kuu', function () { vanadKuud_(pub); });
    samm('järjestus', function () { jarjesta_(pub, t); });
    if (!GRUPP_) samm(KLOON + ' teistesse gruppidesse', function () { kloon_(t); });
    samm('lukud', function () { kaitseKoik_(pub, t); });
    samm('tühjad vormid', function () { tyhjadVormid_(pub); });
    samm('autahvel', function () { var f = pub.getSheetByName(T_FAME); if (f) { autahvliKorgus_(f); koigiAegade_(pub); } });
    samm('logi', function () { logiLyhemaks_(priv); });
    samm('ülevaade', function () {
      var b = pub.getSheetByName(T_BOARD);
      if (b) b.getRange('C4').setValue(CUR_LABEL);
      ScriptApp.getProjectTriggers().forEach(function (x) { if (x.getHandlerFunction() === 'kuuHarjutusYlevaade') ScriptApp.deleteTrigger(x); });
    });
    if (plan) samm('numbrid', function () { plan.getRange(C_PREVIEW).setFormula('=TODAY()'); statistika_(plan, pub, t); });
    var props = props_();
    if (vead.length) {
      props.setProperty('OINE_VIGA', vead.join(' | ').slice(0, 2000));
      throw new Error('Kuu harjutus' + silt_() + ': ' + vead.join(' | '));
    }
    props.setProperty('OINE_OK', String(Date.now()));
    props.deleteProperty('OINE_VIGA');
  }
}

// Kes 7 päevaga taset ei valinud, saab Põhi (sama eesmärk arvestati tal ka seni). Tase on siis niikuinii lukus.
function tasemed_(pub, t) {
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro) return;
  var liit = ro.getRange(RR0, 4, N, 1).getValues();
  kuulehed_(pub, true).forEach(function (m) {
    if (m.frozen || t > m.end || t <= m.start + 6) return;
    var a = m.sh.getRange(R0, 1, N, 2), v = a.getValues(), b = v.map(function (r) { return [r[1]]; }), muutus = false;
    v.forEach(function (r, k) {
      if (!str_(r[0]) || str_(r[1])) return;
      var j = toSerial_(liit[k][0]);
      if (t > Math.max(m.start, j === null ? m.start : j) + 6) { b[k][0] = TASEMED[1]; muutus = true; }
    });
    if (muutus) m.sh.getRange(R0, 2, N, 1).setValues(b);
  });
}

// Ülevaate graafiku abiandmed (tulbad Q–S) on peidus, graafik näitab neid ikka.
var GRAAFIK = 'Grupi korduste arv päevas / Group reps per day';
function graafik_(pub) {
  var b = pub.getSheetByName(T_BOARD);
  if (!b) return;
  var ch = b.getCharts()[0];
  if (!ch) return;
  try { if (ch.getOptions().get('title') !== GRAAFIK) { b.updateChart(ch.modify().setOption('title', GRAAFIK).build()); ch = b.getCharts()[0]; } }
  catch (err) { Logger.log('graafiku pealkiri: ' + err); }   // vanemas tabelis oli „Grupp kokku päevas“
  if (b.isColumnHiddenByUser(17)) return;
  try { b.updateChart(ch.modify().setHiddenDimensionStrategy(Charts.ChartHiddenDimensionStrategy.SHOW_BOTH).build()); }
  catch (err) { Logger.log('graafik: ' + err); return; }       // kui ei õnnestu, jäävad tulbad nähtavaks (graafik töötab ikka)
  b.hideColumns(17, 3);
}

// Erik 1.10: igaöised koopiad risustasid Sheetsi failide nimekirja, nii et koopiaid enam ei tehta. Turvavõrk on Google'i
// enda versiooniajalugu (ühine tabel → Fail → Versiooniajalugu), see hoiab iga muudatuse alles. Skripti varem tehtud
// koopiad lähevad prügikasti (sealt saab 30 päeva jooksul tagasi võtta), tühi kaust „Kuu harjutuse varukoopiad“ samuti.
function varukoopia_(pub) {
  var vanem = kaust_(pub), p = vanem ? DriveApp.getFolderById(vanem) : DriveApp.getRootFolder();
  var it = p.getFoldersByName(VARU);
  while (it.hasNext()) {
    var k = it.next();
    if (k.isTrashed()) continue;
    var fi = k.getFiles(), alles = 0;
    while (fi.hasNext()) {
      var f = fi.next();
      if (f.isTrashed()) continue;
      if (f.getName().indexOf(pubNimi_() + ' 2') === 0) f.setTrashed(true); else alles++;   // teise grupi koopiad koristab tema ise
    }
    if (!alles) k.setTrashed(true);
  }
}

// Päeva jooksul pandud teated (märkused) kustuvad öösel.
function markused_(pub) {
  var ro = pub.getSheetByName(T_ROSTER);
  if (ro) ro.getRange(RR0, 2, N, 2).clearNote();
  kuulehed_(pub, true).forEach(function (m) { if (!m.frozen) m.sh.getRange(R0, 1, N, 3).clearNote(); });
}

// Öösel samad parandused päevade lahtritele kui muudatuse ajal (kui keegi kleepis palju korraga): tüüp ja valemid.
function puhastaPaevad2_(m) {
  paevadeKontroll_(m, m.sh.getRange(R0, FD, N, 31), false);
}

// Erik 20.10: osalejate märkusi päevade lahtrites ei taha. Sheets ei lase kommenteerimist välja lülitada ja Drive'i API lubab
// kommentaari kustutada ainult selle autoril (403). Märkused päevade lahtrites (märkuse autorit ei näe, ka omaniku märkus kaob) tühjendatakse öösel ja kell 10.
// Skripti enda märkused on veergudes A–C, nimekirjas ja 2x lahtris (rida 4), neid see ei puuduta.
// Erik 30.10: kustutada ei saa, aga lahendada (resolve) saab iga toimetaja. Lahendatud kommentaar kaob lahtrist (oranž nurk läheb ära),
// ajalugu jääb alles. Eriku enda (skripti omaniku) kommentaarid jäävad lahtisteks.
function kommentaarid_(pub) {
  kuulehed_(pub, true).forEach(function (m) { if (!m.frozen) m.sh.getRange(R0, FD, N, 31).clearNote(); });
  var api = 'https://www.googleapis.com/drive/v3/files/' + pub.getId() + '/comments', pea = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  var leht = '', vead = [];
  do {
    var res = UrlFetchApp.fetch(api + '?pageSize=100&includeDeleted=false&fields=nextPageToken,comments(id,resolved,author(me))' + (leht ? '&pageToken=' + encodeURIComponent(leht) : ''),
      { method: 'get', headers: pea, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw new Error('Kommentaarid (list): ' + res.getResponseCode() + ' ' + res.getContentText().slice(0, 200));
    var j = JSON.parse(res.getContentText());
    (j.comments || []).forEach(function (c) {
      if (c.resolved || (c.author && c.author.me)) return;
      var r = UrlFetchApp.fetch(api + '/' + encodeURIComponent(c.id) + '/replies?fields=id', { method: 'post', contentType: 'application/json', headers: pea,
        payload: JSON.stringify({ action: 'resolve', content: 'Kommentaarid suletakse automaatselt. / Comments are closed automatically.' }), muteHttpExceptions: true });
      if (r.getResponseCode() !== 200 && vead.length < 3) vead.push(r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
    });
    leht = j.nextPageToken || '';
  } while (leht);
  if (vead.length) throw new Error('Kommentaarid (resolve): ' + vead.join(' | '));
}

// Erik 20.10: kes pole kuu viimase 7 päeva jooksul midagi kirja pannud (number, J või H), alustab uut kuud pausil, muidu loetakse
// lahkunuid ühisesse eesmärki ja protsenti. Erik 25.10: kes ei kirjutanud terve kuu jooksul ühtegi korda, jääb pausita (võis alustada poole pealt). Otsus tehakse kuu lõpetanud ööl 2. kuupäeval (siis on viimase päeva kirjed ka lisatud),
// üks kord kuus. Erik ise, juba pausil või eemaldamist ootavad, alles viimase 7 päeva sees liitunud ja need, kes on juba uuel kuul
// midagi kirja pannud, jäävad alles. Tagasi saab alati: nimekirjas „Osalen“. Tagastab pausile pandud nimed.
var PAUSI_PAEVI = 7;                                         // 0 = reegel väljas (testid)
// Erik 2.11: kes läheb automaatselt pausile, ei tohi uue kuu ühises eesmärgis ega protsentides kordagi olla. Seepärast otsustab skript
// kohe uue kuu esimesel ööl (mitte 2. ööl) ja ka uue koodi saabudes (kiire_, Seadista), kui öine töö jäi vahele. Kes paneb lõppenud kuu
// viimase päeva tulemuse kirja alles 1. kuupäeval, tuleb järgmisel ööl ise tagasi (tagasiPausilt_). Saadab korraldajale kirja.
function autoPaus_(pub, plan, t) {
  kuulehed_(pub, true).forEach(function (m) { if (!m.frozen && t > m.end) staatiline_(m); });   // lõppenud kuu nimed ei tohi ridade liikumisega nihkuda
  var tagasi = tagasiPausilt_(pub, t), nimed = eiTaitnud_(pub, t, plan), to = plan ? saaja_(plan) : '';
  if (nimed.length && to) kiri_({ to: to, subject: 'Kuu harjutus' + silt_() + ': ' + nimed.length + ' pausile', body: 'Viimase 7 päeva jooksul polnud kirjeid, seepärast alustavad uut kuud pausil: ' + nimed.join(', ') +
    '.\nNad ei ole uue kuu ühises eesmärgis ega protsentides. Nad saavad tagasi, kui valivad nimekirjas „Osalen“.\n\nNo entries in the last 7 days, so these people start the new month paused: ' + nimed.join(', ') +
    '.\nThey are not counted in the new month\'s group goal or percentages. They can come back by picking “Osalen · In” on the roster.' });
  if (tagasi.length && to) kiri_({ to: to, subject: 'Kuu harjutus' + silt_() + ': ' + tagasi.length + ' tagasi pausilt', body: 'Panid eelmise kuu viimaste päevade tulemuse kirja hiljem, seepärast on nad jälle osalejad: ' + tagasi.join(', ') +
    '.\n\nThey logged the last days of the previous month late, so they are participants again: ' + tagasi.join(', ') + '.' });
  return nimed;
}

// Kuu esimesel ööl pausile pandud inimene, kes kirjutas järgmisel päeval (eilse lahtrisse) lõppenud kuu viimase 7 päeva sisse kirje,
// saab tagasi „Osalen“ ja uue kuu rea. Tehakse üks kord, 2.–4. kuupäeval.
function tagasiPausilt_(pub, t) {
  if (!PAUSI_PAEVI) return [];
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro || nimekirjaKohti_(ro) < N) return [];
  var props = props_(), kuud = kuulehed_(pub), id = pub.getId(), tulemus = [];
  kuud.forEach(function (vana) {
    var kl = 'eitaitnud:' + id + ':' + vana.start, kn = 'eitaitnudnimed:' + id + ':' + vana.start;
    if (t < vana.end + 2 || t > vana.end + 4 || props.getProperty(kl) !== String(vana.end + 1) || props.getProperty(kn) === null) return;
    var nimed = JSON.parse(props.getProperty(kn) || '[]');
    props.deleteProperty(kn);
    if (!nimed.length) return;
    var v = ro.getRange(RR0, 2, N, 5).getValues();
    var vv = vana.sh.getRange(R0, 1, N, FD - 1 + vana.days).getValues();
    var kirje = function (x) { return typeof x === 'number' || /^[JH]$/i.test(str_(x)); };
    var elavad = kuud.filter(function (m) { return !m.frozen && m.start > vana.end && t <= m.end; });
    nimed.forEach(function (nimi) {
      var lc = nimi.toLowerCase(), k = -1;
      v.forEach(function (r, i) { if (k < 0 && str_(r[0]).toLowerCase() === lc) k = i; });
      if (k < 0 || v[k][1] !== PAUSE || str_(v[k][4]) !== PAUSE) return;          // juba ise tagasi või eemaldatud
      var rida = vv.filter(function (r) { return str_(r[0]).toLowerCase() === lc; })[0];
      if (!rida || !rida.slice(FD - 1 + vana.days - PAUSI_PAEVI).some(kirje)) return;
      ro.getRange(RR0 + k, 3).setValue(IN).clearNote();
      ro.getRange(RR0 + k, 6).setValue(IN);
      elavad.forEach(function (m) { tagasi_(m, k, m.start); });
      tulemus.push(v[k][0]);
    });
  });
  return tulemus;
}

function eiTaitnud_(pub, t, plan) {
  if (!PAUSI_PAEVI) return [];
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro || nimekirjaKohti_(ro) < N) return [];
  var props = props_(), kuud = kuulehed_(pub);
  var vana = kuud.filter(function (m) {
    return t >= m.end + 1 && t <= m.end + 4 && !props.getProperty('eitaitnud:' + pub.getId() + ':' + m.start);
  }).pop();
  if (!vana) return [];
  var uus = kuud.filter(function (m) { return m.start === vana.end + 1; })[0];
  if (!uus) return [];
  props.setProperty('eitaitnud:' + pub.getId() + ':' + vana.start, String(t));
  var v = ro.getRange(RR0, 2, N, 5).getValues();
  var vp0 = vana.sh.getRange(R0, FD, N, vana.days).getValues(), up = uus.sh.getRange(R0, FD, N, uus.days).getValues();
  // Lõppenud kuu read ei liigu koos nimekirjaga (pausid liiguvad igal ööl lõppu), seepärast otsin vana kuu rea nime järgi.
  var vnimed = vana.sh.getRange(R0, 1, N, 1).getValues().map(function (r) { return str_(r[0]).toLowerCase(); });
  var vp = v.map(function (r, k) {
    var i = vnimed.indexOf(str_(r[0]).toLowerCase());
    if (i < 0 && str_(r[3])) i = vnimed.indexOf(str_(r[3]).toLowerCase());
    return i >= 0 ? vp0[i] : [];
  });
  var kirje = function (x) { return typeof x === 'number' || /^[JH]$/i.test(str_(x)); };
  var nimed = [], kirjad = [], elavad = kuud.filter(function (m) { return !m.frozen && m.start > vana.end; });
  v.forEach(function (r, k) {
    var nimi = str_(r[0]), liitus = toSerial_(r[2]);
    if (!nimi || nimi.toLowerCase() === KLOON.toLowerCase() || r[1] === PAUSE || r[1] === REMOVE || str_(r[4]) === REMOVE) return;
    if (liitus !== null && liitus > vana.end - PAUSI_PAEVI + 1) return;       // liitus viimase 7 päeva sees
    if (!vp[k].some(kirje)) return;                                           // terve kuu ilma kirjeta: ilmselt alustas poole pealt ega taha alustada (Erik 25.10)
    if (vp[k].slice(vana.days - PAUSI_PAEVI).some(kirje) || up[k].some(kirje)) return;
    ro.getRange(RR0 + k, 3).setValue(PAUSE).setNote('Kuu viimase 7 päeva jooksul polnud kirjeid, seepärast alustad uut kuud pausil. Tahad jätkata? Vali siin „Osalen“. / ' +
      'There were no entries in the last 7 days of the month, so you start the new month paused. Want to continue? Pick “Osalen · In” here.');
    ro.getRange(RR0 + k, 6).setValue(PAUSE);
    elavad.forEach(function (m) { tyhjenda_(m, k, false); });
    nimed.push(nimi); kirjad.push([nimi, k]);
  });
  if (kirjad.length && EPOST_UUS && ro.getMaxColumns() >= EP) {
    var ep = ro.getRange(RR0, EP, N, 1).getValues();
    kirjad.forEach(function (x) { osalejaKiri_(pub, plan, 'kuulopp', x[0], ep[x[1]][0], { vana: vana, uus: uus }); });
  }
  if (t === vana.end + 1) props.setProperty('eitaitnudnimed:' + pub.getId() + ':' + vana.start, JSON.stringify(nimed));
  return nimed;
}

// Erik 5.11: kes pole 10 päeva jooksul oma algusest (kuu 1. kuupäev või hilisem liitumine/tagasitulek) midagi kirja pannud (number, J või H),
// läheb pausile: tema rida kaob käimasolevalt (ja juba loodud järgmiselt) kuu vahekaardilt ning samal ööl liigub ta nimekirja ja kuu
// vahekaartide lõppu (pausidLoppu_). Erik 6.12: otsus tehakse 10. päeva järgsel ööl („10 öösel läheb, ära oota 11“), kuigi 10. päeva
// lahter on järgmisel päeval veel eilsena kirjutatav.
// Tagasi tulles („Osalen“) on ta nagu uus liituja: liitumiskuupäev on see päev, varasemad päevad X, tase ja tiim valib uuesti.
// Ainult öises hoolduses, et päeval ükski rida ei kaoks ega nihkuks. Erik ise ja kõik, kes pole „Osalen“, jäävad puutumata.
var ALGUSE_PAEVI = 10;                                       // 0 = reegel väljas (vanad testid)
function kirjeteta_(pub, plan, t) {
  if (!ALGUSE_PAEVI) return [];
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro || nimekirjaKohti_(ro) < N) return [];
  var elavad = kuulehed_(pub, true).filter(function (m) { return !m.frozen && t <= m.end; });
  var m = elavad.filter(function (x) { return x.start <= t; })[0];
  if (!m || t < m.start + ALGUSE_PAEVI) return [];
  var v = ro.getRange(RR0, 2, N, 5).getValues(), mv = m.sh.getRange(R0, 1, N, FD - 1 + m.days).getValues();
  var kirje = function (x) { return typeof x === 'number' || /^[JH]$/i.test(str_(x)); };
  var nimed = [], read = [], hilised = [];
  v.forEach(function (r, k) {
    var nimi = str_(r[0]), liitus = toSerial_(r[2]);
    if (!nimi || nimi.toLowerCase() === KLOON.toLowerCase() || str_(r[1]) !== IN || str_(r[4]) !== IN) return;
    if (str_(mv[k][0]).toLowerCase() !== nimi.toLowerCase()) return;              // rida pole sel kuul nähtav (või ei klapi): ei puutu
    var algus = Math.max(m.start, liitus === null ? m.start : liitus);
    if (t < algus + ALGUSE_PAEVI) return;                                         // 10 päeva pole veel täis (öö pärast 10. päeva: t = algus + 10)
    if (mv[k].slice(FD - 1).some(kirje)) return;
    ro.getRange(RR0 + k, 3).setValue(PAUSE).setNote(ALGUSE_MARKUS);
    ro.getRange(RR0 + k, 6).setValue(PAUSE);
    elavad.forEach(function (x) { tyhjenda_(x, k, false); });
    nimed.push(nimi); read.push(k); hilised.push(algus > m.start);
  });
  if (read.length && EPOST_UUS && ro.getMaxColumns() >= EP) {
    var ep = ro.getRange(RR0, EP, N, 1).getValues();
    read.forEach(function (k, i) { osalejaKiri_(pub, plan, 'algus', nimed[i], ep[k][0], { kuu: m, hiline: hilised[i] }); });
  }
  if (read.length) pausidLoppu_(pub, t, false, read);                           // Erik 5.11: pausile minnes nimekirja kõige lõppu
  var to = nimed.length && plan ? saaja_(plan) : '';
  if (to) kiri_({ to: to, subject: 'Kuu harjutus' + silt_() + ': ' + nimed.length + ' pausile', body: 'Esimese ' + ALGUSE_PAEVI + ' päeva jooksul polnud kirjeid, seepärast on nad nüüd pausil ja nende rida kadus kuu vahekaardilt: ' +
    nimed.join(', ') + '.\nNad ei ole enam ühises eesmärgis ega protsentides. Kui nad valivad nimekirjas „Osalen“, alustavad nad nagu uued liitujad.\n\n' +
    'No entries in the first ' + ALGUSE_PAEVI + ' days, so these people are now paused and their row was removed from the month tab: ' + nimed.join(', ') +
    '.\nThey are no longer counted in the group goal or percentages. If they pick “Osalen · In” on the roster, they start like new members.' });
  return nimed;
}
var ALGUSE_MARKUS = 'Esimese 10 päeva jooksul polnud sul ühtegi kirjet, seepärast oled nüüd pausil ja sinu rida kadus kuu vahekaardilt. ' +
  'Tahad jätkata? Vali siin „Osalen“, siis alustad nagu uus liituja. / ' +
  'You had no entries in your first 10 days, so you are now paused and your row was removed from the month tab. ' +
  'Want to continue? Pick “Osalen · In” here and you start like a new member.';

// ================================================================ e-post ja 40 päeva (Erik 6.12)
// Erik 6.12: uus liituja kirjutab nimekirja nime kõrvale (veerg G „E-POST“) ka oma e-posti. E-post on kõigile nähtav (Erik valis nii).
// Uus nimi läheb kuu vahekaartidele alles siis, kui e-post on kirjas. Nimi on seotud e-postiga: privaatse tabeli vahekaardil
// „Kuu harjutuse osalejad“ on iga grupi kõik nimed ja e-postid, ka kustutatud inimestel. Sama nime saab uuesti kasutada ainult sama
// e-postiga (siis jätkub ajalugu, sest lõppenud kuud, võidud ja Autahvel on nimepidi), teise e-postiga mitte.
// Kes pole 40 päeva midagi kirja pannud (number, J või H), kustub öösel nimekirjast ja käimasolevatelt kuu vahekaartidelt, ka pausil olija.
// Lõppenud kuud jäävad puutumata (nimed seal on tekstid), nii jäävad tulemused, võidud ja kõigi aegade tabel tema nimega alles.
var EP = 7;                                                   // nimekirja veerg G
var T_REG = 'Kuu harjutuse osalejad';
var REG_PAIS = ['Grupp', 'Nimi', 'E-post', 'Olek', 'Liitus', 'Muudetud'];
var KUSTUTA_PAEVI = 40;
var EPOST_UUS = !(typeof KH_TEST_VANAD !== 'undefined' && KH_TEST_VANAD);   // vanad testid: e-posti nõue, register ja 40 päeva väljas
var EPOST_TEADE = 'Kirjuta oma nime kõrvale veergu E-POST ka oma e-posti aadress. Alles siis ilmub sinu rida kuu vahekaardile. / ' +
  'Also type your email address in the EMAIL column next to your name. Your row appears on the month tab only then.';
var EPOST_ABI = 'Sinu e-posti aadress. Seda näevad kõik, kellel on tabeli link. Saad seda ise muuta. / Your email address. Everyone with the sheet link can see it. You can change it yourself.';
function epostOk_(s) { return /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(str_(s)); }
function grupiSilt_() { return GRUPP_ ? GRUPP_.nimi : 'Põhigrupp'; }
function kp_(s) { var d = ymd_(s); return d[2] + '.' + (d[1] < 10 ? '0' : '') + d[1] + '.' + d[0]; }

// Erik 6.12: osaleja saab ise kirja, kui ta läheb automaatselt pausile või kustub. Aadress on nimekirja veerus G; kui seda pole, kirja pole.
// Läheb kohe (mitte korraldaja koondkirja), vastus läheb korraldajale. Üks viga ei peata öist tööd ega teisi kirju.
var OSALEJA_KIRI = true;
var OSALEJA_LOPP = 'See e-kiri on saadetud automaatselt. / This email was sent automatically.';   // Erik 6.12
var ET_GEN = ['jaanuari', 'veebruari', 'märtsi', 'aprilli', 'mai', 'juuni', 'juuli', 'augusti', 'septembri', 'oktoobri', 'novembri', 'detsembri'];
var ET_INE = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'];
var EN_M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function osalejaKiri_(pub, plan, liik, nimi, epost, a) {
  if (!EPOST_UUS || !OSALEJA_KIRI) return false;
  epost = str_(epost);
  if (!epostOk_(epost)) return false;
  a = a || {};
  // Erik 6.12: tekstid tema sõnadega ja tema stiilis („asi pole kirja panemises ja bürokraatias vaid osalemises“).
  var url = pub.getUrl().replace(/\/edit.*$/, '/edit'), et, en, pealkiri;
  var kn = function (m) { return ymd_(m.start)[1] - 1; };
  var kaob = 'Kui sa ' + KUSTUTA_PAEVI + ' päeva jooksul ikka ei osale, kustub sinu nimi nimekirjast, aga sinu varasemad tulemused jäävad alles.';
  var kaobEN = 'If you still don\'t take part within ' + KUSTUTA_PAEVI + ' days, your name is deleted from the roster, but your earlier results stay.';
  var tule = 'Oled väga oodatud jätkama kohe praegu! Täpsemalt isegi nõutud! 💪', tuleEN = 'You\'re very welcome to continue right now! Actually, it\'s required! 💪';
  if (liik === 'kuulopp') {
    pealkiri = 'Üksuse kuu harjutus: oled ' + ET_INE[kn(a.uus)] + ' pausil';
    et = 'Märkasime, et sa pole meie ühisesse kuu harjutuse väljakutse faili juba ' + PAUSI_PAEVI + ' päeva oma tulemusi kirjutanud. 🤔\n\n' +
      'Me ei tea, mis su trenniplaanid on, seetõttu paneme sind hetkel ' + ET_INE[kn(a.uus)] + ' pausile. Sinu rida ei ole ' + ET_GEN[kn(a.uus)] + ' tabis ja sind ei arvestata grupi ühises eesmärgis.\n\n' +
      tule + '\n\nSelleks märgi „Nimekiri“ tabis nime kõrval „Osalen“ ja sinu rida tuleb kohe tagasi! Tabel: ' + url + '\n\n' + kaob;
    en = 'We noticed you haven\'t written your results into our shared monthly challenge sheet for ' + PAUSI_PAEVI + ' days already. 🤔\n\n' +
      'We don\'t know what your training plans are, so for now we\'re putting you on pause for ' + EN_M[kn(a.uus)] + '. Your row is not on the ' + EN_M[kn(a.uus)] + ' tab and you are not counted in the group goal.\n\n' +
      tuleEN + '\n\nJust pick “Osalen · In” next to your name on the “Nimekiri | Roster” tab and your row comes back at once! Sheet: ' + url + '\n\n' + kaobEN;
  } else if (liik === 'algus') {
    pealkiri = 'Üksuse kuu harjutus: oled pausil';
    et = 'Märkasime, et sa pole ' + (a.hiline ? ALGUSE_PAEVI + ' päeva jooksul pärast liitumist' : ET_GEN[kn(a.kuu)] + ' esimese ' + ALGUSE_PAEVI + ' päeva jooksul') +
      ' meie ühisesse kuu harjutuse väljakutse faili oma tulemusi kirjutanud. 🤔\n\n' +
      'Me ei tea, mis su trenniplaanid on, seetõttu paneme sind hetkel pausile. Sinu rida ei ole ' + ET_GEN[kn(a.kuu)] + ' tabis ja sind ei arvestata grupi ühises eesmärgis.\n\n' +
      tule + '\n\nSelleks märgi „Nimekiri“ tabis nime kõrval „Osalen“ ja saad kohe uuesti alustada! Tabel: ' + url + '\n\n' + kaob;
    en = 'We noticed you haven\'t written your results into our shared monthly challenge sheet ' + (a.hiline ? 'in the ' + ALGUSE_PAEVI + ' days since you joined' : 'in the first ' + ALGUSE_PAEVI + ' days of ' + EN_M[kn(a.kuu)]) + '. 🤔\n\n' +
      'We don\'t know what your training plans are, so for now we\'re putting you on pause. Your row is not on the ' + EN_M[kn(a.kuu)] + ' tab and you are not counted in the group goal.\n\n' +
      tuleEN + '\n\nJust pick “Osalen · In” next to your name on the “Nimekiri | Roster” tab and you can start again right away! Sheet: ' + url + '\n\n' + kaobEN;
  } else {
    pealkiri = 'Üksuse kuu harjutus: ootame sind tagasi!';
    et = 'Sa pole juba ' + KUSTUTA_PAEVI + ' päeva meie ühises kuu harjutuse väljakutses kaasa teinud, seetõttu võtsime su nime hetkel nimekirjast maha. 🤔\n\n' +
      'Ära muretse, kõik sinu varasemad tulemused, võidud ja koht Autahvlil jäävad sinu nimega alles.\n\nOotame sind väga tagasi! 💪\n\n' +
      'Selleks kirjuta „Nimekiri“ tabis uuesti sama nimi (' + nimi + ') ja sama e-post (' + epost + ') ja sinu ajalugu jätkub kohe! Tabel: ' + url;
    en = 'You haven\'t taken part in our shared monthly challenge for ' + KUSTUTA_PAEVI + ' days already, so for now we took your name off the roster. 🤔\n\n' +
      'Don\'t worry, all your earlier results, wins and your place in the Hall of Fame stay under your name.\n\nWe\'d love to have you back! 💪\n\n' +
      'Just type the same name (' + nimi + ') and the same email (' + epost + ') on the “Nimekiri | Roster” tab again and your history continues right away! Sheet: ' + url;
  }
  var o = { to: epost, name: 'Üksuse kuu harjutus', subject: pealkiri.replace('kuu harjutus', 'kuu harjutus' + silt_()),   // Erik 6.12: „Pane Üksuse kuu harjutus“
    body: 'Tere, ' + nimi + '!\n\n' + et + '\n\n— — —\n\nHi ' + nimi + '!\n\n' + en + '\n\n— — —\n\n' + OSALEJA_LOPP };
  var vastus = plan ? saaja_(plan) : '';
  if (vastus) o.replyTo = vastus;
  try { MailApp.sendEmail(o); return true; } catch (err) { console.log('osaleja kiri ' + nimi + ': ' + err); return false; }
}

// Privaatse tabeli vahekaart „Kuu harjutuse osalejad“: { sh, v } (v = read ilma päiseta). luua: kui puudub, tee (alati viimaseks).
function reg_(luua) {
  if (!EPOST_UUS) return null;
  var priv = privaatne_(), sh = priv.getSheetByName(T_REG);
  if (!sh) {
    if (!luua) return null;
    sh = priv.insertSheet(T_REG, priv.getSheets().length);   // lõppu: „Arhiiv & tähtajad“ loeb esimest vahekaarti
    sh.getRange(1, 1, 1, REG_PAIS.length).setValues([REG_PAIS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(2, 160); sh.setColumnWidth(3, 240); sh.setColumnWidth(4, 260);
  }
  var n = sh.getLastRow() - 1;
  // Sheets teeb „29.09.2026“ ise kuupäevaks; str_ andis siis „Tue Sep 29 2026 …“ (7.12). Kuupäev loetakse tagasi samal kujul.
  var kuup = function (x, j) { return x instanceof Date ? Utilities.formatDate(x, TZ, j === 5 ? 'd.MM.yyyy HH:mm' : 'd.MM.yyyy') : str_(x); };
  return { sh: sh, v: n > 0 ? sh.getRange(2, 1, n, REG_PAIS.length).getValues().map(function (r) { return r.map(kuup); }) : [] };
}
function regLeia_(reg, nimi) {
  if (!reg) return -1;
  var g = grupiSilt_(), l = str_(nimi).toLowerCase();
  for (var i = 0; i < reg.v.length; i++) if (reg.v[i][0] === g && reg.v[i][1].toLowerCase() === l) return i;
  return -1;
}
// Kirjutab (või lisab) grupi nime rea. Tühi e-post ei kustuta vana.
function regPane_(reg, nimi, epost, olek, liitus) {
  if (!reg) return;
  var i = regLeia_(reg, nimi), aeg = Utilities.formatDate(new Date(), TZ, 'd.MM.yyyy HH:mm');
  var r = i >= 0 ? reg.v[i].slice() : [grupiSilt_(), nimi, '', '', '', ''];
  r[1] = nimi;
  if (epost) r[2] = epost;
  if (olek) r[3] = olek;
  if (liitus) r[4] = liitus;
  if (JSON.stringify(r.slice(0, 5)) === JSON.stringify(i >= 0 ? reg.v[i].slice(0, 5) : null)) return;
  r[5] = aeg;
  if (i < 0) { reg.v.push(r); i = reg.v.length - 1; }
  else reg.v[i] = r;
  reg.sh.getRange(2 + i, 1, 1, REG_PAIS.length).setValues([r.map(txt_)]);
}
function regEemalda_(reg, nimi) {
  var i = regLeia_(reg, nimi);
  if (i < 0) return;
  reg.sh.deleteRow(2 + i);
  reg.v.splice(i, 1);
}

// Nimekirja veerg G: päis, laius, e-posti reegel (ainult hoiatus, et skripti ridade tõstmine ei jääks reegli taha), lahtrite kuju.
function epostVeerg_(pub) {
  if (!EPOST_UUS) return;
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro || ro.getMaxColumns() < EP) return;
  var pais = '=IF(' + LANG + '="English","EMAIL","E-POST")';
  var h = ro.getRange(3, EP);
  if (h.getFormula() === pais) return;
  ro.getRange(3, 4).copyTo(h, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
  h.setFormula(pais);
  var ala = ro.getRange(RR0, EP, N, 1);
  ro.getRange(RR0, 4, N, 1).copyTo(ala, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
  ala.setNumberFormat('@').setHorizontalAlignment('left').setFontColor('#2B241E').setFontSize(9);
  ala.setDataValidation(SpreadsheetApp.newDataValidation().requireTextIsEmail().setAllowInvalid(true).setHelpText(EPOST_ABI).build());
  ro.setColumnWidth(EP, 210);
  try { ro.showColumns(EP); } catch (err) {}
}

// Öösel: register nimekirja järgi (uued nimed, muudetud e-postid, olek). Nimekirjast käsitsi eemaldatud nimed tehakse sobita_ juures.
function regSynk_(pub) {
  var reg = reg_(true), ro = pub.getSheetByName(T_ROSTER);
  if (!reg || !ro || nimekirjaKohti_(ro) < N) return;
  ro.getRange(RR0, 2, N, 6).getValues().forEach(function (r) {
    var nimi = str_(r[0]), ep = str_(r[5]).toLowerCase();
    if (!nimi || !str_(r[3])) return;                                       // ootab veel e-posti
    var d = toSerial_(r[2]);
    regPane_(reg, nimi, epostOk_(ep) ? ep : '', str_(r[1]) === PAUSE ? 'nimekirjas, pausil' : 'nimekirjas', d === null ? '' : kp_(d));
  });
  var nimed = ro.getRange(RR0, 2, N, 1).getValues().map(function (r) { return str_(r[0]).toLowerCase(); });
  reg.v.forEach(function (r) {
    if (r[0] !== grupiSilt_() || r[3].indexOf('nimekirjas') !== 0 || nimed.indexOf(r[1].toLowerCase()) >= 0) return;
    regPane_(reg, r[1], '', 'pole nimekirjas', '');
  });
}

// Viimane kirje (number, J või H) nime järgi kõigilt kuu vahekaartidelt, mis lõppesid viimase 50 päeva sees: { nimi (väiketähtedega): päev }.
function viimasedKirjed_(pub, t) {
  var kirje = function (x) { return typeof x === 'number' || /^[JH]$/i.test(str_(x)); }, tulem = {};
  kuulehed_(pub).forEach(function (m) {
    if (m.end < t - 50 || m.start > t) return;
    m.sh.getRange(R0, 1, N, FD - 1 + m.days).getValues().forEach(function (r) {
      var nimi = str_(r[0]).replace(/^\d+\.\s*/, '').toLowerCase();
      if (!nimi) return;
      for (var c = m.days - 1; c >= 0; c--) {
        if (!kirje(r[FD - 1 + c])) continue;
        var p = m.start + c;
        if (!(tulem[nimi] >= p)) tulem[nimi] = p;
        break;
      }
    });
  });
  return tulem;
}

// Erik 6.12: 40 päeva ilma kirjeta → nimekirjast ja käimasolevatelt kuudelt välja (ka pausil olija). Arvestus algab viimasest kirjest
// (järgmisest päevast) või liitumisest/tagasitulekust (nimekirja LIITUS), kumb on hilisem. Öösel pärast 40. tühja päeva.
function kustuta40_(pub, plan, t) {
  if (!EPOST_UUS || !KUSTUTA_PAEVI) return [];
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro || nimekirjaKohti_(ro) < N) return [];
  var ala = ro.getRange(RR0, 2, N, 6), v = ala.getValues(), notes = ala.getNotes(), viimane = viimasedKirjed_(pub, t);
  var maha = [];
  v.forEach(function (r, k) {
    var nimi = str_(r[0]);
    if (!nimi || !str_(r[3]) || nimi.toLowerCase() === KLOON.toLowerCase() || r[1] === REMOVE || r[1] === CONFIRM) return;
    var L = viimane[nimi.toLowerCase()], J = toSerial_(r[2]);
    var algus = Math.max(L === undefined ? -Infinity : L + 1, J === null ? -Infinity : J);
    if (algus === -Infinity || t < algus + KUSTUTA_PAEVI) return;
    maha.push(k);
  });
  if (!maha.length) return [];
  var reg = reg_(true), nimed = [], kirjad = [];
  var kuud = kuulehed_(pub);
  kuud.forEach(function (m) { if (m.frozen || t > m.end) staatiline_(m); });   // lõppenud kuu nimed jäävad paigale ja alles
  for (var i = maha.length - 1; i >= 0; i--) {
    var k = maha[i], r = v[k], nimi = str_(r[0]), ep = str_(r[5]).toLowerCase();
    kuud.forEach(function (m) { if (!m.frozen && t <= m.end) eemaldaKuust_(m, k, [], t); });
    regPane_(reg, nimi, epostOk_(ep) ? ep : '', 'kustutatud ' + kp_(t) + ' (' + KUSTUTA_PAEVI + ' päeva kirjeteta)', '');
    v.splice(k, 1); v.push(['', '', '', '', '', '']);
    notes.splice(k, 1); notes.push(['', '', '', '', '', '']);
    nimed.unshift(nimi); kirjad.unshift([nimi, ep]);
  }
  ro.getRange(RR0, 2, N, 1).clearDataValidations();
  try {
    ala.setValues(v.map(function (r) { return r.map(function (x) { return x === null ? '' : txt_(x); }); }));
  } finally { nimeReegel_(ro); }
  ala.setNotes(notes);
  ro.getRange(RR0, 4, N, 1).setNumberFormat('d.mm.yyyy');
  var to = plan ? saaja_(plan) : '';
  if (to) kiri_({ to: to, subject: 'Kuu harjutus: ' + nimed.length + ' kustutati nimekirjast',
    body: KUSTUTA_PAEVI + ' päeva jooksul polnud kirjeid, seepärast kustusid nimekirjast ja käimasolevatelt kuudelt: ' + nimed.join(', ') + '.\n' +
      'Lõppenud kuude tulemused, võidud ja Autahvel jäävad nende nimega alles. Nimed ja e-postid on privaatse tabeli vahekaardil „' + T_REG + '“. ' +
      'Kui nad kirjutavad nimekirja sama nime ja sama e-posti, jätkub nende ajalugu.' });
  kirjad.forEach(function (x) { osalejaKiri_(pub, plan, 'kustutus', x[0], x[1]); });
  return nimed;
}

function logiLyhemaks_(priv) {
  var lg = priv.getSheetByName(T_LOGI);
  if (lg && lg.getRange('A1').getValue() === 'Aeg' && lg.getLastRow() > 5001) lg.deleteRows(2, lg.getLastRow() - 5001);
}

// ================================================================ nimekiri

// Viib kuu vahekaardid nimekirjaga kooskõlla. Veerud E ja F (peidus) mäletavad eelmist nime ja olekut.
// naita = true: muudatus kohe (teated tagasi); false: öine hooldus, alles siis eemaldamised ja tühjade ridade kokkutõmbamine.
function sobita_(pub, t, naita, logist) {
  var ro = pub.getSheetByName(T_ROSTER);
  if (nimekirjaKohti_(ro) < N) return [];                      // vana 50 kohaga tabel, laienda_ pole veel õnnestunud
  var v0 = ro.getRange(RR0, 2, N, 6).getValues();          // B nimi, C olek, D liitus, E eelmine nimi, F eelmine olek, G e-post (Erik 6.12)
  var v = v0.map(function (r) { return [str_(r[0]), str_(r[1]), toSerial_(r[2]), str_(r[3]), str_(r[4]), str_(r[5])]; });
  var reg = null, regLoetud = false, nimeMuutus = [], eemaldatud = [];
  var register = function () { if (!regLoetud) { regLoetud = true; try { reg = reg_(true); } catch (err) { reg = null; } } return reg; };
  var algne = JSON.stringify(v);
  var kuud = null, teated = [];
  var elus = function () {                                  // lukustamata kuud (ka lõppenud kuu 1. kuupäeval)
    if (!kuud) kuud = kuulehed_(pub, true).filter(function (m) { return !m.frozen && t <= m.end + 1; });
    return kuud;
  };
  var kaivad = function () {                                // käimasolevad ja tulevased kuud: ainult neis liiguvad read
    return elus().filter(function (m) { return t <= m.end; });
  };

  // Keegi tõstis või sorteeris nimesid: kõik nimed lähevad oma kohale tagasi.
  var koht = {};
  v.forEach(function (r, k) { if (r[3]) koht[r[3]] = k; });
  var tostetud = v.some(function (r, k) { return r[0] && r[0] !== r[3] && koht.hasOwnProperty(r[0]) && koht[r[0]] !== k; });
  if (tostetud) {
    var uued = v.filter(function (r) { return r[0] && !koht.hasOwnProperty(r[0]); }).map(function (r) { return [r[0], r[1], r[5]]; });
    var epostid = {};                                       // e-post liigub nimega kaasa (kui sorteeriti ka veergu G)
    v.forEach(function (r) { if (r[0]) epostid[r[0]] = r[5]; });
    v.forEach(function (r) { r[0] = r[3]; r[1] = r[3] ? r[4] : r[1]; if (r[3] && epostid.hasOwnProperty(r[3])) r[5] = epostid[r[3]]; });
    uued.forEach(function (u) {
      for (var k = 0; k < N; k++) if (!v[k][0] && !v[k][3]) { v[k][0] = u[0]; v[k][1] = u[1]; v[k][5] = u[2]; return; }
    });
    teated.push('Nimede järjekorda muuta ei saa, panin need tagasi. / Names can\'t be moved, I put them back.');
  }

  // Kellegi teise nimi kirjutati üle (tal on selle kuu kirjeid, nimi täiesti teine): vana nimi tagasi, uus nimi esimesse vabasse ritta.
  for (var o = 0; o < N; o++) {
    var ov = v[o];
    if (!ov[0] || !ov[3] || ov[0] === ov[3] || sarnane_(ov[0], ov[3])) continue;
    if (!elus().some(function (m) { return kirjed_(m, o); })) continue;
    var uusNimi = ov[0];
    ov[0] = ov[3];
    teated.push('See rida on ' + ov[3] + ' oma ja tal on selle kuu tulemusi, panin nime tagasi. Kirjuta „' + uusNimi + '“ esimesse vabasse ritta. / ' +
      'This row is ' + ov[3] + '\'s and has results this month, so I put the name back. Type “' + uusNimi + '” in the first empty row.');
  }

  // Uus nimi kaugemal kui esimene vaba rida: tõstan selle esimesse vabasse ritta, et vahele ei jääks tühje ridu.
  for (var u = 0; u < N; u++) {
    if (!v[u][0] || v[u][3]) continue;
    for (var w = 0; w < u; w++) {
      if (v[w][0] || v[w][3]) continue;
      v[w] = v[u]; v[u] = ['', '', null, '', '', ''];
      teated.push(v[w][0] + ': panin nime esimesse vabasse ritta. / ' + v[w][0] + ': moved to the first empty row.');
      break;
    }
  }

  // „Kinnitan eemaldamise“: öösel kaob inimene käimasolevatelt kuudelt, järgmised nihkuvad üles (alt üles, et indeksid ei nihkuks).
  // Lõppenud kuudes jääb tema rida alles nimega „Endine osaleja“.
  var eemaldati = false;
  for (var q = N - 1; q >= 0; q--) {
    var x = v[q];
    if (x[1] !== CONFIRM) continue;
    if (x[3] && x[4] === REMOVE && naita) {
      teated.push(x[3] + ' eemaldatakse täna öösel. Eksisid? Vali „Osalen“. / ' + x[3] + ' will be removed tonight. Mistake? Pick “Osalen · In”.');
    } else if (x[3] && x[4] === REMOVE) {
      var nimed = [x[3], x[0]].filter(function (s) { return s; });
      kuulehed_(pub).forEach(function (m) { eemaldaKuust_(m, q, nimed, t); });
      eemaldatud.push(x[3]);
      v.splice(q, 1);
      v.push(['', '', null, '', '', '']);
      eemaldati = true;
      teated.push(x[3] + ' on eemaldatud. / ' + x[3] + ' was removed.');
    } else {
      x[1] = x[4] === PAUSE ? PAUSE : x[3] ? IN : '';
      if (x[3]) teated.push('Kinnitamiseks vali enne „Eemalda · Remove“ ja siis „Kinnitan eemaldamise“. / Pick “Eemalda · Remove” first, then “Kinnitan eemaldamise · Confirm removal”.');
    }
  }

  for (var k = 0; k < N; k++) {
    var r = v[k];
    if (!r[0] && !r[3]) { r[2] = null; r[4] = ''; continue; }            // tühi rida (e-post võib jääda: kirjutati enne nime)
    if (r[1] === CONFIRM && r[0] === r[3]) continue;                      // eemaldatakse öösel
    if (!r[0]) {                                                          // nimi kustutati
      var kirjas = elus().some(function (m) { return kirjed_(m, k); });
      if (kirjas) {
        r[0] = r[3];
        teated.push(r[3] + ': sellel nimel on selle kuu kirjeid, nii seda kustutada ei saa. Järgmisel kuul ei osale? Vali „Paus“. ' +
          'Lõpetad päriselt? Vali „Eemalda“ ja siis „Kinnitan eemaldamise“. / ' +
          r[3] + ' has entries this month and can\'t be deleted like this. Skipping next month? Pick “Paus · Pause”. ' +
          'Leaving for good? Pick “Eemalda · Remove”, then “Kinnitan eemaldamise · Confirm removal”.');
      } else {
        kaivad().forEach(function (m) { tyhjenda_(m, k, true); });
        r[1] = ''; r[2] = null; r[3] = ''; r[4] = '';
      }
      continue;
    }
    if (!r[3]) {                                                          // uus nimi
      if (EPOST_UUS) {                                                    // Erik 6.12: alles koos e-postiga, nimi seotud e-postiga
        var ootel = function () { kaivad().forEach(function (m) { if (t <= m.end && onValem_(m, k)) tyhjenda_(m, k, false); }); };   // kuu vahekaardile veel ei lähe
        if (!epostOk_(r[5])) { ootel(); if (naita) teated.push(r[0] + ': ' + EPOST_TEADE); continue; }
        var rg = register(), ri = regLeia_(rg, r[0]);
        if (ri >= 0 && rg.v[ri][2] && rg.v[ri][2].toLowerCase() !== r[5].toLowerCase()) {
          if (naita) teated.push('Nimi „' + r[0] + '“ on juba seotud teise e-postiga. Kui see oled sina, kirjuta sama e-post, millega varem osalesid. ' +
            'Kui ei, lisa nimele perenime esimene täht, näiteks „' + r[0] + ' K“. / The name “' + r[0] + '” is already linked to another email. ' +
            'If it\'s you, type the email you used before. If not, add your last name\'s initial, e.g. “' + r[0] + ' K”.');
          ootel(); continue;
        }
        if (ri >= 0 && naita) teated.push('Tere tagasi, ' + r[0] + '! Sinu varasemad tulemused on sinu nime all alles. / Welcome back, ' + r[0] + '! Your earlier results are still under your name.');
      }
      var st = r[1] === PAUSE ? PAUSE : IN;
      var lt = (!naita || logist) ? logiLiitumine_(r[0], t) : null;       // ootel nimi (lukk oli kinni): liitumise päev on see, mil nimi kirja pandi
      var lp = lt === null ? t : lt;
      r[1] = st; r[2] = lp; r[3] = r[0]; r[4] = st;
      kaivad().forEach(function (m) { liida_(m, k, lp); });
      if (st === PAUSE) kaivad().forEach(function (m) { paus_(m, k, lp); });
      if (EPOST_UUS) try { regPane_(register(), r[0], r[5].toLowerCase(), 'nimekirjas', kp_(lp)); } catch (err) {}
      continue;
    }
    if (r[2] === null && r[1] !== REMOVE) {                               // Erik 3.10: nimi on, liitumiskuupäev puudub
      var lii = liitumine_(pub, r[0], k, t);
      r[2] = lii;
      kaivad().forEach(function (m) { if (!onValem_(m, k)) liida_(m, k, lii); else xTaide_(m, k, lii); });
      teated.push(r[0] + ': liitumiskuupäev oli puudu, panin selle kirja. / ' + r[0] + ': the join date was missing, I filled it in.');
    }
    if (r[3] !== r[0]) nimeMuutus.push([r[3], r[0]]);
    r[3] = r[0];                                                          // nimi võis muutuda: kuu vahekaardid võtavad selle ise
    if (r[1] === REMOVE) {                                                // ootab kinnitust: kuu vahekaardid jäävad nagu olid
      if (r[4] !== REMOVE) {
        r[4] = REMOVE;
        teated.push(r[0] + ': kinnitamiseks vali samas lahtris „Kinnitan eemaldamise“. Siis kustuvad see nimi ja kõik selle tulemused igalt vahekaardilt. Eksisid? Vali „Osalen“. / ' +
          r[0] + ': to confirm, pick “Kinnitan eemaldamise · Confirm removal” in the same cell. The name and all its results are then deleted from every tab. Mistake? Pick “Osalen · In”.');
      }
      continue;
    }
    var olek = r[1] === PAUSE ? PAUSE : IN;
    r[1] = olek;
    if (olek !== r[4]) {
      if (olek === PAUSE) {
        kaivad().forEach(function (m) { paus_(m, k, t); });
      } else {
        var hiljem = false;
        kaivad().forEach(function (m) { if (tagasi_(m, k, t)) hiljem = true; });
        if (hiljem) r[2] = t;                                             // tuli tagasi kuu keskel
      }
      r[4] = olek;
    }
  }

  // Öösel: tühjad read nimede vahel kaovad, allolevad nimed ja nende kuu read nihkuvad üles.
  for (var g = N - 2; g >= 0 && !naita; g--) {
    if (v[g][0] || v[g][3]) continue;
    var allpool = false;
    for (var h = g + 1; h < N; h++) if (v[h][0] || v[h][3]) { allpool = true; break; }
    if (!allpool) continue;
    kaivad().forEach(function (m) { eemaldaKuust_(m, g, [], t); });
    v.splice(g, 1);
    v.push(['', '', null, '', '', '']);
    eemaldati = true;
  }
  // Öösel: kuu vahekaardil ei jää ühtegi nime ega kirjet ridadele, mille nimekirjas pole kedagi.
  if (!naita) kaivad().forEach(function (m) {
    var ala = m.sh.getRange(R0, 1, N, 34), mv = ala.getValues(), mf = ala.getFormulas();
    for (var k2 = 0; k2 < N; k2++) {
      if (v[k2][0] || v[k2][3]) continue;
      var must = !mf[k2][0] && str_(mv[k2][0]) !== '';
      for (var c2 = 1; c2 < 34 && !must; c2++) if (str_(mv[k2][c2]) !== '') must = true;
      if (must) tyhjenda_(m, k2, true);
    }
  });

  if (eemaldati) {                                                        // palju ridu muutus: kirjuta korraga
    ro.getRange(RR0, 2, N, 1).clearDataValidations();                   // nimereegel lükkaks nihutamise vahepealse seisu tagasi
    try {
      ro.getRange(RR0, 2, N, 6).setValues(v.map(function (r) { return [txt_(r[0]), txt_(r[1]), r[2] === null ? '' : r[2], txt_(r[3]), txt_(r[4]), txt_(r[5])]; }));
    } finally { nimeReegel_(ro); }
    ro.getRange(RR0, 4, N, 1).setNumberFormat('d.mm.yyyy');
  } else if (JSON.stringify(v) !== algne) {
    var ennem = JSON.parse(algne);
    for (var i = 0; i < N; i++) {                                         // üks rida korraga: olek, kuupäev ja eelmine nimi ei jää pooleli
      var nm = v[i][0] !== ennem[i][0], muutus = nm;
      for (var j = 1; j < 5 && !muutus; j++) if (v[i][j] !== ennem[i][j]) muutus = true;
      if (v[i][5] !== ennem[i][5]) ro.getRange(RR0 + i, EP).setValue(txt_(v[i][5]));   // e-posti lahtrisse ainult siis, kui see muutus
      if (!muutus) continue;
      var rida = [txt_(v[i][0]), txt_(v[i][1]), v[i][2] === null ? '' : v[i][2], txt_(v[i][3]), txt_(v[i][4])].slice(nm ? 0 : 1);   // nime lahtrisse puutun ainult siis, kui see muutus
      ro.getRange(RR0 + i, nm ? 2 : 3, 1, rida.length).setValues([rida]);
      if (v[i][2] !== null) ro.getRange(RR0 + i, 4).setNumberFormat('d.mm.yyyy');
    }
  }
  if (EPOST_UUS && (nimeMuutus.length || eemaldatud.length)) try {   // register: nime muutus kaasa, ise eemaldanu e-post kustub (ta valis kustutamise)
    var rg2 = register();
    nimeMuutus.forEach(function (x) { var i2 = regLeia_(rg2, x[0]); if (i2 >= 0 && regLeia_(rg2, x[1]) < 0) { rg2.v[i2][1] = x[1]; rg2.sh.getRange(2 + i2, 2).setValue(txt_(x[1])); } });
    eemaldatud.forEach(function (n) { regEemalda_(rg2, n); });
  } catch (err) {}
  return teated;
}

// Liitumiskuupäev, mis nimekirjast puudub (nimi kirjutati, aga kuupäeva kirjutamine jäi pooleli). Otsib kolmest kohast:
// 1) muudatuste logist: millal see nimi nimekirja kirjutati, 2) kuu vahekaardi X-idest (liitumise päevani on X), 3) täna.
function liitumine_(pub, nimi, k, t) {
  var d = logiLiitumine_(nimi, t);
  if (d !== null) return d;
  var m = kuulehed_(pub, true).filter(function (x) { return !x.frozen && x.start <= t && t <= x.end; })[0];
  if (m && onValem_(m, k)) {
    var v = m.sh.getRange(R0 + k, FD, 1, m.days).getValues()[0], c = 0;
    while (c < v.length && str_(v[c]).toUpperCase() === 'X') c++;
    return Math.min(t, m.start + c);
  }
  return t;
}

function logiLiitumine_(nimi, t) {
  try {
    var id = props_().getProperty('PRIV_ID');
    var lg = id ? SpreadsheetApp.openById(id).getSheetByName(T_LOGI) : null;
    if (!lg || lg.getLastRow() < 2) return null;
    var n = Math.min(lg.getLastRow() - 1, 5000), v = lg.getRange(lg.getLastRow() - n + 1, 1, n, 5).getValues();
    var tab = (GRUPP_ ? GRUPP_.nimi + ' · ' : '') + T_ROSTER, lc = nimi.toLowerCase(), parim = null, uus = false;
    for (var i = 0; i < v.length; i++) {                      // logi on ajajärjekorras: viimane tühja lahtrisse kirjutatud sama nimi, muidu viimane sama nimi
      if (String(v[i][1]) !== tab || !/^B\d+$/.test(String(v[i][2])) || str_(v[i][4]).toLowerCase() !== lc) continue;
      var a = v[i][0], d = a instanceof Date ? toSerial_(a) : null, tuhi = str_(v[i][3]) === '';
      if (d === null) { var q = String(a).slice(0, 10).split('-'); if (q.length === 3 && Number(q[0]) > 2000) d = serial_(Number(q[0]), Number(q[1]), Number(q[2])); }
      if (d === null || d > t || (uus && !tuhi)) continue;
      parim = d; uus = uus || tuhi;
    }
    return parim;
  } catch (err) { return null; }
}

// Sama inimese nimi: kirjaviga parandatud (lühikeses nimes 1, pikemas 2 tähte), perenimi või initsiaal lisatud (Mari → Mari T).
function sarnane_(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  var lyhem = Math.min(a.length, b.length);
  return erinevus_(a, b) <= (lyhem < 6 ? 1 : 2) || (lyhem >= 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0));
}

// Kahe nime erinevus tähtedes (Levenshtein): „Mari“ → „Mari K“ on 2, „Mari“ → „Jüri“ on 3.
function erinevus_(a, b) {
  var p = [];
  for (var j = 0; j <= b.length; j++) p.push(j);
  for (var i = 1; i <= a.length; i++) {
    var q = [i];
    for (var j2 = 1; j2 <= b.length; j2++) q.push(Math.min(p[j2] + 1, q[j2 - 1] + 1, p[j2 - 1] + (a.charAt(i - 1) === b.charAt(j2 - 1) ? 0 : 1)));
    p = q;
  }
  return p[b.length];
}

// Kuu alguses lähevad pausil olijad nimekirja lõppu, et kuu vahekaardi ülemised read oleksid osalejate omad.
// Tehakse üks kord kuus, kuu esimestel päevadel (öine hooldus). Kirjed liiguvad inimesega kaasa.
// Erik 1.–2.11: igal ööl liiguvad pausil olijad, kelle rida mõnel elaval kuu vahekaardil (käimasolev või juba loodud järgmine) on tühi,
// nimekirja ja kuu vahekaartide lõppu, nii et ühelegi vahekaardile ei jää auke. Käimasolevas kuus teeb ta lõpuni (tema rida on seal osalejate järel),
// järgmisele kuule ta ei ilmu enne, kui valib „Osalen“. Automaatne paus liigub samal ööl.
// Tagasi tulnu („Osalen“) liigub järgmisel ööl osalejate lõppu.
function jarjesta_(pub, t) {
  pausidLoppu_(pub, t);
}


// Uue koodi saabudes (kiire_, Seadista) suletakse augud kohe, aga ainult öösel (0–6), et ridade tõstmine ei satuks kellegi kirjutamise peale.
function pausidOosel_(pub) {
  if (Number(Utilities.formatDate(new Date(), TZ, 'HH')) < 6) pausidLoppu_(pub, tana_());
}

// paev = true (nimekirja muudatus päeval, Erik 3.11): liiguvad ainult pausil olijad, kelle rida on käimasolevas kuus täiesti tühi,
// ja nende alla lisatud uued nimed tõusevad nende ette. Pausil olijad, kes käimasolevat kuud veel teevad, jäävad paigale kuni ööni,
// nii ei nihku päeval ühtegi rida, kuhu keegi parasjagu kirjutab.
function pausidLoppu_(pub, t, paev, viimaseks) {
  var ro = pub.getSheetByName(T_ROSTER);
  if (nimekirjaKohti_(ro) < N) return false;
  var ala = ro.getRange(RR0, 2, N, EPOST_UUS ? 6 : 5), v = ala.getValues(), osaleb = [], pausNimega = [], pausTyhi = [], tyhi = [];   // G (e-post) liigub kaasa
  var elavad = kuulehed_(pub, true).filter(function (m) { return !m.frozen && t <= m.end; });
  var nimed = elavad.map(function (m) { return m.sh.getRange(R0, 1, N, 1).getValues().map(function (r) { return str_(r[0]) !== ''; }); });
  var praegu = elavad.map(function (m) { return m.start <= t; }).indexOf(true);
  v.forEach(function (r, k) {
    if (!str_(r[0]) && !str_(r[3])) { tyhi.push(k); return; }
    var auk = nimed.some(function (a) { return !a[k]; });     // mõnel elaval kuu vahekaardil on tema rida tühi
    if (str_(r[1]) !== PAUSE || !auk) osaleb.push(k);
    else if (paev && (praegu < 0 || nimed[praegu][k])) osaleb.push(k);   // päeval jääb ta oma kohale
    else if (praegu >= 0 && nimed[praegu][k]) pausNimega.push(k);   // teeb käimasoleva kuu lõpuni (järgmises kuus teda pole)
    else pausTyhi.push(k);
  });
  if (viimaseks) pausTyhi = pausTyhi.filter(function (k) { return viimaseks.indexOf(k) < 0; })    // Erik 5.11: just pausile läinud kõige lõppu
    .concat(viimaseks.filter(function (k) { return pausTyhi.indexOf(k) >= 0; }));
  var p = osaleb.concat(pausNimega, pausTyhi, tyhi);
  if (paev) {                                               // päeval jäävad tühjad read ja eemaldatavad (Eemalda/Kinnitan samas lahtris) oma kohale
    var paigal = function (k) { return tyhi.indexOf(k) >= 0 || str_(v[k][1]) === REMOVE || str_(v[k][1]) === CONFIRM ||
      (EPOST_UUS && str_(v[k][0]) !== '' && str_(v[k][3]) === ''); };   // Erik 6.12: uus nimi ootab e-posti samas reas, ei liigu enne
    var jada = osaleb.concat(pausTyhi).filter(function (k) { return !paigal(k); }), j = 0;
    p = v.map(function (r, k) { return paigal(k) ? k : jada[j++]; });
  }
  if (p.every(function (k, i) { return k === i; })) return false;
  var rn = ala.getNotes();                                  // märkused (nt automaatse pausi selgitus) liiguvad inimesega kaasa
  // Nimereegel (iga nimi üks kord, ülemine rida täis) lükkaks ümbertõstmise vahepealse seisu tagasi (2.11 päris tabelis), seepärast ajutiselt maha.
  ro.getRange(RR0, 2, N, 1).clearDataValidations();
  try {
    ala.setValues(p.map(function (k) { return v[k].map(function (x) { return x === null ? '' : txt_(x); }); }));
  } finally { nimeReegel_(ro); }
  ala.setNotes(p.map(function (k) { return rn[k]; }));
  ro.getRange(RR0, 4, N, 1).setNumberFormat('d.mm.yyyy');
  kuulehed_(pub, true).forEach(function (m) {
    if (m.frozen || t > m.end) return;                      // lõppenud kuu nimed on juba paigas (staatiline_)
    var r = m.sh.getRange(R0, 1, N, 34), mv = r.getValues(), mf = r.getFormulas(), mn = r.getNotes();
    r.setNotes(p.map(function (k) { return mn[k]; }));
    var uus = p.map(function (k, i) {
      var row = [mf[k][0] ? nimeValem_(m.sh, R0 + i) : txt_(mv[k][0])];
      for (var c = 1; c < 34; c++) row.push(mv[k][c] === null ? '' : txt_(mv[k][c]));
      return row;
    });
    reeglitaKirjuta_(r, function (x) { x.setValues(uus); });
  });
  return true;
}

// Mitu nimerida on nimekirjas (tulp A on 1, 2, 3 …).
function nimekirjaKohti_(ro) {
  var n = Math.min(N, ro.getMaxRows() - RR0 + 1), a = n > 0 ? ro.getRange(RR0, 1, n, 1).getValues() : [], k = 0;
  while (k < a.length && Number(a[k][0]) === k + 1) k++;
  return k;
}

// Mitu osaleja rida on kuu vahekaardil: jalus („✓ eesmärk täis“) on kaks rida pärast viimast.
function kuuKohti_(sh) {
  var n = Math.min(sh.getMaxRows(), R0 + N + 5) - R0 + 1, f = sh.getRange(R0, 1, n, 1).getFormulas();
  for (var i = 0; i < n; i++) if (f[i][0].indexOf('hit target') >= 0) return i - 1;
  return -1;
}

// Vanem tabel oli 50 kohaga: nimekiri ja kuu vahekaardid saavad ridu juurde, nimed ja kirjed jäävad oma kohale.
function laienda_(pub) {
  var ro = pub.getSheetByName(T_ROSTER), muutus = false;
  if (!ro) return false;
  var o = nimekirjaKohti_(ro);
  if (o >= 10 && o < N) {
    var v = ro.getRange(RR0, 2, o, 5).getValues();
    ro.insertRowsBefore(RR0 + o - 1, N - o);                  // vahele lisatud read: kõik viited laienevad ise
    var uus = [];
    for (var k = 0; k < N; k++) uus.push(k < o ? v[k].map(function (x) { return x === null ? '' : txt_(x); }) : ['', '', '', '', '']);
    ro.getRange(RR0, 2, N, 5).setValues(uus);
    ro.getRange(RR0, 1, N, 1).setValues(uus.map(function (r, i) { return [i + 1]; }));
    ro.getRange(RR0, 4, N, 1).setNumberFormat('d.mm.yyyy');
    ro.setRowHeights(RR0, N, 24);
    nimekirjaVormid_(ro);
    muutus = true;
  }
  KUUD_ = null;
  kuulehed_(pub).forEach(function (m) { if (laiendaKuu_(m.sh)) muutus = true; });
  if (muutus) { viitedLaiendus_(pub); KUUD_ = null; }
  return muutus;
}

function laiendaKuu_(sh) {
  var o = kuuKohti_(sh);
  if (o < 10 || o >= N) return false;
  var ala = sh.getRange(R0, 1, o, 34), v = ala.getValues(), f = ala.getFormulas();
  var taust = sh.getRange(R0, 1, 2, 3).getBackgrounds();
  sh.insertRowsBefore(R0 + o - 1, N - o);
  var uus = [];
  for (var k = 0; k < N; k++) {
    var row = [k < o ? (f[k][0] ? nimeValem_(sh, R0 + k) : txt_(v[k][0])) : ''];
    for (var c = 1; c < 34; c++) row.push(k < o && v[k][c] !== null ? txt_(v[k][c]) : '');
    uus.push(row);
  }
  reeglitaKirjuta_(sh.getRange(R0, 1, N, 34), function (x) { x.setValues(uus); });
  var r1 = sh.getRange(R0, 35, 1, 13).getFormulasR1C1()[0];
  sh.getRange(R0, 35, N, 13).setFormulasR1C1(uus.map(function () { return r1; }));
  [2, FD].forEach(function (c) {
    var dv = sh.getRange(R0, c).getDataValidation();
    if (dv) sh.getRange(R0, c, N, c === FD ? 31 : 1).setDataValidation(dv);
  });
  sh.getRange(R0, 1, N, 3).setBackgrounds(uus.map(function (r, k) { return taust[k % 2]; }));
  sh.setRowHeights(R0, N, 21);
  return true;
}

// Ülevaate ja Autahvli valemid loevad kuu vahekaarti INDIRECT-iga (tekstina), need ei laiene ise.
function viitedLaiendus_(pub) {
  [T_BOARD, T_FAME].forEach(function (n) {
    var sh = pub.getSheetByName(n);
    if (!sh) return;
    var ala = sh.getRange(1, 1, Math.min(sh.getMaxRows(), 60), Math.min(sh.getMaxColumns(), 30)), f = ala.getFormulas();
    f.forEach(function (row, i) {
      row.forEach(function (x, j) {
        if (!x || x.indexOf('INDIRECT') < 0) return;
        var y = laiendaTekst_(x);
        if (y !== x) ala.getCell(i + 1, j + 1).setFormula(y);
      });
    });
  });
}

function laiendaTekst_(x) {
  var o = N_VANA, d = N - o;
  return x.replace(/!(\$?[A-Z]{1,3}\$?)(\d+):(\$?[A-Z]{1,3}\$?)(\d+)"/g, function (s, a, r1, b, r2) {
    return +r1 === R0 && +r2 === R0 + o - 1 ? '!' + a + r1 + ':' + b + (R0 + N - 1) + '"' : s;
  }).replace(/!(\$?[A-Z]{1,3}\$?)(\d+)"/g, function (s, a, r) {
    return +r === R0 + o + 1 || +r === R0 + o + 2 ? '!' + a + (+r + d) + '"' : s;
  });
}

// Uus inimene: kuu vahekaardil tuleb nimi nähtavale ja päevadele enne liitumist X.
function liida_(m, k, t) {
  if (t > m.end) return;                                  // lõppenud kuusse (1. kuupäev) uut nime ei lisa
  var a = m.sh.getRange(R0 + k, 1);
  if (a.getFormula() === '') a.setFormula(nimeValem_(m.sh, R0 + k));
  xTaide_(m, k, t);
}

// Paus: ainult tulevastest kuudest välja. Käimasolev kuu jätkub nagu enne.
function paus_(m, k, t) {
  if (m.start <= t) return;
  tyhjenda_(m, k, false);
}

// Tagasi: kuu vahekaardil tuleb nimi uuesti nähtavale. Tagastab true, kui kuu oli juba alanud.
function tagasi_(m, k, t) {
  if (t > m.end) return false;
  var a = m.sh.getRange(R0 + k, 1);
  if (a.getFormula() !== '') return false;
  a.setFormula(nimeValem_(m.sh, R0 + k));
  xTaide_(m, k, t);
  return t > m.start;
}

function tyhjenda_(m, k, jataValem) {
  m.sh.getRange(R0 + k, 2, 1, 33).clearContent();          // tase, paar, päevad
  var a = m.sh.getRange(R0 + k, 1);
  if (jataValem) { if (a.getFormula() === '') a.setFormula(nimeValem_(m.sh, R0 + k)); } else a.clearContent();
}

// Eemaldab inimese käimasolevalt kuu vahekaardilt: tema rida kaob ja allolevad read nihkuvad ühe võrra üles.
// Lõpetatud kuus jäävad tulemused alles (kuu summa ei muutu), nime asemele tuleb „Endine osaleja“.
function eemaldaKuust_(m, k, nimed, t) {
  var sh = m.sh, a = sh.getRange(R0, 1, N, 1), i = k;
  if (m.frozen || t > m.end) {
    staatiline_(m);
    var av = a.getValues().map(function (r) { return str_(r[0]); });
    for (var j = 0; j < N; j++) if (nimed.indexOf(av[j]) >= 0) sh.getRange(R0 + j, 1).setValue(EKS);
    return;
  }
  var n = N - i;
  var rng = sh.getRange(R0 + i, 1, n, 34), vals = rng.getValues(), fs = rng.getFormulas();
  var uus = [];
  for (var r = 0; r < n; r++) {
    var src = r + 1 < n ? r + 1 : -1, row = [];
    row.push(src < 0 || fs[src][0] !== '' ? nimeValem_(sh, R0 + i + r) : '');
    for (var c = 1; c < 34; c++) row.push(src < 0 ? '' : txt_(vals[src][c]));
    uus.push(row);
  }
  reeglitaKirjuta_(rng, function (x) { x.setValues(uus); });
}

// Lõppenud kuu nimed valemitest tekstiks, et nimekirja muudatused seda kuud enam ei nihutaks.
function staatiline_(m) {
  var a = m.sh.getRange(R0, 1, N, 1);
  if (!a.getFormulas().some(function (r) { return r[0]; })) return;
  a.setValues(a.getValues().map(function (r) { return [txt_(r[0])]; }));
}

// X kõigile tühjadele päevadele enne tänast.
function xTaide_(m, k, t) {
  var n = Math.min(m.days, t - m.start);
  if (n <= 0) return;
  var r = m.sh.getRange(R0 + k, FD, 1, n), v = r.getValues()[0], muutus = false;
  v = v.map(function (x) { if (x === '' || x === null) { muutus = true; return 'X'; } return x; });
  if (muutus) reeglitaKirjuta_(r, function (x) { x.setValues([v]); });
}

// Päevalahtri reegel ei lase skriptilgi X-i kirjutada, kui nimekirja liitumiskuupäev pole veel kirjas (nt uus nimi,
// mille kuupäev kirjutatakse alles pärast kuu vahekaarte). Skript paneb need X-id ise, seega reegel on kirjutamise ajaks maas.
function reeglitaKirjuta_(r, fn) {
  r.clearDataValidations();
  try { return fn(r); } finally { paevaReeglid_(r.getSheet()); }
}

// Kuu vahekaardi päevade ja taseme reegel, alati valmis kujul (mitte getDataValidations → setDataValidations: see nihutas
// suhtelisi viiteid ja kõik sissekanded muutusid kehtetuks, Erik 12.10 Swedis). Käib ka öösel, nii paraneb vigane reegel ise.
function paevaReeglid_(sh) {
  var piir = plank_(sh);
  sh.getRange(R0, FD, N, 31).setDataValidation(SpreadsheetApp.newDataValidation().requireFormulaSatisfied('=' + KH_PATCH.day_rule)
    .setAllowInvalid(false).setHelpText(piir ? PLANK_ABI : KH_PATCH.day_help).build());
  sh.getRange(R0, 2, N, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(TASEMED, true)
    .setAllowInvalid(false).setHelpText(KH_PATCH.level_help).build());
  plankPais_(sh, piir);
}

// Plangu kuu (Erik 27.10): kirja saab panna ainult 60, 90, 120, 150 … sekundit. Päevareegel (KH_PATCH.day_rule) tunneb
// plangu ise ära harjutuse nime järgi (AW8/AW9), siin on abitekst, päise lisa ja kleepimise kontroll (paevadeKontroll_).
var PLANK_MIN = 60, PLANK_SAMM = 30;
var PLANK_ABI = 'Kirjuta oma reale tänasesse või eilsesse lahtrisse: aeg sekundites 30 kaupa, alates 60-st (60, 90, 120, 150 …), J (kuni 2 kuus) või H. / ' +
  "Use your row, today's or yesterday's cell: seconds in steps of 30, from 60 (60, 90, 120, 150 …), J (max 2 a month) or H.";
var PLANK_PAIS = '&IF(' + LANG + '="English","  ·  ⏱ Enter seconds in steps of 30, from 60: 60, 90, 120, 150 …",' +
  '"  ·  ⏱ Kirjuta aeg 30 sekundi kaupa, alates 60-st: 60, 90, 120, 150 …")';
function plank_(sh) { return /plank/i.test(str_(sh.getRange(8, AW).getValue()) + ' ' + str_(sh.getRange(9, AW).getValue())); }
function plankOk_(x) { return x >= PLANK_MIN && x % PLANK_SAMM === 0; }
function plankPais_(sh, piir) {
  var c = sh.getRange(1, FD), f = c.getFormula();
  if (!f) return;
  var i = f.indexOf('⏱'), alus = i < 0 ? f : f.slice(0, f.lastIndexOf('&IF(', i));   // vana lisa ära, ka kui Sheets kirjutas valemi veidi teisiti
  var uus = alus + (piir ? PLANK_PAIS : '');
  if (uus !== f) c.setFormula(uus);
}

function onValem_(m, k) { return m.sh.getRange(R0 + k, 1).getFormula() !== ''; }

// Kas real on selle kuu kirjeid (number, J või H)?
function kirjed_(m, k) {
  return m.sh.getRange(R0 + k, FD, 1, 31).getValues()[0].some(function (x) {
    return typeof x === 'number' || /^[JH]$/i.test(String(x).trim());
  });
}

// Tase: valida ja muuta saab kuu (või oma liitumise) esimese 7 päeva jooksul, siis on see kuu lõpuni lukus.
var TASEMED = ['Algaja · Starter', 'Põhi · Base', 'Pluss · Plus', 'Tipp · Beast'];
function tase_(e, sh, t) {
  return lukk7_(e, sh, t, 'Taset saab valida ja muuta ainult esimese 7 päeva jooksul, nüüd on see kuu lõpuni lukus. / ' +
    'You can pick or change your level only in your first 7 days, now it\'s locked until the month ends.');
}

// Erik 1.10: tiimi saab kirja panna ja muuta samuti ainult esimese 7 päeva jooksul, et keegi ei teeks kuu lõpus
// juba 100% peal olijatega kiiresti tiimi ainult lisapiletite pärast.
function tiim_(e, sh, t) {
  return lukk7_(e, sh, t, 'Tiimi saab kirja panna või muuta ainult esimese 7 päeva jooksul kuu algusest või oma liitumisest. ' +
    'Nüüd on tiim kuu lõpuni lukus, seepärast võeti sinu muudatus tagasi. Uue tiimi saad teha järgmisel kuul. / ' +
    'You can set or change your team only in your first 7 days of the month or after joining. Your team is now locked ' +
    'until the month ends, so your change was undone. You can make a new team next month.');
}

// Tase ja tiim: lubatud kuu algusest või liitumisest 7 päeva, hiljem võetakse muudatus tagasi. true = võeti tagasi.
function lukk7_(e, sh, t, teade) {
  var r = e.range, row = r.getRow();
  if (r.getNumRows() !== 1 || row < R0 || row >= R0 + N) return false;
  var s = sh.getRange(1, AW, 2, 1).getValues();
  if (s[0][0] !== 'KUULEHT') return false;
  var start = toSerial_(s[1][0]);
  if (start === null) return false;
  var liitus = toSerial_(e.source.getSheetByName(T_ROSTER).getRange(RR0 + row - R0, 4).getValue());
  if (t <= Math.max(start, liitus === null ? start : liitus) + 6) return false;
  if (e.value === undefined && str_(r.getValue()) !== '') return false;   // kleepimine: vana väärtust ei tea, jätan alles
  if (e.oldValue === undefined || e.oldValue === null || e.oldValue === '') r.clearContent(); else r.setValue(e.oldValue);
  teata_(e, [teade]);
  return true;
}

// ================================================================ kuu vahekaardid

// Kõik kuu vahekaardid alguse järjekorras. elusad = true jätab vahele lõpetatud (aastaga nimega) vahekaardid.
var KUUD_ = null;
function kuulehed_(pub, elusad) {
  if (!KUUD_) {
    KUUD_ = [];
    pub.getSheets().forEach(function (sh) {
      if ([T_GUIDE, T_ROSTER, T_BOARD, T_FAME, T_RULES, T_PLAN].indexOf(sh.getName()) >= 0) return;
      var m = kuuInfo_(sh);
      if (m) KUUD_.push(m);
    });
    KUUD_.sort(function (a, b) { return a.start - b.start; });
  }
  return KUUD_.filter(function (m) { return !elusad || !/\d{4}/.test(m.name); });
}

function kuuInfo_(sh) {
  if (sh.getMaxColumns() < AW) return null;
  var v;
  try { v = sh.getRange(1, AW, 20, 1).getValues(); } catch (err) { return null; }
  if (v[0][0] !== 'KUULEHT') return null;
  var start = toSerial_(v[1][0]), days = Number(v[2][0]);
  if (start === null || !days) return null;
  return { sh: sh, name: sh.getName(), start: start, days: days, end: start + days - 1, frozen: v[19][0] === 'lukus',
    plank: /plank/i.test(str_(v[7][0]) + ' ' + str_(v[8][0])) };
}

function kuuLeht_(pub, y, m) {
  var s = serial_(y, m, 1), k = kuulehed_(pub);
  for (var i = 0; i < k.length; i++) if (k[i].start === s) return k[i];
  return null;
}

function uuedKuud_(pub, plan, t) {
  var d = ymd_(t), n = jargmine_(d[0], d[1]), cfg;
  if (!kuuLeht_(pub, d[0], d[1]) && (cfg = planRida_(plan, d[0], d[1]))) looKuu_(pub, d[0], d[1], cfg, t, topelt_(plan, d[0], d[1]));
  if (d[2] >= 20 && !kuuLeht_(pub, n[0], n[1]) && (cfg = planRida_(plan, n[0], n[1]))) looKuu_(pub, n[0], n[1], cfg, t, topelt_(plan, n[0], n[1]));
}

// Uus kuu vahekaart: alati uusimast mallist (mitte eelmise kuu koopiast), seaded plaanist, nimed nimekirjast.
function looKuu_(pub, y, m, cfg, t, topelt) {
  var start = serial_(y, m, 1), days = paevi_(y, m), nimi = lehenimi_(y, m);
  var kuud = kuulehed_(pub);
  for (var i = 0; i < kuud.length; i++) if (kuud[i].start === start) return kuud[i].sh;
  var ees = pub.getSheetByName(nimi);
  if (ees) {                                                // sama nimega vana vahekaart jääb alles teise nimega
    ees.setName(vabaNimi_(pub, nimi + ' (vana)'));
    if (kuuInfo_(ees)) registreeri_(pub, ees, nimi);
  }
  var ajutine = impordi_(PUB_NAME + ' (ajutine)', null), sh;
  try {
    var src = ajutine.getSheets().filter(function (s) { return kuuInfo_(s); })[0];
    sh = src.copyTo(pub);
    viited_(sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()), sh.getName(), nimi);
    sh.setName(nimi);
  } finally { DriveApp.getFileById(ajutine.getId()).setTrashed(true); }
  try {
  if (sh.isSheetHidden()) sh.showSheet();
  var g = pub.getSheetByName(T_GUIDE);
  if (g) sh.getRange('C1').setValue(str_(g.getRange('C3').getValue()) === 'English' ? 'English' : 'Eesti');
  var elus = kuud.filter(function (k) { return !k.frozen; });   // uus kuu tuleb viimase käimasoleva kuu järele, lõppenud kuu jääb paremale
  var parast = elus.length ? elus[elus.length - 1].sh.getIndex() : pub.getSheetByName(T_ROSTER).getIndex();
  pub.setActiveSheet(sh);
  pub.moveActiveSheet(parast + 1);
  KUUD_ = null;

  sh.getRange(2, AW, 14, 1).setValues([[start], [days]].concat(cfg.map(function (x) { return [txt_(x)]; })));
  sh.getRange(2, AW).setNumberFormat('d.mm.yyyy');
  sh.getRange(20, AW).clearContent();
  sh.getRange(21, AW).setValue(Math.max(start, t)).setNumberFormat('d.mm.yyyy');   // X enne seda kuupäeva on lubatud
  sh.getRange(R0, 2, N, 33).clearContent();                 // tase, paar, päevad
  sh.getRange(4, FD, 1, 31).clearContent();                 // 2x
  sh.getRange(22, AW).clearContent();
  topeltKuusse_({ sh: sh, days: days, start: start }, topelt || []);   // start: eripäev (ERIPAEVAD) leitakse kuupäeva järgi
  paevaReeglid_(sh);                                        // plangu kuu reegel ja päis kohe, mitte alles öösel
  var ro = pub.getSheetByName(T_ROSTER).getRange(RR0, 2, N, 2).getValues();
  sh.getRange(R0, 1, N, 1).setValues(ro.map(function (r, k) { return [str_(r[1]) === PAUSE ? '' : nimeValem_(sh, R0 + k)]; }));
  sh.getRange('A3').setFormula(a3Valem_(sh));
  var kuu = { sh: sh, name: nimi, start: start, days: days, end: start + days - 1, frozen: false };
  if (t > start) ro.forEach(function (r, k) { if (str_(r[0]) && str_(r[1]) !== PAUSE) xTaide_(kuu, k, t); });
  registreeri_(pub, sh);
  kaitse_(sh, kuuAvatud_(kuu, t));
  KUUD_ = null;
  vanadKuud_(pub);
  } catch (err) {                                           // pooleli jäänud vahekaart ei jää osalejatele näha
    try { pub.deleteSheet(sh); } catch (e2) {}
    KUUD_ = null;
    throw err;
  }
  return sh;
}

// Kuu on läbi (ja 1. kuupäeva lisapäev ka): nimed jäävad paigale, vahekaart lukku ja peitu.
function kylmuta_(pub, m) {
  var a = m.sh.getRange(R0, 1, N, 1);
  a.setValues(a.getValues().map(function (r) { return [txt_(r[0])]; }));
  var goal = m.sh.getRange(16, AW);                         // ühine eesmärk ei muutu enam, kui nimekiri muutub
  goal.setValue(goal.getValue());
  m.sh.getRange(20, AW).setValue('lukus');
  var d = ymd_(m.start), uus = ET_M[d[1] - 1] + ' ' + d[0] + ' | ' + EN_S[d[1] - 1] + ' ' + d[0];
  if (m.sh.getName() !== uus && !pub.getSheetByName(uus)) {
    var vana = m.sh.getName();
    m.sh.setName(uus);
    m.name = uus;
    registreeri_(pub, m.sh, vana);
  }
  kaitse_(m.sh, [m.sh.getRange('C1')]);                     // keelevalik jääb vabaks, sest vahekaart on nähtav
  m.frozen = true;
  KUUD_ = null;
  vanadKuud_(pub);
}

// Erik 1.11: lõppenud kuu jääb nähtavale (auhinnad loositakse hiljem) ja on uue kuu vahekaardist paremal.
// Peitu läheb alles siis, kui tekib ülejärgmise kuu vahekaart (oktoober kaob, kui detsembri oma tekib).
function vanadKuud_(pub) {
  KUUD_ = null;
  var kuud = kuulehed_(pub), elus = kuud.filter(function (m) { return !m.frozen; });
  var naha = kuud.filter(function (m) {
    return m.frozen && !kuud.some(function (k) { return k.start > m.end + 1; });
  });
  kuud.forEach(function (m) {
    if (!m.frozen) return;
    if (naha.indexOf(m) < 0) { if (!m.sh.isSheetHidden()) m.sh.hideSheet(); }
    else if (m.sh.isSheetHidden()) { m.sh.showSheet(); kaitse_(m.sh, [m.sh.getRange('C1')]); }
  });
  var ankur = elus.length ? elus[elus.length - 1].sh : pub.getSheetByName(T_ROSTER);
  if (!ankur || !naha.length) { KUUD_ = null; return; }
  naha.forEach(function (m, i) {
    var a = ankur.getIndex();                               // 1-põhine; vasakult ära tõstes nihkub ankur ühe võrra
    var koht = m.sh.getIndex() > a ? a + 1 + i : a + i;
    if (m.sh.getIndex() === koht) return;
    pub.setActiveSheet(m.sh);
    pub.moveActiveSheet(koht);
  });
  KUUD_ = null;
}

// Kui plaanis muudetakse kuud, mis pole veel alanud, jõuab muudatus kuu vahekaardile.
// Plaani 2x päevad (tulp O) jõuavad ka käimasolevasse kuusse: kuu 4. rida on alati täpselt plaani päevad.
function synk_(pub, plan, t) {
  kuulehed_(pub, true).forEach(function (m) {
    if (m.frozen || t > m.end) return;
    var d = ymd_(m.start);
    topeltKuusse_(m, topelt_(plan, d[0], d[1]));
    if (m.start < t) return;
    var cfg = planRida_(plan, d[0], d[1]);
    if (!cfg) return;
    var r = m.sh.getRange(4, AW, 12, 1), cur = r.getValues();
    if (cfg.some(function (x, i) { return String(x) !== String(cur[i][0]); })) r.setValues(cfg.map(function (x) { return [txt_(x)]; }));
  });
}

// Kuu vahekaardi 4. rida on alati täpselt plaani 2x päevad (topeltpäevi muudab ainult korraldaja plaanis).
var TOPELT_MARKUS = 'Täna tuleb teha kahekordselt - saad ka 2x pileteid. Tavaline kogus annab ikka 1 pileti ja loeb päeva tehtuks, aga lahter jääb oranžiks.\n\nDo double your target today and you get 2x tickets. The normal amount still gives 1 ticket and counts the day as done, but the cell stays orange.';
// Ühekordsed eripäevad (Erik 30.10): sama raam kui 2x päeval, reas 4 silt ja märkus. Kehtib kõigis gruppides.
// Eripäeval loeb iga tulemus (> 0) päeva tehtuks ja roheliseks (valemid: rea 4 silt, mis pole „2x“; mk_v5.py ERI).
var ERIPAEVAD = {
  '2026-10-31': { silt: 'NATO', link: 'https://shorturl.at/2ytSl',
    markus: 'NATO test: Tee nii palju kätekõverdusi kui suudad 2 min jooksul. Reeglid: https://shorturl.at/2ytSl (klikitav link on vasakul üleval lahtris A4)\nKirjuta lahtrisse oma tulemus. Täna loeb iga tulemus päeva tehtuks, ka siis, kui see jääb alla sinu päeva eesmärgi.\n\n' +
      'NATO test: Do as many push-ups as you can in 2 minutes. Rules: https://shorturl.at/2ytSl (clickable link at the top left, cell A4)\nWrite your result in the cell. Today any result counts the day as done, even if it is below your daily target.' },
  // Erik 29.11: plangu kuu viimane päev nagu oktoobri NATO test, üks katse pausideta. Plangu 30 s sammu reegel sel päeval ei kehti.
  '2026-11-30': { silt: 'MAX',
    markus: 'Täna hoia maksimaalselt kaua planku nii kaua kui jaksad, ilma pausideta. Kirjuta lahtrisse oma aeg sekundites (nt 95) või minutite ja sekunditena (nt 1:35).\nTäna loeb iga tulemus päeva tehtuks, ka siis, kui see jääb alla sinu päeva eesmärgi. Aeg ei pea täna olema 30 sekundi kaupa.\n\n' +
      'Today hold a plank for as long as you can, without breaks. Write your time in the cell in seconds (e.g. 95) or as minutes and seconds (e.g. 1:35).\nToday any result counts the day as done, even if it is below your daily target. Today the time does not have to be in steps of 30.' },
  // Erik 11.12: „Video or it didn't happen“. Arvestus tavaline (silt VIDEO, vt koikLoeb_ ja mk_v5.py), Erik kustutab ilma videota tulemused.
  '2026-12-13': { silt: 'VIDEO',
    markus: 'Video or it didn\'t happen! Täna saada grupi WhatsAppi 4–8-sekundiline video, kus teed kükke. Kirjuta oma tulemus tabelisse nagu alati. Kui videot pole, kustutab korraldaja selle päeva tulemuse ja päev ei lähe arvesse. 😉🦵📸\n\n' +
      'Video or it didn\'t happen! Today send a 4–8 second video of yourself doing squats to the group WhatsApp. Write your result in the table as always. If there is no video, the organiser deletes that day\'s result and the day does not count. 😉🦵📸' }
};
// Erik 11.12: VIDEO päeval („Video or it didn't happen“) on arvestus tavaline (päeva eesmärk), teistel eripäevadel loeb iga tulemus.
// Sama silt on mk_v5.py valemites (ERI jt), silti muutes muuda ka seal.
function koikLoeb_(e) { return !!e && e.silt !== 'VIDEO'; }
function eripaev_(m, p) {
  if (p > m.days) return null;
  var d = ymd_(m.start);
  return ERIPAEVAD[d[0] + '-' + (d[1] < 10 ? '0' : '') + d[1] + '-' + (p < 10 ? '0' : '') + p] || null;
}
// Märkuses link ei ole klikitav ega kopeeritav (Erik 30.10), sildil peidaks link märkuse. Nii on eripäeva link lahtris A4
// (alati nähtaval, ka siis, kui veerud on paremale keritud). Tavakuus on A4 jälle malli valem „⚡ 2x = topeltpäev“.
var A4_VALEM = '=IF(\'' + T_GUIDE + '\'!$C$3="English","⚡ 2x = double day","⚡ 2x = topeltpäev")';
function eriLink_(m) {
  var eri = null, paev = 0;
  for (var p = 1; p <= 31 && !eri; p++) { var e = eripaev_(m, p); if (e && e.link) { eri = e; paev = p; } }
  var a4 = m.sh.getRange(4, 1);
  if (eri) {
    var tekst = '⚡ ' + eri.silt + ' ' + paev + '.' + ymd_(m.start)[1] + ':\n' + eri.link;
    if (!a4.getFormula() && str_(a4.getValue()) === tekst) return false;
    a4.setRichTextValue(SpreadsheetApp.newRichTextValue().setText(tekst).setLinkUrl(eri.link).build()).setWrap(true);
    m.sh.setRowHeight(4, 30);
    return true;
  }
  if (a4.getFormula() || str_(a4.getValue()).indexOf('http') < 0) return false;
  a4.setFormula(A4_VALEM).setWrap(false);
  m.sh.setRowHeight(4, 16);
  return true;
}
function topeltKuusse_(m, paevad) {
  var r = m.sh.getRange(4, FD, 1, 31), v = r.getValues()[0], muutus = false;
  for (var p = 1; p <= 31; p++) {
    var eri = eripaev_(m, p);
    var uus = eri ? eri.silt : p <= m.days && paevad.indexOf(p) >= 0 ? '2x' : '';
    if (str_(v[p - 1]) !== uus) { v[p - 1] = uus; muutus = true; }
  }
  if (muutus) r.setValues([v]);
  var nt = r.getNotes()[0], viimane = R0 + N - 1;           // 2x päeval on kuldne raam kogu veeru ulatuses (rida 2 kuni viimane nimi) ja rea 4 lahtril seletus
  for (var q = 1; q <= 31; q++) {
    var eri = eripaev_(m, q), on = eri || str_(v[q - 1]) === '2x', c = FD + q - 1, markus = eri ? eri.markus : TOPELT_MARKUS;
    if (on) {
      if (nt[q - 1] !== markus) { m.sh.getRange(4, c).setNote(markus); muutus = true; }
      if (eri) m.sh.getRange(4, c).setRichTextValue(SpreadsheetApp.newRichTextValue().setText(eri.silt).build())   // ilma lingita: link peidaks märkuse (Erik 30.10)
        .setBackground('#F2B531');                          // 2x kuldne taust tuleb tingimusvormingust, eripäeval paneme ise
      m.sh.getRange(4, c, viimane - 3, 1).setBorder(null, null, true, null, null, true, '#E6DED3', SpreadsheetApp.BorderStyle.SOLID);   // hallid reajooned tagasi (v11y kustutas need)
      m.sh.getRange(2, c, viimane - 1, 1).setBorder(true, true, true, true, null, null, '#B7791F', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
    } else if (nt[q - 1]) {
      m.sh.getRange(4, c).setNote('').setBackground(null);
      var veerg = m.sh.getRange(2, c, viimane - 1, 1);
      veerg.setBorder(false, false, false, false, false, false);
      m.sh.getRange(4, c, viimane - 3, 1).setBorder(null, null, true, null, null, true, '#E6DED3', SpreadsheetApp.BorderStyle.SOLID);
      muutus = true;
    }
  }
  if (eriLink_(m)) muutus = true;
  var mal = m.sh.getRange(22, AW);
  if (str_(mal.getValue())) mal.setValue('');                // v9b mäletas siin plaani päevi, enam pole vaja
  return muutus;
}

// Plaani tulp O: päevad, mis on 2x (näiteks „7, 21“).
function topelt_(plan, y, m) {
  var i = planiRida_(plan, y, m);
  if (i < 0) return [];
  var s = str_(plan.getRange(PL0 + i, PL_2X).getDisplayValue()), n = paevi_(y, m), out = [];
  (s.match(/\d+/g) || []).forEach(function (x) { var p = Number(x); if (p >= 1 && p <= n && out.indexOf(p) < 0) out.push(p); });
  return out;
}

// Plaani rea number (0 = rida 3) kuule y-m, -1 kui sellist rida pole.
function planiRida_(plan, y, m) {
  var b = plan.getRange(PL0, 2, PLN, 1).getValues();
  for (var i = 0; i < PLN; i++) {
    var s = toSerial_(b[i][0]);
    if (s === null) continue;
    var d = ymd_(s);
    if (d[0] === y && d[1] === m) return i;
  }
  return -1;
}

// Autahvli veerg A on kuude nimekiri (sealt loevad Ülevaade ja Autahvel), veerus AC vahekaardi gid.
function registreeri_(pub, sh, vanaNimi) {
  var f = pub.getSheetByName(T_FAME);
  if (!f) return;
  var a = f.getRange(FAME0, 1, FAMEN, 1).getValues(), g = f.getRange(FAME0, FAME_GID, FAMEN, 1).getValues();
  var nimi = sh.getName(), gid = sh.getSheetId(), i;
  for (i = 0; i < FAMEN; i++) {
    var v = String(a[i][0]);
    if (v === nimi || (vanaNimi && v === vanaNimi) || (v && Number(g[i][0]) === gid)) break;
  }
  if (i === FAMEN) {
    for (i = 0; i < FAMEN; i++) if (String(a[i][0]) === '') break;
    if (i === FAMEN) {                                      // täis: vanim kuu läheb välja
      var jv = f.getRange(FAME0, 10, FAMEN, 1).getValues();
      f.getRange(FAME0, 1, FAMEN - 1, 1).setValues(a.slice(1));
      f.getRange(FAME0, 10, FAMEN - 1, 1).setValues(jv.slice(1));
      f.getRange(FAME0, FAME_GID, FAMEN - 1, 1).setValues(g.slice(1));
      f.getRange(FAME0 + FAMEN - 1, 10).clearContent();
      i = FAMEN - 1;
    }
  }
  f.getRange(FAME0 + i, 1).setValue(nimi);
  f.getRange(FAME0 + i, FAME_GID).setValue(gid);
}

// Juhendi lingid (nimekiri ja käimasolev kuu) ja kuu vahekaartide „tänane päev“ link.
function lingid_(pub) {
  var g = pub.getSheetByName(T_GUIDE), ro = pub.getSheetByName(T_ROSTER);
  var c = g.getRange(1, 3, Math.min(80, g.getMaxRows()), 1).getValues(), kuuLink = null, nimekLink = null;
  c.forEach(function (r, i) {
    var s = String(r[0]);
    var k = s.indexOf('👉'); if (k < 0 || k > 20) return;          // „[VAJUTA SIIA] 👉 …“ (1.10), varem „👉 …“
    if (s.indexOf('Nimekiri') >= 0 && !nimekLink) nimekLink = i + 1; else if (!kuuLink) kuuLink = i + 1;
  });
  var P = 'IF($C$3="English","[TAP HERE] ","[VAJUTA SIIA] ")&';      // Erik 1.10: lingi ees selge käsk
  if (nimekLink) g.getRange(nimekLink, 3).setFormula('=HYPERLINK("#gid=' + ro.getSheetId() + '&range=B4",' + P + '"👉 ' + T_ROSTER + '")');
  var F = "'" + T_FAME + "'!";
  if (kuuLink) g.getRange(kuuLink, 3).setFormula('=IFERROR(HYPERLINK("#gid="&INDEX(' + F + '$AC$5:$AC$40,MATCH(' + F + '$AB$4,' +
    F + '$A$5:$A$40,0)),' + P + '"👉 "&' + F + '$AB$4),' + P + '"👉 "&' + F + '$AB$4)');
  kuulehed_(pub).forEach(function (m) {
    registreeri_(pub, m.sh);
    if (!m.frozen) { m.sh.getRange('A3').setFormula(a3Valem_(m.sh)); nimed_(m.sh); }
  });
}

// Enne kuu algust: „⏳ algab 1.11“; kuu ajal link tänasele päevale.
function a3Valem_(sh) {
  return '=IF(TODAY()<$AW$2,IF(' + LANG + '="English","⏳ starts "&TEXT($AW$2,"d.m"),"⏳ algab "&TEXT($AW$2,"d.m")),' +
    'IF($AW$18=0,IF(' + LANG + '="English","↓ find your name","↓ leia oma nimi"),HYPERLINK("#gid=' + sh.getSheetId() +
    '&range="&ADDRESS(5,3+$AW$18,4),IF(' + LANG + '="English","➜ go to today","➜ tänane päev"))))';
}

// Nimi nimekirjast; nimele vajutades viib link sama rea tänasele päevale.
function nimeValem_(sh, row) {
  var b = "'" + T_ROSTER + "'!B" + (row - 1);
  return '=IF(' + b + '="",,HYPERLINK("#gid=' + sh.getSheetId() + '&range="&ADDRESS(ROW(),3+MAX(1,$AW$18),4),' + b + '))';
}

// ================================================================ lukud

function kaitseKoik_(pub, t) {
  var g = pub.getSheetByName(T_GUIDE), ro = pub.getSheetByName(T_ROSTER), b = pub.getSheetByName(T_BOARD);
  var f = pub.getSheetByName(T_FAME), rl = pub.getSheetByName(T_RULES);
  if (g) kaitse_(g, [g.getRange('C3')]);
  if (ro) kaitse_(ro, [ro.getRange(RR0, 2, N, 2), ro.getRange('D2')].concat(EPOST_UUS ? [ro.getRange(RR0, EP, N, 1)] : []));
  if (b) kaitse_(b, [b.getRange('C3:E3'), b.getRange('C4:E4')]);
  if (f) kaitse_(f, [f.getRange('B3')]);
  if (rl) kaitse_(rl, [rl.getRange('C3')]);
  kuulehed_(pub, true).forEach(function (m) { if (!m.frozen) { kaitse_(m.sh, kuuAvatud_(m, t)); paevaReeglid_(m.sh); } });
  kuulehed_(pub).forEach(function (m) { if (m.frozen) lopetatudReegel_(m.sh); });
}

// Erik 29.11: telefonis avanes kuu vahekaart aeglaselt. Päevareegel on nüüd kergem (KH_PATCH.day_rule, IF-id), see läheb ka
// lõppenud kuu vahekaardile (seal reegel muidu enam ei uuene). Ainult siis, kui seal on veel vana reegel.
function lopetatudReegel_(sh) {
  var r = sh.getRange(R0, FD, N, 31), dv = r.getCell(1, 1).getDataValidation(), f = '=' + KH_PATCH.day_rule;
  if (!dv) return;
  var c = dv.getCriteriaValues();
  if (c && c[0] === f) return;
  r.setDataValidation(SpreadsheetApp.newDataValidation().requireFormulaSatisfied(f)
    .setAllowInvalid(false).setHelpText(plank_(sh) ? PLANK_ABI : KH_PATCH.day_help).build());
}

// Kuu vahekaardil on lahti keelevalik, tase, paar ja päevad eilsest ülehomseni (öö ja päeva vahetus mahub sisse).
// Mida täpselt kirjutada saab (ainult täna ja eile), otsustab lahtri reegel.
function kuuAvatud_(m, t) {
  var open = [m.sh.getRange('C1')];                         // keelevalik
  if (t <= m.end + 1) open.push(m.sh.getRange(R0, 2, N, 2));
  var a = Math.max(m.start, t - 1), b = Math.min(m.end, t + 2);
  if (a <= b) open.push(m.sh.getRange(R0, FD + a - m.start, N, b - a + 1));
  return open;
}

function kaitse_(sh, open) {
  var p = sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)[0] || sh.protect();
  p.setDescription('Kuu harjutus');
  p.setUnprotectedRanges(open);
  p.addEditor(Session.getEffectiveUser());
  p.removeEditors(p.getEditors());
  if (p.canDomainEdit()) p.setDomainEdit(false);
}

// ================================================================ plaan ja numbrid

// Plaani rida kuule y-m: [Algaja, Põhi, Pluss, Tipp, harjutus, exercise, ühik, unit, Algaja märkus ×2, Tipp märkus ×2]
function planRida_(plan, y, m) {
  var rows = plan.getRange(PL0, 1, PLN, 14).getValues();
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], s = toSerial_(r[1]);
    if (s === null) continue;
    var d = ymd_(s);
    if (d[0] !== y || d[1] !== m) continue;
    var ex = str_(r[2]), a = num_(r[4]), po = num_(r[5]), p = num_(r[6]), tp = num_(r[7]);
    if (!ex || !(a > 0) || !(po > 0) || !(p > 0) || !(tp > 0)) return null;
    var uEt = str_(r[8]) || 'kordust', uEn = str_(r[9]) || (/^sek/i.test(uEt) ? 'seconds' : 'reps');
    return [a, po, p, tp, ex, str_(r[3]) || ex, uEt, uEn, str_(r[10]), str_(r[11]) || str_(r[10]), str_(r[12]), str_(r[13]) || str_(r[12])];
  }
  return null;
}

// Numbrid postituste jaoks (vahekaardi „Kuuharjutus“ peidetud veerg U).
function statistika_(plan, pub, d0) {
  var d = ymd_(d0), p = eelmine_(d[0], d[1]);
  var c = kuuLeht_(pub, d[0], d[1]), e = kuuLeht_(pub, p[0], p[1]);
  var sc = c ? kuuNumbrid_(c.sh, true) : kuuNumbrid_(null), se = e ? kuuNumbrid_(e.sh) : kuuNumbrid_(null);
  plan.getRange('U6:U10').setValues([[sc.kokku], [sc.eesmark], [sc.inimesi], [sc.p80], [sc.p100]]);
  plan.getRange('U12:U19').setValues([[se.kokku], [se.eesmark], [se.inimesi], [se.p80], [se.nimed100.join(', ')],
    [se.kuningas], [se.tagasi.join(', ')], [Utilities.formatDate(new Date(), TZ, 'd.MM.yyyy HH:mm')]]);
  var sk = d[2] <= 2 ? [d[0], d[1]] : jargmine_(d[0], d[1]);          // Start: 1.–2. selle kuu, muidu järgmine start
  var s1 = sk[1] === d[1] ? sc : (function (k) { return k ? kuuNumbrid_(k.sh) : kuuNumbrid_(null); })(kuuLeht_(pub, sk[0], sk[1]));
  plan.getRange('U21:U22').setValues([[s1.eesmark], [s1.inimesi]]);
  var varem = c && sc.taisPaev ? c.days - sc.taisPaev : 0, jaanud = c ? c.end - d0 + 1 : 0;   // Erik 27.10: eesmärk täis enne kuu lõppu
  plan.getRange('U23:U24').setValues(varem > 0 && jaanud > 0 ? [[varem], [jaanud]] : [[''], ['']]);
}

// kaib: kuu käib alles, siis loeb tempo (TÄITMINE), ka enne 10 arvestatud päeva (Erik 4.10: nädalakirjas oli 0 inimest 100% peal).
function kuuNumbrid_(sh, kaib) {
  var o = { kokku: 0, eesmark: 0, inimesi: 0, p80: 0, p100: 0, nimed100: [], kuningas: '', tagasi: [], taisPaev: 0 };
  if (!sh) return o;
  o.eesmark = Number(sh.getRange(16, AW).getValue()) || 0;
  var parim = 0, paevas = [];                                      // paevas[k]: grupi kokku kuu (k+1). päeval
  sh.getRange(R0, 1, N, 47).getValues().forEach(function (r) {      // A … AU
    var nimi = str_(r[0]);
    if (!nimi) return;
    for (var k = 0; k < 31; k++) if (typeof r[FD - 1 + k] === 'number') paevas[k] = (paevas[k] || 0) + r[FD - 1 + k];
    var pct = r[36], lisa = Number(r[38]) || 0, embleem = str_(r[40]) !== '';   // embleem: vähemalt 10 arvestatud päeva
    o.inimesi++;
    for (var k = 0; k < 31; k++) if (typeof r[FD - 1 + k] === 'number') o.kokku += r[FD - 1 + k];   // 23.11: KOKKU (AL) on sekundite kuul minutid, siin päevade summa ühikutes
    if (typeof pct === 'number' && (embleem || kaib)) {
      if (pct >= 0.8) o.p80++;
      if (pct >= 1) { o.p100++; o.nimed100.push(nimi); }
      if (r[46] === 1 && pct >= 0.8 && embleem) o.tagasi.push(nimi);
    }
    if (lisa > parim) { parim = lisa; o.kuningas = nimi; }
  });
  for (var k = 0, sum = 0; k < paevas.length && o.eesmark > 0; k++) {   // päev, mil ühine eesmärk sai täis (0 = pole täis)
    sum += paevas[k] || 0;
    if (sum >= o.eesmark) { o.taisPaev = k + 1; break; }
  }
  return o;
}

// ================================================================ e-kirjad

function meeldetuleta_(pub, plan, t, props, to) {
  var key = 'meeldetuletus:' + t;
  if (props.getProperty(key)) return;
  var d = ymd_(t), n = jargmine_(d[0], d[1]), p = eelmine_(d[0], d[1]), viimane = paevi_(d[0], d[1]), k = null, selle = false;
  if (d[2] <= 3 && !kuuLeht_(pub, d[0], d[1]) && kuuLeht_(pub, p[0], p[1])) { k = d; selle = true; }
  else if ((d[2] === 20 || d[2] === 25 || d[2] === viimane) && kuuLeht_(pub, d[0], d[1]) &&
           !kuuLeht_(pub, n[0], n[1]) && !planRida_(plan, n[0], n[1])) k = n;
  if (!k) return;
  var g = ET_G[k[1] - 1], G = g.charAt(0).toUpperCase() + g.slice(1);
  var tekst = G + ' harjutus on plaanis veel kirjutamata' + (selle ? ', seepärast pole ühises tabelis selle kuu vahekaarti ja osalejad ei saa kirja panna.' : '.') +
    '\n\nAva oma tabelis vahekaart „Kuuharjutus“ ja täida ' + g + ' real harjutus ja numbrid (tulbad C–H).' +
    (selle ? '\n\nSiis vali menüüst „Kuu harjutus → Loo uus kuu vahekaart kohe“.'
           : '\n\nUus kuu vahekaart tuleb ühisesse tabelisse järgmisel ööl ise. Kohe saad selle teha menüüst „Kuu harjutus → Loo uus kuu vahekaart kohe“.');
  kiri_({ to: to, subject: 'Kuu harjutus: kirjuta ' + g + ' harjutus plaani', body: tekst,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">' + html_(tekst) + '</div>', name: 'Kuu harjutus' });
  props.setProperty(key, new Date().toISOString());
}

// Erik 29.11: Swedi grupi postitus on WhatsAppis üks eestikeelne sõnum, mille lõpus on ingliskeelse Google Docsi link
// (inglise tekst ei täida grupi vestlust). Dokument tehakse ise, igaüks saab lingiga vaadata. Kehtib ka küsimusele.
var EN_DOKIGA = ['swed'];
function enDokiga_() { return !!GRUPP_ && EN_DOKIGA.indexOf(String(GRUPP_.nimi).toLowerCase()) >= 0; }

// Ingliskeelne dokument postitusele; sama tekst saab sama dokumendi (nt PROOV ja päris kiri). Viga → null, kiri läheb ilma lingita.
function enDok_(nimi, en) {
  try {
    var props = props_(), h = 0;
    for (var i = 0; i < en.length; i++) h = (h * 31 + en.charCodeAt(i)) | 0;
    var key = en.length + ':' + h, mal = {};
    try { mal = JSON.parse(props.getProperty('EN_DOKID') || '{}') || {}; } catch (err) { mal = {}; }
    if (mal[key]) {
      try { if (!DriveApp.getFileById(mal[key]).isTrashed()) return 'https://docs.google.com/document/d/' + mal[key] + '/edit?usp=sharing'; } catch (err) {}
    }
    var doc = DocumentApp.create('Kuu harjutus' + silt_() + ' · ' + nimi + ' · ' + Utilities.formatDate(new Date(), TZ, 'd.MM.yyyy') + ' | English');
    var body = doc.getBody(), read = en.split('\n');
    body.clear();
    body.getParagraphs()[0].setText(read[0]);
    for (var j = 1; j < read.length; j++) body.appendParagraph(read[j]);
    var id = doc.getId();
    doc.saveAndClose();
    var f = DriveApp.getFileById(id);
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    try { var k = enKaust_(); if (k) f.moveTo(k); } catch (err) {}
    mal[key] = id;
    var v = Object.keys(mal);                                  // meeles ainult viimased 30
    while (v.length > 30) delete mal[v.shift()];
    props.setProperty('EN_DOKID', JSON.stringify(mal));
    return 'https://docs.google.com/document/d/' + id + '/edit?usp=sharing';
  } catch (err) { Logger.log('enDok_: ' + (err && err.message ? err.message : err)); return null; }
}

// Kaust „Kuu harjutus · Swed · English“ ühise tabeliga samas kaustas.
function enKaust_() {
  var props = props_(), id = props.getProperty('EN_KAUST');
  if (id) { try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (err) {} }
  var pub = avalik_(), ylem = pub && kaust_(pub) ? DriveApp.getFolderById(kaust_(pub)) : DriveApp.getRootFolder();
  var nimi = 'Kuu harjutus' + silt_() + ' · English', it = ylem.getFoldersByName(nimi);
  var k = it.hasNext() ? it.next() : ylem.createFolder(nimi);
  props.setProperty('EN_KAUST', k.getId());
  return k;
}

function saada_(to, nimi, et, en, proov, lisa) {
  var enUrl = null, lisaUrl = null;
  if (enDokiga_()) {
    enUrl = enDok_(nimi, en);
    if (enUrl) et = et + '\n\nEnglish: ' + enUrl;
    if (lisa) {
      lisaUrl = enDok_(nimi + ' · Question', lisa[1]);
      if (lisaUrl) lisa = [lisa[0] + '\n\nEnglish: ' + lisaUrl, lisa[1]];
    }
  }
  var plokk = function (pealkiri, tekst, silt) {
    return '<h3 style="margin:22px 0 8px">' + pealkiri + '</h3>' +
      '<a href="https://wa.me/?text=' + encodeURIComponent(tekst) + '" style="display:inline-block;background:#25D366;color:#fff;' +
      'padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">📲 ' + silt + '</a>' +
      '<div style="white-space:pre-wrap;background:#F6F1EA;border-radius:8px;padding:12px;margin-top:10px">' + html_(tekst) + '</div>';
  };
  var html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#2B241E;max-width:560px">' +
    '<p>Postitus <b>' + html_(nimi) + '</b> on valmis. Vajuta nupule, vali WhatsAppis grupp ja saada.</p>' +
    (enUrl ? '<p>Eestikeelse teksti lõpus on ingliskeelse dokumendi link, nii et grupile piisab ühest sõnumist. ' +
      '<a href="' + enUrl + '">Ava ingliskeelne dokument</a></p>' : '') +
    (enDokiga_() && !enUrl ? '<p><b>Ingliskeelset dokumenti ei õnnestunud teha.</b> Saada vajadusel ka ingliskeelne tekst allpool.</p>' : '') +
    plokk('Eesti keeles', et, 'Ava WhatsAppis') + plokk('In English', en, 'Open in WhatsApp') +
    (lisa ? '<p style="margin-top:28px">Soovi korral saada pärast tulemusi ka see küsimus:</p>' + plokk('Küsimus', lisa[0], 'Ava WhatsAppis') +
      plokk('Question', lisa[1], 'Open in WhatsApp') : '') + '</div>';
  var body = 'Postitus "' + nimi + '" on valmis.' + (enUrl ? '\nIngliskeelne dokument: ' + enUrl : '') + '\n\nEESTI KEELES\n' + et + '\n\nAva WhatsAppis: https://wa.me/?text=' + encodeURIComponent(et) +
    '\n\n\nIN ENGLISH\n' + en + '\n\nOpen in WhatsApp: https://wa.me/?text=' + encodeURIComponent(en) +
    (lisa ? '\n\n\nKÜSIMUS\n' + lisa[0] + '\n\n' + lisa[1] : '');
  kiri_({ to: to, subject: (proov ? 'PROOV · ' : '') + 'Kuu harjutus: ' + nimi, body: body, htmlBody: html, name: 'Kuu harjutus' }, proov);
}

function saaja_(plan) {
  return str_(plan.getRange(C_EMAIL).getValue()) || Session.getEffectiveUser().getEmail();
}

// ================================================================ keel

function keeleLahter_(sh) {
  var n = sh.getName();
  for (var i = 0; i < KEEL.length; i++) if (KEEL[i][0] === n) return KEEL[i][1];
  return kuuInfo_(sh) ? 'C1' : null;
}

// Keel on lahtris Juhend!C3 (sealt loevad kõik valemid); teiste vahekaartide keelelahtrid näitavad sama.
function keel_(pub, lang) {
  if ((lang !== 'Eesti' && lang !== 'English') || !(Number(props_().getProperty('PUB_VER:' + pub.getId())) >= 6)) return;
  var sea = function (sh, a1) { var r = sh.getRange(a1); if (r.getValue() !== lang) r.setValue(lang); };
  KEEL.forEach(function (k) { var sh = pub.getSheetByName(k[0]); if (sh) sea(sh, k[1]); });
  kuulehed_(pub).forEach(function (m) { sea(m.sh, 'C1'); });
}

function keeleSilt_(r, tume, joondus) {
  r.setValue(LANG_LABEL).setFontFamily('Roboto').setFontSize(8).setFontWeight('bold').setFontColor(tume ? '#D9CEC0' : '#6E655B')
    .setHorizontalAlignment(joondus || 'center').setVerticalAlignment('middle').setWrap(true);
  if (tume) r.setBackground('#2B241E');
}

function keeleValik_(r, lang, suurus) {
  r.setValue(lang).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Eesti', 'English'], true).setAllowInvalid(false).build())
    .setBackground('#F2E8DA').setFontFamily('Oswald').setFontSize(suurus).setFontWeight('bold').setFontColor('#8B6B47')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
}

// ================================================================ vanema ühise tabeli uuendamine

function uus_(pub) {
  return Number(props_().getProperty('PUB_VER:' + pub.getId())) >= PUB_VER;
}

// Muutunud tekstid (leitakse vana valemi või teksti järgi). Kiire: käib ka kohe uue koodi järel, enne pikka Seadistat (Erik 30.10).
function tekstid_(pub) {
  var lehed = {}, kuud = kuulehed_(pub).map(function (m) { return m.sh; });   // muutunud tekstid (leitakse vana valemi järgi)
  KH_PATCH.cells.forEach(function (c) { (lehed[c[0]] = lehed[c[0]] || []).push(c); });
  Object.keys(lehed).forEach(function (nimi) {
    var shs = nimi === '*kuu*' ? kuud : [pub.getSheetByName(nimi)].filter(Boolean);
    shs.forEach(function (sh) {
      var n = Math.min(sh.getMaxRows(), 120), nc = Math.min(sh.getMaxColumns(), 50);
      var f = sh.getRange(1, 1, n, nc).getFormulas(), v = sh.getRange(1, 1, n, nc).getValues();
      lehed[nimi].forEach(function (c) {
        var vana = c[1].replace(/\s+/g, ''), valem = c[1].charAt(0) === '=';
        for (var i = 0; i < n; i++) for (var j = 0; j < nc; j++) {
          var cur = valem ? f[i][j] : (f[i][j] ? '' : String(v[i][j]));
          if (!cur || cur.replace(/\s+/g, '') !== vana) continue;
          var cell = sh.getRange(i + 1, j + 1);
          if (String(c[2]).charAt(0) === '=') cell.setFormula(c[2]); else cell.setValue(c[2]);
          f[i][j] = valem ? c[2] : ''; v[i][j] = c[2];
          if (c[3]) { sh.setRowHeight(i + 1, Math.round(c[3])); cell.setWrap(true); }
        }
      });
    });
  });
}

// v5 → v6: keelevalik igale vahekaardile, „Eemalda“, uued tekstid, uus reeglite vahekaart. Kirjed jäävad alles.
function uuenda_(pub) {
  var ver = Number(props_().getProperty('PUB_VER:' + pub.getId())) || 5;
  var g = pub.getSheetByName(T_GUIDE), lang = g && str_(g.getRange('C3').getValue()) === 'English' ? 'English' : 'Eesti';
  KUUD_ = null;
  var vead = [];
  var proovi = function (nimi, fn) {                             // üks ebaõnnestunud samm ei peata ülejäänut
    try { fn(); } catch (err) { vead.push(nimi + ': ' + (err && err.message ? err.message : err)); }
  };

  proovi('read', function () { laienda_(pub); viitedLaiendus_(pub); });
  proovi('tekstid', function () { tekstid_(pub); });
  if (ver < 6) uuenda6_(pub, g, lang);

  var ajutine = null;
  proovi('mall', function () { ajutine = impordi_(PUB_NAME + ' (ajutine)', null); });   // uusim kujundus, ilma kirjeteta
  if (ajutine) {
    try {
      proovi('reeglid ja juhend', function () {
        var uusR = ajutine.getSheetByName(T_RULES).copyTo(pub), vanaR = pub.getSheetByName(T_RULES);
        var koht = vanaR ? vanaR.getIndex() : pub.getSheets().length;
        if (vanaR) pub.deleteSheet(vanaR);
        uusR.setName(T_RULES);
        uusR.getRange('C3').setValue(lang);
        pub.setActiveSheet(uusR);
        pub.moveActiveSheet(koht);
        juhend_(pub, ajutine.getSheetByName(T_GUIDE), lang);
      });
      proovi('kuu vahekaardid', function () {
        var mall = ajutine.getSheets().filter(function (x) { return kuuInfo_(x); })[0];
        KUUD_ = null;
        kuulehed_(pub, true).forEach(function (m) { if (!m.frozen) kuuMall_(m.sh, mall); });
        kuulehed_(pub, false).forEach(function (m) { summaRida_(m.sh, mall); });   // 1.12: ka lõppenud kuud
      });
      proovi('ülevaade', function () { valemid_(ajutine.getSheetByName(T_BOARD), pub.getSheetByName(T_BOARD)); });
      proovi('edetabel', function () { edetabel_(pub, ajutine.getSheetByName(T_BOARD)); });
      proovi('loosi vahekaart', function () { loosiLeht_(pub, plaan_(privaatne_())); });
      proovi('loosivõitjad', function () { voitjadVaade_(pub, true); });   // edetabel_ tühjendas ka selle ala
      proovi('vana kuu', function () { vanadKuud_(pub); });
      proovi('automaatne paus', function () { KUUD_ = null; autoPaus_(pub, plaan_(privaatne_()), tana_()); });   // kui öine töö jäi vahele (Erik 2.11)
      proovi('pausid lõppu', function () { KUUD_ = null; pausidOosel_(pub); });
      proovi('autahvli valemid', function () {
        var mf = ajutine.getSheetByName(T_FAME), f = pub.getSheetByName(T_FAME);
        if (!mf || !f) return;
        var r1 = mf.getRange(FAME0, 2, 1, 8).getFormulasR1C1()[0];
        f.getRange(FAME0, 2, FAMEN, 8).setFormulasR1C1(Array.apply(null, Array(FAMEN)).map(function () { return r1; }));
        f.setColumnWidth(4, mf.getColumnWidth(4));                // 1.12: KOKKU TEHTUD koos ühikuga („20,464 kordust“)
      });
    } finally { DriveApp.getFileById(ajutine.getId()).setTrashed(true); }
  }

  if (ver < 7) proovi('värvid', function () { varvid_(pub); });
  var ro = pub.getSheetByName(T_ROSTER);
  if (ro) proovi('nimekiri', function () { nimekirjaVormid_(ro); });
  if (ro) proovi('e-posti veerg ja osalejad', function () { epostVeerg_(pub); regSynk_(pub); });
  proovi('autahvel', function () { autahvel_(pub); });
  proovi('päised', function () {
    [T_ROSTER, T_BOARD, T_FAME].forEach(function (n) {           // telefonis lõikas külmutatud ala kõrge päise pooleks
      var sh = pub.getSheetByName(n);
      if (sh && sh.getFrozenRows()) sh.setFrozenRows(0);
    });
  });

  KUUD_ = null;
  if (!vead.length) props_().setProperty('PUB_VER:' + pub.getId(), String(PUB_VER));
  return vead;
}

// Käimasolev kuu vahekaart saab uusima kujunduse: rea valemid, uued tulbad (AX järjest, AY koht), päised, värvid,
// tingimusvormingud, lahtri reeglid ja nimede lingid. Kirjed (A–AH) ja seaded (AV:AW) jäävad puutumata.
// 31.10 Erik: LISA (AM) alla eesmärgi miinusega. Tabeli importimisel jäi Sheetsis vorming ilma miinuseta (Vladimir -5% näitas 0%),
// seepärast paneb skript vormingu ise peale, kõigile kuu vahekaartidele (ka lukus).
var LISA_VORM = '"+"0%;"-"0%;0%';
function lisaVorming_(pub) {
  kuulehed_(pub, false).forEach(function (m) {
    try { m.sh.getRange(R0, 39, N, 1).setNumberFormat(LISA_VORM); } catch (err) { Logger.log('LISA vorming: ' + err); }
  });
}

// Erik 1.12: „Σ kokku“ rida (106. järel, R0 + N + 2) on sekundite kuul tundides ja minutites (päeva all „1h30m“,
// KOKKU all „13h ja 3m“), kordustega kuul number nagu enne. Ainult valemid, kõigil kuu vahekaartidel (ka lõppenud kuudel).
// 2.12: tühja valemi ('') kirjutamine andis Sheetsis AI:AK lahtritesse #ERROR!, seepärast ainult D:AH ja AL eraldi ning AI:AK tühjaks.
function summaRida_(sh, mall) {
  if (!mall || kuuKohti_(sh) !== N) return;
  var r = R0 + N + 2, mp = mall.getRange(r, FD, 1, 31).getFormulasR1C1(), mk = mall.getRange(r, 38).getFormulasR1C1()[0][0];
  if (!mp[0][0] || !mk) return;
  var p = sh.getRange(r, FD, 1, 31), k = sh.getRange(r, 38), vahe = sh.getRange(r, FD + 31, 1, 38 - FD - 31);
  if (JSON.stringify(p.getFormulasR1C1()) !== JSON.stringify(mp)) p.setFormulasR1C1(mp);
  if (k.getFormulasR1C1()[0][0] !== mk) k.setFormulasR1C1([[mk]]);
  if (vahe.getValues()[0].some(function (x) { return x !== ''; }) || vahe.getFormulas()[0].some(function (x) { return x; })) vahe.clearContent();
}

function kuuMall_(sh, mall) {
  if (!mall) return;
  if (sh.getMaxColumns() < KUU_TULPI) sh.insertColumnsAfter(sh.getMaxColumns(), KUU_TULPI - sh.getMaxColumns());
  sh.showColumns(SEERIA, 2);
  var o = kuuKohti_(sh);
  if (o !== N) return;                                       // vana suurus: laienda_ teeb enne ära
  [[35, 13], [SEERIA, 2]].forEach(function (p) {             // AI:AU ja AX:AY (AV:AW on seaded)
    var r1 = mall.getRange(R0, p[0], 1, p[1]).getFormulasR1C1()[0];
    sh.getRange(R0, p[0], N, p[1]).setFormulasR1C1(Array.apply(null, Array(N)).map(function () { return r1; }));
    var nf = mall.getRange(R0, p[0], 1, p[1]).getNumberFormats()[0];   // 1.10: LISA „+33%“ (vanal vahekaardil oli vorminguta 0,3333)
    sh.getRange(R0, p[0], N, p[1]).setNumberFormats(Array.apply(null, Array(N)).map(function () { return nf; }));
    if (p[0] === 35) sh.getRange(R0, 39, N, 1).setNumberFormat(LISA_VORM);   // 31.10: LISA miinusega
    if (p[0] === 35) sh.getRange(R0, 38, N, 1).setNumberFormat('0');         // 23.11: KOKKU täisarvuna (sekundite kuul minutid)
    var pea = mall.getRange(2, p[0], 2, p[1]), pf = pea.getFormulas(), pv = pea.getValues();
    sh.getRange(2, p[0], 2, p[1]).setValues(pf.map(function (r, i) { return r.map(function (x, j) { return x || txt_(pv[i][j]); }); }));
  });
  var jalus = mall.getRange(R0 + N + 1, FD, 1, 31).getFormulasR1C1();   // „✓ eesmärk täis“ päevade kaupa (30.10: eripäeval loeb iga tulemus)
  if (jalus[0][0]) sh.getRange(R0 + N + 1, FD, 1, 31).setFormulasR1C1(jalus);
  sh.getRange(R0 + N + 2, 38).setNumberFormat('0');         // 23.11 Erik: KOKKU on sekundite kuul minutid, näitame täisminuteid
  var viimane = R0 + N + 2, ala = mall.getRange(1, 1, viimane, KUU_TULPI), siht = sh.getRange(1, 1, viimane, KUU_TULPI);
  siht.setBackgrounds(ala.getBackgrounds());
  siht.setFontColors(ala.getFontColors());
  // Päise päevade rida (2) ja nädalapäevade rida (3) on alati samad; „täna“ kuldseks teeb ainult tingimusvorming.
  // Varasem Seadista võis eilse kulla lahtrisse kinni jätta, siis oli kuldne kaks päeva (Erik 3.10).
  sh.getRange(2, FD, 1, 31).setBackground('#2B241E').setFontColor('#FFFFFF');
  sh.getRange(3, FD, 1, 31).setBackground('#F6F1EA').setFontColor('#6E655B');
  var uusAla = sh.getRange(1, SEERIA, viimane, 2), mAla = mall.getRange(1, SEERIA, viimane, 2);
  uusAla.setFontWeights(mAla.getFontWeights()).setFontSizes(mAla.getFontSizes()).setHorizontalAlignments(mAla.getHorizontalAlignments())
    .setVerticalAlignments(mAla.getVerticalAlignments()).setNumberFormats(mAla.getNumberFormats());
  sh.getRange(R0, SEERIA, N, 2).setBorder(null, null, true, null, null, true, '#E6DED3', SpreadsheetApp.BorderStyle.SOLID);
  [1, SEERIA, KOHT, 35, 36, 37, 38, 39, 40, 41].forEach(function (c) { sh.setColumnWidth(c, mall.getColumnWidth(c)); });
  sh.setRowHeight(3, mall.getRowHeight(3));                  // 1.10: rea 3 vihjed (ühik, „üle eesmärgi“) mahuvad ära
  var r3 = mall.getRange(3, 1, 1, KUU_TULPI);
  sh.getRange(3, 1, 1, KUU_TULPI).setWraps(r3.getWraps()).setVerticalAlignments(r3.getVerticalAlignments());
  var gf = mall.getRange(16, AW).getFormula(), gc = sh.getRange(16, AW);   // ühine eesmärk: 1.10 iga inimese oma taseme eesmärk
  if (gf && gc.getFormula() && gc.getFormula() !== gf) gc.setFormula(gf);
  sh.setRowHeights(R0, N, mall.getRowHeight(R0));
  sh.setConditionalFormatRules(mall.getConditionalFormatRules().map(function (rule) {
    return rule.copy().setRanges(rule.getRanges().map(function (g) { return sh.getRange(g.getA1Notation()); })).build();
  }));
  paevaReeglid_(sh);
  sh.getRange(4, FD, 1, 31).clearDataValidations();          // 2x tuleb ainult plaanist
  sh.getRange(R0, 1, N, 1).setNumberFormats(Array.apply(null, Array(N)).map(function (x, k) { return ['"' + (k + 1) + '. "@']; }));   // järjekorranumber nime ees, nimi ise jääb samaks
  nimed_(sh);
}

// Nimede valemid (ka vanad, ilma lingita) uueks: nimi viib sama rea tänasele päevale.
function nimed_(sh) {
  var a = sh.getRange(R0, 1, N, 1), af = a.getFormulas(), av = a.getValues();
  if (af.every(function (r, k) { return !r[0] || r[0] === nimeValem_(sh, R0 + k); })) return;
  a.setValues(af.map(function (r, k) { return [r[0] ? nimeValem_(sh, R0 + k) : txt_(av[k][0])]; }));
}

// Mallis muutunud valemid (ainult lahtritesse, kus on praegu ka valem).
function valemid_(mall, sh) {
  if (!mall || !sh) return;
  var nr = Math.min(mall.getMaxRows(), sh.getMaxRows(), 80), nc = Math.min(mall.getMaxColumns(), sh.getMaxColumns(), 30);
  var mf = mall.getRange(1, 1, nr, nc).getFormulas(), ala = sh.getRange(1, 1, nr, nc), f = ala.getFormulas();
  for (var i = 0; i < nr; i++) for (var j = 0; j < nc; j++) {
    if (mf[i][j] && f[i][j] && mf[i][j] !== f[i][j]) ala.getCell(i + 1, j + 1).setFormula(mf[i][j].split("'" + mall.getName() + "'!").join("'" + sh.getName() + "'!"));
  }
}

// Edetabel (Erik 1.10): kõik osalejad (varem 20 esimest), võrdsed jagavad kohta, nimed ilma kuulehe järjekorranumbrita.
// Tõstab malli ülevaatest edetabeli ploki (pealkirjast alates) koos vormingu ja triibureeglitega üle.
function edetabel_(pub, mall) {
  var b = pub.getSheetByName(T_BOARD), r = KH_PATCH.board_rows;
  if (!b || !mall || !r) return;
  var n = r[1] - r[0] + 1, nc = 11;
  if (b.getMaxRows() < r[1]) b.insertRowsAfter(b.getMaxRows(), r[1] - b.getMaxRows());
  var uus = mall.copyTo(pub);
  try {
    var koht = b.getRange(r[0], 1, n, nc);
    b.getRange(r[0], 1, n, 12).breakApart();                 // fortuuna pealkiri on ühendatud G:L (30.10)
    koht.breakApart(); koht.clear();
    uus.getRange(r[0], 1, n, nc).copyTo(koht);
    viited_(koht, uus.getName(), b.getName());
    for (var i = r[0]; i <= r[1]; i++) b.setRowHeight(i, uus.getRowHeight(i));
  } finally { pub.deleteSheet(uus); }
  var reeglid = b.getConditionalFormatRules();                  // edetabeli vanad reeglid välja, malli omad asemele (mitte iga Seadistaga juurde)
  var mallR = mall.getConditionalFormatRules().filter(function (x) { return x.getRanges().some(function (g) { return g.getRow() >= r[0]; }); });
  if (mallR.length) b.setConditionalFormatRules(reeglid.filter(function (x) { return !x.getRanges().some(function (g) { return g.getRow() >= r[0] && g.getRow() <= r[1] && g.getColumn() <= 5; }); })
    .concat(mallR.map(function (x) { return x.copy().setRanges(x.getRanges().map(function (g) { return b.getRange(g.getA1Notation()); })).build(); })));
}

// Autahvel: iga nimi omal real (varem komadega ühes reas, paljud nimed ei mahtunud).
function autahvel_(pub) {
  var f = pub.getSheetByName(T_FAME);
  if (!f) return;
  var ala = f.getRange(FAME0, 1, FAMEN, FAME_WIN), fm = ala.getFormulas(), v = ala.getValues();
  for (var i = 0; i < FAMEN; i++) for (var j = 0; j < FAME_WIN; j++) {
    var x = fm[i][j];
    if (x && x.indexOf('TEXTJOIN(", ",') >= 0) ala.getCell(i + 1, j + 1).setFormula(x.split('TEXTJOIN(", ",').join('TEXTJOIN(CHAR(10),'));
    else if (!x && j === FAME_WIN - 1 && String(v[i][j]).indexOf(',') >= 0) ala.getCell(i + 1, j + 1).setValue(String(v[i][j]).split(/\s*,\s*/).join('\n'));
  }
  ala.setWrap(true);
  autahvliKorgus_(f);
}

// Autahvli all kõigi aegade tabel lõppenud kuudest: läbitud kuud (embleem), tehtud päevad, osaletud kuud.
var KA0 = 43;
function koigiAegade_(pub) {
  var f = pub.getSheetByName(T_FAME);
  if (!f) return;
  var koos = {};
  kuulehed_(pub).forEach(function (m) {
    if (!m.frozen) return;
    m.sh.getRange(R0, 1, N, 41).getValues().forEach(function (r) {
      var nimi = str_(r[0]);
      if (!nimi || nimi === EKS) return;
      var x = koos[nimi] = koos[nimi] || [nimi, 0, 0, 0];
      if (str_(r[40]) !== '') x[1]++;
      x[2] += Number(r[35]) || 0;
      x[3]++;
    });
  });
  var read = Object.keys(koos).map(function (k) { return koos[k]; });
  read.sort(function (a, b) { return b[1] - a[1] || b[2] - a[2] || b[3] - a[3] || (a[0] < b[0] ? -1 : 1); });
  var vaja = KA0 + 2 + Math.max(read.length, 1) + 1;
  if (f.getMaxRows() < vaja) f.insertRowsAfter(f.getMaxRows(), vaja - f.getMaxRows());
  var vanad = f.getMaxRows() - KA0 + 1;
  f.getRange(KA0, 1, vanad, 5).breakApart().clearContent().setBackground(null);
  var L = "'" + T_GUIDE + "'!$C$3=\"English\"";
  var tx = function (et, en) { return '=IF(' + L + ',"' + en + '","' + et + '")'; };
  f.getRange(KA0, 1, 1, 5).merge();
  f.getRange(KA0, 1).setFormula(tx('KÕIGI AEGADE TABEL · lõppenud kuud', 'ALL-TIME TABLE · finished months'))
    .setFontFamily('Oswald').setFontSize(13).setFontWeight('bold').setFontColor('#8B6B47').setVerticalAlignment('bottom').setHorizontalAlignment('left');
  f.setRowHeight(KA0, 34);
  f.getRange(KA0 + 1, 1, 1, 5).setFormulas([[tx('#', '#'), tx('NIMI', 'NAME'), tx('KUID LÄBITUD', 'MONTHS FINISHED'),
    tx('TEHTUD PÄEVI', 'DAYS DONE'), tx('KUID OSALENUD', 'MONTHS IN')]])
    .setBackground('#2B241E').setFontColor('#FFFFFF').setFontSize(8).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  f.setRowHeight(KA0 + 1, 30);
  if (!read.length) {
    f.getRange(KA0 + 2, 1, 1, 5).merge();
    f.getRange(KA0 + 2, 1).setFormula(tx('Täitub, kui esimene kuu on läbi.', 'Fills in when the first month ends.')).setFontColor('#6E655B').setFontWeight('normal');
    return;
  }
  var ala = f.getRange(KA0 + 2, 1, read.length, 5);
  ala.setValues(read.map(function (r, i) { return [i + 1, txt_(r[0]), r[1], r[2], r[3]]; }))
    .setFontSize(10).setFontColor('#2B241E').setFontWeight('normal').setVerticalAlignment('middle').setHorizontalAlignment('center').setNumberFormat('0');
  f.getRange(KA0 + 2, 2, read.length, 1).setHorizontalAlignment('left').setFontWeight('bold');
  f.getRange(KA0 + 2, 1, read.length, 5).setBackgrounds(read.map(function (r, i) { var c = i % 2 ? '#F6F1EA' : '#FFFFFF'; return [c, c, c, c, c]; }));
  f.setRowHeights(KA0 + 2, read.length, 22);
}

// Rea kõrgus nimede arvu järgi (autoResizeRows andis Google'is „tundmatu vea“).
function autahvliKorgus_(f) {
  var v = f.getRange(FAME0, 1, FAMEN, FAME_WIN).getDisplayValues();
  for (var i = 0; i < FAMEN; i++) {
    var read = 1;
    v[i].forEach(function (x) { read = Math.max(read, String(x).split('\n').length); });
    var h = Math.max(30, read * 16 + 10);
    if (f.getRowHeight(FAME0 + i) !== h) f.setRowHeight(FAME0 + i, h);
  }
}

// Nimekirja värvid ja nimelahtri reegel alati puhtaks: igaüks üks kord, kogu nimede alal, ilma käsitsi jäänud taustadeta.
function nimekirjaVormid_(ro) {
  var ala = ro.getRange(RR0, 1, N, 4), liik = {}, muud = [];
  ro.getConditionalFormatRules().forEach(function (rule) {
    var b = rule.getBooleanCondition(), f = b ? String((b.getCriteriaValues() || [''])[0]) : '';
    var k = f === '=' + KH_PATCH.roster_a2_rule ? '' :
      f.indexOf(REMOVE) >= 0 ? 'eemalda' : /\$C\d+="Paus/.test(f) ? 'paus' : /\$B\d+=""/.test(f) ? 'esimene' : '';
    if (!k) { muud.push(rule); return; }
    if (liik[k]) return;                                       // topelt või tükeldatud koopia: jääb ära
    var valem = k === 'eemalda' ? KH_PATCH.remove_rule : k === 'esimene' ? KH_PATCH.first_rule : '$C' + RR0 + '="' + PAUSE + '"';
    liik[k] = rule.copy().whenFormulaSatisfied('=' + valem).setRanges([ala]).build();
  });
  ro.setConditionalFormatRules(['eemalda', 'esimene', 'paus'].filter(function (k) { return liik[k]; })
    .map(function (k) { return liik[k]; }).concat(muud));
  ala.setBackground(null);
  ro.setColumnWidth(3, 190);                                 // olek mahub ära ka „Kinnitan eemaldamise · Confirm removal“
  ro.getRange(RR0, 3, N, 1).setHorizontalAlignment('left');
  nimeReegel_(ro);
}

function nimeReegel_(ro) {
  ro.getRange(RR0, 2, N, 1).setDataValidation(SpreadsheetApp.newDataValidation()
    .requireFormulaSatisfied('=AND(COUNTIF($B$' + RR0 + ':$B$' + (RR0 + N - 1) + ',B' + RR0 + ')<=1,B' + (RR0 - 1) + '<>"")')   // ülemine rida peab olema täidetud
    .setAllowInvalid(false).setHelpText(KH_PATCH.name_help).build());
}

// v6: keelevalik igal vahekaardil, Eemalda nimekirjas.
function uuenda6_(pub, g, lang) {
  if (g) { g.getRange('B3').setFontSize(8).setWrap(true); }

  var ro = pub.getSheetByName(T_ROSTER);
  if (ro) {
    ro.getRange('A1:D1').breakApart(); ro.getRange('A2:D2').breakApart();
    ro.getRange('A1:C1').merge(); ro.getRange('A2:C2').merge();
    keeleSilt_(ro.getRange('D1'), true);
    keeleValik_(ro.getRange('D2'), lang, 12);
    ro.getRange(RR0, 3, N, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(KH_PATCH.status, true)
      .setAllowInvalid(false).setHelpText(KH_PATCH.status_help).build());
    var cf = ro.getConditionalFormatRules();
    cf.unshift(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=' + KH_PATCH.remove_rule)
      .setBackground('#FDE2E1').setFontColor('#B42318').setBold(true).setRanges([ro.getRange(RR0, 1, N, 4)]).build());
    cf.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=' + KH_PATCH.roster_a2_rule)
      .setBackground('#FDE2E1').setFontColor('#8A1C12').setBold(true).setRanges([ro.getRange('A2')]).build());
    ro.setConditionalFormatRules(cf);
  }

  kuulehed_(pub).forEach(function (m) {                     // rida 1: B silt, C keel, D:AO pealkiri
    var sh = m.sh, f = sh.getRange('B1').getFormula();
    sh.getRange(1, 2, 1, 40).breakApart();
    sh.getRange(1, 4, 1, 38).merge();
    if (f) sh.getRange('D1').setFormula(f);
    sh.getRange('D1').setFontFamily('Roboto').setFontSize(10).setFontWeight('bold').setFontColor('#FFFFFF')
      .setHorizontalAlignment('left').setVerticalAlignment('middle');
    keeleSilt_(sh.getRange('B1'), true);
    keeleValik_(sh.getRange('C1'), lang, 11);
  });

  var b = pub.getSheetByName(T_BOARD);
  if (b) {
    b.getRange('A3:B3').merge(); b.getRange('C3:E3').merge();
    keeleSilt_(b.getRange('A3'), false, 'right');
    keeleValik_(b.getRange('C3'), lang, 12);
    b.setRowHeight(3, 30);
  }
  var f = pub.getSheetByName(T_FAME);
  if (f) {
    keeleSilt_(f.getRange('A3'), false, 'right');
    keeleValik_(f.getRange('B3'), lang, 12);
    f.setRowHeight(3, 28);
  }
}

// v7: sinised ja hallid toonid Üksuse beežide vastu (taust, tekst, tingimusvormingud, vahekaardi sakid).
// Juhend tuleb iga kord uus: tekstid, ridade kõrgused, värvid ja jooned. Vahekaart ise jääb alles,
// sest teised vahekaardid võtavad keele selle lahtrist C3.
function juhend_(pub, mall, lang) {
  var g = pub.getSheetByName(T_GUIDE);
  if (!g || !mall) return;
  var uus = mall.copyTo(pub);
  try {
    var nr = Math.min(uus.getMaxRows(), uus.getLastRow() + 3), nc = Math.min(uus.getMaxColumns(), Math.max(uus.getLastColumn(), 3) + 1);
    if (g.getMaxRows() < nr) g.insertRowsAfter(g.getMaxRows(), nr - g.getMaxRows());
    if (g.getMaxColumns() < nc) g.insertColumnsAfter(g.getMaxColumns(), nc - g.getMaxColumns());
    var koht = g.getRange(1, 1, Math.max(nr, g.getLastRow()), Math.max(nc, g.getLastColumn()));
    koht.breakApart(); koht.clearDataValidations(); koht.clear();
    uus.getRange(1, 1, nr, nc).copyTo(g.getRange(1, 1, nr, nc));
    viited_(g.getRange(1, 1, nr, nc), uus.getName(), g.getName());
    for (var r = 1; r <= nr; r++) g.setRowHeight(r, uus.getRowHeight(r));
    for (var c = 1; c <= nc; c++) g.setColumnWidth(c, uus.getColumnWidth(c));
    g.getRange('C3').setValue(lang);
    if (uus.getTabColor()) g.setTabColor(uus.getTabColor());
  } finally { pub.deleteSheet(uus); }
}

// Ajutise koopia valemid viitavad koopia nimele; suuna need päris vahekaardile.
function viited_(ala, vana, uus) {
  var q = function (n) { return "'" + n.replace(/'/g, "''") + "'!"; };
  var f = ala.getFormulas();
  for (var i = 0; i < f.length; i++) for (var j = 0; j < f[i].length; j++) {
    var x = f[i][j];
    if (!x) continue;
    var y = x.split(q(vana)).join(q(uus));
    if (/^[A-Za-z0-9_]+$/.test(vana)) y = y.split(vana + '!').join(q(uus));
    if (y !== x) ala.getCell(i + 1, j + 1).setFormula(y);
  }
}

// Erik 29.–30.11: telefonis laadis põhigrupi tabel väga kaua (Swed kiiresti). Põhjus: varvid_ (v7 värviuuendus, käis ainult
// vanemal tabelil) kirjutas igale tühjale lahtrile kuni reani 1000/1050 valge tausta ja musta kirja, kokku ~140 000
// vormindatud tühja lahtrit (Swedis 0). Telefon laeb kõik need. Siin võetakse vorming maha ridadelt, kus pole sisu ega
// skripti ala (piir = viimane sisuga rida, aga mitte vähem kui skripti ala). Üks kord tabeli kohta (VORMID_PUHAS:<id>).
var VORMID_VER = '1';
function tyhjadVormid_(pub) {
  var pr = PropertiesService.getScriptProperties(), k = 'VORMID_PUHAS:' + pub.getId();
  if (pr.getProperty(k) === VORMID_VER) return 0;
  var piir = {}, n = 0;
  piir[T_GUIDE] = 101; piir[T_ROSTER] = RR0 + N - 1; piir[T_BOARD] = VV0 + 2 + VV_MAX; piir[T_FAME] = KA0 + 2;
  piir[T_RULES] = 70; piir[T_LOOS] = LS0 + LSN - 1;
  pub.getSheets().forEach(function (sh) {
    var p = piir[sh.getName()];
    if (p === undefined && kuuInfo_(sh)) p = R0 + N + 2;       // kuu vahekaart: read 5–104 ja jalus 106–107
    if (p === undefined) return;                             // võõras vahekaart: ei puutu
    var algus = Math.max(sh.getLastRow(), p) + 1, nr = sh.getMaxRows();
    if (algus > nr) return;
    sh.getRange(algus, 1, nr - algus + 1, sh.getMaxColumns()).clearFormat();
    n += nr - algus + 1;
  });
  pr.setProperty(k, VORMID_VER);
  return n;
}

function varvid_(pub) {
  var P = {};
  Object.keys(KH_PATCH.palette || {}).forEach(function (k) { P['#' + k.toLowerCase()] = '#' + KH_PATCH.palette[k]; });
  var uus = function (c) { var x = c ? P[String(c).toLowerCase()] : null; return x || null; };
  pub.getSheets().forEach(function (sh) {
    var nr = sh.getMaxRows(), nc = sh.getMaxColumns();
    if (!nr || !nc) return;
    var rng = sh.getRange(1, 1, nr, nc), muut = false;
    var bg = rng.getBackgrounds().map(function (r) { return r.map(function (c) { var x = uus(c); if (x) { muut = true; return x; } return c; }); });
    if (muut) rng.setBackgrounds(bg);
    muut = false;
    var fc = rng.getFontColors().map(function (r) { return r.map(function (c) { var x = uus(c); if (x) { muut = true; return x; } return c; }); });
    if (muut) rng.setFontColors(fc);
    var cf = sh.getConditionalFormatRules(), cfm = false;
    cf = cf.map(function (rule) {
      var b = rule.getBooleanCondition();
      if (!b) return rule;
      var nb = uus(b.getBackground()), nf = uus(b.getFontColor());
      if (!nb && !nf) return rule;
      cfm = true;
      var bld = rule.copy();
      if (nb) bld.setBackground(nb);
      if (nf) bld.setFontColor(nf);
      return bld.build();
    });
    if (cfm) sh.setConditionalFormatRules(cf);
    var tab = uus(sh.getTabColor());
    if (tab) sh.setTabColor(tab);
  });
}


// ================================================================ loos

// Plaanilehe linnukesed (töötavad ka telefonis): D32 loos, D33 uus kuu vahekaart, D34 proov e-postiga.
// Tulp O (2x päevad) jõuab kohe kuu vahekaardile.
function plaaniMuudatus(e) {
  if (!e || !e.range) return;
  var sh = e.range.getSheet();
  if (!onPlaan_(sh)) return;
  var o = e.range.getColumn() <= PL_2X && e.range.getLastColumn() >= PL_2X && e.range.getRow() < PL0 + PLN && e.range.getLastRow() >= PL0;
  grupiga_(sh, function () { plaaniMuudatus1_(e, sh); });
  if (o && !grupiNimi_(sh)) grupid_(sh.getParent()).forEach(function (g) {   // teiste gruppide plaan võtab 2x päevad siit
    if (g && grupiNimi_(g)) grupiga_(g, function () { topeltElus_(g); });
  });
}

// Grupi elavate kuude 2x-rida plaani järgi. Tagastab kuud kujul {'2026-10': m}.
function topeltElus_(plan) {
  var pub = avalik_(), t = tana_(), elus = {};
  if (pub) kuulehed_(pub, true).forEach(function (m) {
    if (m.frozen || t > m.end) return;
    var d = ymd_(m.start);
    topeltKuusse_(m, topelt_(plan, d[0], d[1]));
    elus[d[0] + '-' + d[1]] = m;
  });
  return elus;
}

function plaaniMuudatus1_(e, sh) {
  var a1 = e.range.getA1Notation(), row = e.range.getRow();
  if (e.range.getColumn() <= PL_2X && e.range.getLastColumn() >= PL_2X && row < PL0 + PLN && e.range.getLastRow() >= PL0) {
    var elus = topeltElus_(sh);
    var r0 = Math.max(PL0, row), r1 = Math.min(PL0 + PLN - 1, e.range.getLastRow());
    for (var r = r0; r <= r1; r++) {
      var lahter = sh.getRange(r, PL_2X), s0 = toSerial_(sh.getRange(r, 2).getValue());
      if (s0 === null) continue;
      var d0 = ymd_(s0), p = topelt_(sh, d0[0], d0[1]), m0 = elus[d0[0] + '-' + d0[1]], kuu = ET_M[d0[1] - 1].toLowerCase();
      var mark = str_(lahter.getDisplayValue()) && !p.length ? 'Ei leidnud päevi. Kirjuta päevade numbrid komaga, näiteks 7, 21.'
        : (p.length ? 'Topeltpäevad on ' + p.map(function (x) { return x + '.'; }).join(', ').replace(/, (\d+\.)$/, ' ja $1') + ' ' + kuu + '. ' : 'Sel kuul topeltpäevi pole. ') +
          (m0 ? 'Kuu vahekaardil on see nüüd nii.' : 'Kuu vahekaardile lähevad need, kui see tehakse.');
      lahter.setNote(mark + ' (' + Utilities.formatDate(new Date(), TZ, 'd.MM HH:mm') + ')');
    }
    return;
  }
  var nupp = { }; nupp[C_LOOS] = C_LOOS_TULEMUS; nupp[C_KUU] = C_KUU_TULEMUS; nupp[C_PROOV] = C_PROOV_TULEMUS;
  if (!nupp[a1] || e.range.getValue() !== true) return;
  var tekst, p = props_();
  p.setProperty('NUPP_KAIB:' + a1, String(Date.now()));
  try {
    tekst = a1 === C_LOOS ? loosiLukuga_(sh) : a1 === C_KUU ? looKuuKohe_().tekst : saadaProov_(sh).tekst;
  } catch (err) { tekst = 'Ei õnnestunud: ' + (err && err.message ? err.message : err); }
  sh.getRange(nupp[a1]).setValue(txt_(tekst));
  e.range.setValue(false);
  p.deleteProperty('NUPP_KAIB:' + a1);
}

// Erik 2.11: „et ta ei lülituks välja no matter what“. Varem kustutas Seadista kõik Kuu harjutuse päästikud ja tegi need uuesti;
// kui see vahepeal katkes (mitu uuendust järjest), jäid menüü, linnukesed, öö ja hommik tööta. Nüüd lisatakse ainult puuduvad
// (kõigepealt lisamine, siis topelt- ja vanade kustutamine) ja vajalikke ei kustutata kunagi. Käib Seadistas, iga minut
// (minutipäästikust), öösel ja „Arhiiv & tähtajad“ öises käivituses (kui Kuu harjutuse enda päästikud peaksid ikkagi kaduma).
var PUSIVAD = ['kuuHarjutusMenuu', 'kuuHarjutusOine', 'kuuHarjutusHommik', 'kuuHarjutusMuudatus', 'kuuHarjutusPlaan', 'kuuHarjutusVersioon', 'oine', 'hommik', 'muudatus'];
function allikas_(t) { try { return String(t.getTriggerSourceId() || ''); } catch (err) { return ''; } }
function paastikud_(priv, pubIds) {
  var on = ScriptApp.getProjectTriggers(), hoia = [], vead = [], pid = priv.getId();
  var vaja = [
    { f: 'kuuHarjutusVersioon', loo: function () { ScriptApp.newTrigger('kuuHarjutusVersioon').timeBased().everyMinutes(1).create(); } },   // uuendaja toodud kood seadistab end ise (27.10)
    { f: 'kuuHarjutusPlaan', id: pid, loo: function () { ScriptApp.newTrigger('kuuHarjutusPlaan').forSpreadsheet(pid).onEdit().create(); } },
    { f: 'kuuHarjutusMenuu', id: pid, loo: function () { ScriptApp.newTrigger('kuuHarjutusMenuu').forSpreadsheet(pid).onOpen().create(); } },
    { f: 'kuuHarjutusOine', loo: function () { ScriptApp.newTrigger('kuuHarjutusOine').timeBased().everyDays(1).atHour(0).inTimezone(TZ).create(); } },
    { f: 'kuuHarjutusHommik', loo: function () { ScriptApp.newTrigger('kuuHarjutusHommik').timeBased().everyDays(1).atHour(10).nearMinute(0).inTimezone(TZ).create(); } }   // kell 10 (Erik 11.10)
  ].concat(pubIds.filter(String).map(function (id) {
    return { f: 'kuuHarjutusMuudatus', id: id, loo: function () { ScriptApp.newTrigger('kuuHarjutusMuudatus').forSpreadsheet(id).onEdit().create(); } };
  }));
  var lisatud = 0, puudu = [], VANAD = ['oine', 'hommik', 'muudatus'];
  // Tabeli päästik, mille tabelit ei saanud lugeda (allikas tühi), loeb samuti olemasolevaks: muidu tehtaks iga kord uus juurde.
  var sobib = function (x, v) { var a = allikas_(x); return x.getHandlerFunction() === v.f && (!v.id || a === v.id || a === ''); };
  vaja.forEach(function (v) {
    var t = on.filter(function (x) { return hoia.indexOf(x) < 0 && sobib(x, v); })[0];
    if (t) hoia.push(t); else puudu.push(v);
  });
  // Erik 4.11: päästikud kadusid. Nüüd kustutatakse ainult vanad nimed ja täpsed topeltid (sama funktsioon ja sama tabel kui
  // allesjäänul), enne uute lisamist, et vabastada kohti projekti 20 päästiku piirist. Kõik muu jääb alles.
  on.forEach(function (x) {
    var f = x.getHandlerFunction();
    if (PUSIVAD.indexOf(f) < 0 || hoia.indexOf(x) >= 0) return;
    var topelt = hoia.some(function (h) { return h.getHandlerFunction() === f && allikas_(h) === allikas_(x); });
    if (VANAD.indexOf(f) < 0 && !topelt) return;
    try { ScriptApp.deleteTrigger(x); } catch (err) {}
  });
  puudu.forEach(function (v) {
    try { v.loo(); lisatud++; } catch (err) { vead.push(v.f + ': ' + (err && err.message ? err.message : err)); }
  });
  var pp = PropertiesService.getScriptProperties();
  if (vead.length) { Logger.log('Päästikud: ' + vead.join(' | ')); pp.setProperty('PAASTIKU_VIGA', Utilities.formatDate(new Date(), TZ, 'd.MM HH:mm') + ' ' + vead.join(' | ')); }
  else pp.deleteProperty('PAASTIKU_VIGA');
  return lisatud;
}

// Erik 4.11: päästikud olid olemas ja õiged, aga Google ei käivitanud neid (minutipäästik ja muutmise päästikud), käsitsi
// kustutamine ja uuesti tegemine aitas. Nüüd teeb skript seda ise. Ainult skripti mälu lugemine, tabeleid ei avata.
// Minutipäästik vait > 15 min (märkab iga teine käivitus: muutmine, öö, hommik, avamine) → uus minutipäästik.
// Ühise tabeli muutmise päästik vait > 8 h (kontroll kell 12–23) → see päästik uuesti. Kumbagi kõige rohkem kord 30 min / 8 h.
function elusta_(minutist, e) {
  var p = PropertiesService.getScriptProperties(), nyyd = Date.now(), MIN = 60 * 1000;
  if (e && e.source) try { p.setProperty('MUUDATUS_AEG:' + e.source.getId(), String(nyyd)); } catch (err) {}
  var k = p.getProperties();
  if (!k.PRIV_ID) return;
  if (minutist) p.setProperty('VERSIOON_AEG', String(nyyd));
  else if (k.VERSIOON_AEG && nyyd - Number(k.VERSIOON_AEG) > 15 * MIN && nyyd - (Number(k.ELUSTA_V) || 0) > 30 * MIN) {
    p.setProperty('ELUSTA_V', String(nyyd));
    uusPaastik_('kuuHarjutusVersioon', null);
    p.setProperty('VERSIOON_AEG', String(nyyd));            // anna uuele aega
  }
  var tund = Number(Utilities.formatDate(new Date(), TZ, 'HH'));
  if (tund < 12) return;
  Object.keys(k).forEach(function (v) {
    if (!/^PUB_ID(@|$)/.test(v) || !k[v]) return;
    var id = k[v], aeg = Number(k['MUUDATUS_AEG:' + id]) || 0;
    if (!aeg) { p.setProperty('MUUDATUS_AEG:' + id, String(nyyd)); return; }
    if (nyyd - aeg <= 8 * 60 * MIN || nyyd - (Number(k['ELUSTA_M:' + id]) || 0) <= 8 * 60 * MIN) return;
    p.setProperty('ELUSTA_M:' + id, String(nyyd));
    uusPaastik_('kuuHarjutusMuudatus', id);
  });
}
function uusPaastik_(f, id) {
  ScriptApp.getProjectTriggers().forEach(function (x) {
    if (x.getHandlerFunction() === f && (!id || allikas_(x) === id)) { try { ScriptApp.deleteTrigger(x); } catch (err) {} }
  });
  if (id) ScriptApp.newTrigger(f).forSpreadsheet(id).onEdit().create();
  else ScriptApp.newTrigger(f).timeBased().everyMinutes(1).create();
  Logger.log('Päästik ' + f + (id ? ' ' + id : '') + ' tehti uuesti (ei käivitunud).');
}

// Kõigi gruppide ühiste tabelite id-d (päästikute jaoks).
function pubIdid_(priv) {
  return grupid_(priv).map(function (g) { return grupiga_(g, function () { return props_().getProperty('PUB_ID') || ''; }); }).filter(String);
}
function paastikudKorda() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('PRIV_ID')) return 0;
  var priv = privaatne_();
  return paastikud_(priv, pubIdid_(priv));
}

// Erik 4.11: päästikud olid olemas, aga ei käivitunud. Editoris käivitatav ülevaade (Execution log): mis päästikud on ja
// mis tabelitele need vaatavad, võrreldes skripti mälus olevate tabelitega.
function paastikudNaita() {
  var p = PropertiesService.getScriptProperties(), rida = [];
  var nimi = function (id) { try { return SpreadsheetApp.openById(id).getName(); } catch (err) { return 'EI AVANE: ' + (err && err.message ? err.message : err); } };
  var priv = p.getProperty('PRIV_ID') || '';
  rida.push('PRIV_ID ' + priv + ' = ' + nimi(priv));
  try { rida.push('See projekt on seotud tabeliga ' + SpreadsheetApp.getActive().getId()); } catch (err) {}
  if (priv) pubIdid_(privaatne_()).forEach(function (id) { rida.push('PUB_ID ' + id + ' = ' + nimi(id)); });
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var tyyp = '', allikas = '';
    try { tyyp = String(t.getEventType()); } catch (err) {}
    try { allikas = String(t.getTriggerSource()); } catch (err) {}
    rida.push(t.getHandlerFunction() + ' | ' + tyyp + ' | ' + allikas + ' | ' + allikas_(t) + ' | ' + t.getUniqueId());
  });
  rida.push('KLOON_OOTEL ' + (p.getProperty('KLOON_OOTEL') || '-') + ', PAASTIKU_VIGA ' + (p.getProperty('PAASTIKU_VIGA') || '-') +
    ', SEADISTATUD ' + (p.getProperty('SEADISTATUD') || '-') + ', EHITUS ' + EHITUS);
  rida.forEach(function (x) { Logger.log(x); });
  return rida.join('\n');
}

// Erik 4.11: telefonis jäi linnuke D32 peale ja loosi ei tulnud (päästikud ei töötanud), inimesed ootasid. Veebileht (Apps Script
// „Deploy → Test deployments → Web app“, ainult sinule) teeb loosi ilma päästikuteta: lingi avamine telefoni brauseris, nupp, tulemus kohe.
// Leht parandab avamisel ka puuduvad päästikud ja näitab koodi versiooni.
function veeb() {
  var priv = privaatne_(), seis = '';
  try { var n = paastikud_(priv, pubIdid_(priv)); seis = n ? 'Lisasin ' + n + ' puuduvat päästikut, nüüd on need korras.' : 'Päästikud on korras.'; }
  catch (err) { seis = 'Päästikuid ei saanud kontrollida: ' + (err && err.message ? err.message : err); }
  var nupud = grupid_(priv).filter(Boolean).map(function (g) {
    var nimi = grupiNimi_(g), silt = nimi ? nimi + ' grupp' : 'Põhigrupp';
    var g1 = html_(nimi).replace(/'/g, '');
    return '<button onclick="loosi(this,\'' + g1 + '\',false)">🎟️ Loosi võitjad: ' + html_(silt) + '</button>' +
      '<button class="proov" onclick="loosi(this,\'' + g1 + '\',true)">Proovi (ei salvesta): ' + html_(silt) + '</button>' + (!omanikVeebis_() ? '' :
      '<button class="tyhista" onclick="if(confirm(\'Kas kustutan ' + html_(silt).replace(/'/g, '') + ' viimase loosi tulemuse? Siis saad uuesti loosida.\'))loosi(this,\'' + g1 + '\',\'tuhista\')">Tühista loos (saad uuesti loosida): ' + html_(silt) + '</button>');
  }).join('');
  var html = '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>' +
    'body{font-family:Arial,sans-serif;background:#FBF8F3;color:#2B241E;margin:0;padding:18px}h1{font-size:22px;margin:0 0 6px}' +
    'p{font-size:14px;line-height:1.45}button{display:block;width:100%;font-size:18px;font-weight:bold;padding:16px;margin:12px 0;border:0;border-radius:10px;background:#8B6B47;color:#fff}' +
    'button.proov{background:#fff;color:#8B6B47;border:2px solid #8B6B47;font-size:15px;padding:10px}button.tyhista{background:transparent;color:#B3261E;font-size:12px;font-weight:normal;padding:6px;margin:0 0 18px}button:disabled{background:#B0A698;color:#fff}#tulemus{font-size:15px;line-height:1.5;background:#fff;border:1px solid #E6DED3;border-radius:10px;padding:12px;white-space:pre-wrap;display:none}' +
    '.vaike{font-size:12px;color:#6E655B}</style></head><body><h1>Kuu harjutus</h1>' +
    '<p>Vajuta nuppu: tabel loosib eelmise kuu piletite järgi kõik auhinnad ja võitjad tulevad kohe vahekaartidele „Ülevaade“ ja „Autahvel“. Teine vajutus uut loosi ei tee. ' +
    '„Proovi“ teeb loosi läbi, aga ei salvesta midagi: sellega saad enne trenni kontrollida, et kõik töötab.</p>' +
    nupud + '<div id="tulemus"></div><p class="vaike">' + html_(seis) + ' Versioon ' + html_(EHITUS) + '.</p>' +
    '<script>function loosi(b,g,p){var t=document.getElementById("tulemus"),s=b.textContent,a=Date.now(),koik=document.querySelectorAll("button");koik.forEach(function(x){x.disabled=true;});' +
    'b.textContent="Loosin…";t.style.display="none";var vaba=function(){koik.forEach(function(x){x.disabled=false;});b.textContent=s;};' +
    'var kell=setTimeout(function(){t.textContent="Vastust pole 10 sekundiga. Kasuta Loosiratast või varuloosi (vahekaart „Loos | Draw“, lahter B3).";t.style.display="block";},10000);' +
    'google.script.run.withSuccessHandler(function(r){clearTimeout(kell);t.textContent=r+" ("+((Date.now()-a)/1000).toFixed(1)+" s)";t.style.display="block";vaba();})' +
    '.withFailureHandler(function(e){clearTimeout(kell);t.textContent="Ei õnnestunud: "+(e&&e.message?e.message:e)+". Kasuta Loosiratast või varuloosi (vahekaart „Loos | Draw“, lahter B3).";t.style.display="block";vaba();})' +
    '.kuuHarjutusVeebiLoos(g,p);}</script></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Kuu harjutus · loos').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Veebilehe nupp: sama mis linnuke D32 selle grupi vahekaardil (tulemus ka E32-sse), aga ilma päästikuta.
// Tühistada saab ainult omanik (testjuurutus /dev või editor). Avalik link (/exec, „Kõik“, Erik 5.11: telefonis mitme kontoga
// /dev ei avane) näitab ainult loosi ja proovi nuppu: võõras ei saa tulemust kustutada.
function omanikVeebis_() {
  var a = '', e = '';
  try { a = String(Session.getActiveUser().getEmail() || ''); e = String(Session.getEffectiveUser().getEmail() || ''); } catch (err) {}
  return !!a && a === e;
}

function veebiLoos(nimi, proov) {
  if (proov === 'tuhista') return omanikVeebis_() ? loosiTuhista_(nimi) : 'Tühistada saab ainult tabeli omanik arvutist (Apps Scripti testjuurutus või editor).';
  var priv = privaatne_(), g = grupid_(priv).filter(function (x) { return x && grupiNimi_(x) === String(nimi || ''); })[0];
  if (!g) return 'Gruppi „' + nimi + '“ ei leitud.';
  return grupiga_(g, function () {
    var p = props_(), t;
    p.setProperty('NUPP_KAIB:' + C_LOOS, String(Date.now()));
    if (proov) return loosi_(g, { proov: true }).tekst;
    p.setProperty('NUPP_KAIB:' + C_LOOS, String(Date.now()));
    try { t = loosiLukuga_(g, 'veebileht'); } catch (err) { t = 'Ei õnnestunud: ' + (err && err.message ? err.message : err); }
    finally { p.deleteProperty('NUPP_KAIB:' + C_LOOS); }
    g.getRange(C_LOOS_TULEMUS).setValue(txt_(t));
    g.getRange(C_LOOS).setValue(false);
    return t;
  });
}

// Erik 2.11 (telefonis): linnuke D32 jäi peale ja loosi ei tulnud, Google ei käivitanud muudatuse päästikut (tõenäoliselt
// käis samal ajal uuenduse Seadista, mis teeb päästikud uuesti). Minutipäästik vaatab linnukesi: kui linnuke on peal ka
// järgmisel minutil ja ükski käivitus seda parajasti ei tee, teeb ta sama, mis linnuke oleks teinud.
function linnukesed_() {
  var p0 = PropertiesService.getScriptProperties();
  if (!p0.getProperty('PRIV_ID')) return;
  // Erik 4.11: Google lubab päästikutele kokku 90 minutit päevas. Iga minut tabelit avada on kallis, seega ainult loosi ajal
  // (kuu 1.–10. päev, kell 7–23). Mujal teeb linnuke oma töö muudatuse päästikuga nagu alati.
  var nyyd = Utilities.formatDate(new Date(), TZ, 'd HH').split(' ').map(Number);
  if (nyyd[0] > 10 || nyyd[1] < 7 || nyyd[1] >= 23) return;
  grupid_(privaatne_()).forEach(function (g) {
    if (!g || !minutAegaOn_()) return;                         // aeg otsas: järgmine minut jätkab (NUPP: võtmed jäävad alles)
    grupiga_(g, function () {
      var p = props_(), v = g.getRange(C_LOOS + ':' + C_PROOV).getValues();
      [C_LOOS, C_KUU, C_PROOV].forEach(function (a1, i) {
        var k = 'NUPP:' + a1, nyyd = Date.now();
        if (v[i][0] !== true) { if (p.getProperty(k)) p.deleteProperty(k); return; }
        var nagi = Number(p.getProperty(k)) || 0, kaib = Number(p.getProperty('NUPP_KAIB:' + a1)) || 0;
        if (!nagi) { p.setProperty(k, String(nyyd)); return; }
        if (nyyd - nagi < 50000 || nyyd - kaib < 300000 || !minutAegaOn_()) return;
        p.deleteProperty(k);
        plaaniMuudatus1_({ range: g.getRange(a1) }, g);
      });
    });
  });
}

// Erik 5.11 01:07: veebilehe nupp tegi põhigrupi oktoobri loosi öösel kogemata (ilma inimesteta). Tühistus kustutab viimase loosi
// tulemuse (vahekaart „Loos | Draw“, skripti mälu, Autahvel, Ülevaade), et saaks trennis uuesti loosida.
function loosiTuhista_(nimi) {
  var priv = privaatne_(), g = grupid_(priv).filter(function (x) { return x && grupiNimi_(x) === String(nimi || ''); })[0];
  if (!g) return 'Gruppi „' + nimi + '“ ei leitud.';
  return grupiga_(g, function () {
    var pub = avalik_();
    if (!pub) return 'Ühist tabelit ei leitud.';
    var o = loosOlek_(pub);
    if (!o) return 'Tühistada pole midagi: loosi tulemust pole.';
    var y = Number(o.kuu.slice(0, 4)), m = Number(o.kuu.slice(5)), sh = pub.getSheetByName(T_LOOS);
    if (sh) sh.getRange(LS0, 8, LSN, 7).clearContent();
    props_().deleteProperty('LOOS'); props_().deleteProperty('LOOS_VAADE');
    var mk = kuuLeht_(pub, y, m), f = pub.getSheetByName(T_FAME);
    if (mk && f) {
      var a = f.getRange(FAME0, 1, FAMEN, 1).getValues();
      for (var i = 0; i < FAMEN; i++) if (String(a[i][0]) === mk.name) { f.getRange(FAME0 + i, FAME_WIN).setValue(''); autahvliKorgus_(f); }
    }
    voitjadVaade_(pub, true);
    var t = ET_G[m - 1].charAt(0).toUpperCase() + ET_G[m - 1].slice(1) + ' loos (' + o.aeg + ', ' + o.voitjad.length + ' võitjat) on tühistatud. Võid uuesti loosida.';
    g.getRange(C_LOOS_TULEMUS).setValue(t);
    return t;
  });
}
function tuhistaLoos(nimi) { return loosiTuhista_(nimi || ''); }

// Editorist: kuuHarjutusLoosiLingid('https://script.google.com/macros/s/…/exec', 'https://script.google.com/macros/s/…/exec')
function loosiLingid(veeb, ratas) {
  var p = PropertiesService.getScriptProperties(), ok = function (u) { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/(exec|dev)$/.test(str_(u)); };
  if (veeb !== undefined && veeb !== null) { if (str_(veeb) && !ok(veeb)) throw new Error('Veebilehe link ei ole õige: ' + veeb); p.setProperty('LOOS_LINK_VEEB', str_(veeb)); }
  if (ratas !== undefined && ratas !== null) { if (str_(ratas) && !ok(ratas)) throw new Error('Loosiratta link ei ole õige: ' + ratas); p.setProperty('LOOS_LINK_RATAS', str_(ratas)); }
  var priv = privaatne_(), n = 0;
  koigile_(priv, function () { var pl = plaan_(priv); if (pl) { loosiViisid_(pl, avalik_()); n++; } });
  return 'Loosi viisid on uuendatud ' + n + ' grupi plaanis.';
}

// Linnuke D32 ja veebileht: sama loos, aga kaks korraga ei loosi (oma märge, mitte skripti lukk: Seadista hoiab lukku minuteid).
function loosiLukuga_(sh, viis) {
  var p = props_(), k = Number(p.getProperty('LOOS_KAIB')) || 0;
  if (Date.now() - k < 45000) {
    Utilities.sleep(6000);                                           // teine loos lõpeb tavaliselt mõne sekundiga
    var o = loosOlek_();
    return o ? 'Teine loos käis samal ajal ja on tehtud (' + o.aeg + '): ' + o.voitjad.map(function (w, i) { return (i + 1) + '. ' + w.nimi + ' – ' + w.et; }).join('; ') + '.'
      : 'Teine loos käib parajasti. Vaata mõne sekundi pärast vahekaarti „Loos | Draw“ ühises tabelis.';
  }
  p.setProperty('LOOS_KAIB', String(Date.now()));
  try { return loosi_(sh, { viis: viis || 'linnuke D32', kontroll: true }).tekst; } finally { p.deleteProperty('LOOS_KAIB'); }
}

// Menüüst: sama loos, tulemus aknas.
function loosiMenuust() {
  var plan = plaan_(), r = loosi_(plan, { viis: 'menüü', kontroll: true });
  if (plan) plan.getRange(C_LOOS_TULEMUS).setValue(txt_(r.tekst));
  SpreadsheetApp.getUi().alert('Loos', r.tekst, SpreadsheetApp.getUi().ButtonSet.OK);
}

// Erik 29.10: auhinnad ja nende arv on iga grupi plaani vahekaardil (tulbad V–X), võitjate arv tuleb sealt (C32 enam pole).
// Põhigrupi vahekaardil on ainult põhigrupi auhinnad, Swedi vahekaardil ainult Swedi omad.
var AUH_VEERG = 22, AUH0 = PL0, AUHN = 20;                    // V3:X22: auhind eesti k, inglise k, mitu
var AUH_PAIS = ['Auhind (eesti k)', 'Prize (inglise k)', 'Mitu loosime'];
var AUH_VAIKIMISI = {
  '': [['Üksuse kinkekaart 15€', 'Üksus gift card €15', 1], ['Üksuse kinkekaart 10€', 'Üksus gift card €10', 1],
       ['Üksuse kinkekaart 5€', 'Üksus gift card €5', 5], ['Kohviku kinkekaart „kuum jook“', 'Café gift card “hot drink”', 3]],
  'swed': [['Üksuse kinkekaart 15€', 'Üksus gift card €15', 1], ['Üksuse kinkekaart 10€', 'Üksus gift card €10', 1],
           ['Üksuse kinkekaart 5€', 'Üksus gift card €5', 1], ['Kohviku kinkekaart „kuum jook“', 'Café gift card “hot drink”', 2]]
};
var AUH_JUHIS = 'Kirjuta siia selle grupi auhinnad ja mitu tükki igat loosime. Linnuke D32 loosib nii mitu võitjat, kui palju auhindu siin kokku on. ' +
  'Iga võitja saab ühe auhinna ja selle, kumma, otsustab loos: piletite arv mõjutab ainult võiduvõimalust, mitte auhinda. Tühi rida või 0 tähendab, et seda auhinda ei loosita. ' +
  'Inglise keeles nimi pole kohustuslik, tühja lahtri asemel näidatakse eestikeelset.';
var LOOS_JUHIS = 'Uue kuu esimeses trennis tee lahtrisse D32 linnuke (käib ka telefonis). Tabel loosib lõppenud kuu piletite järgi välja kõik auhinnad paremal asuvast tabelist ' +
  '„Auhinnad“ (tulbad V–X) ja kirjutab võitjad ühise tabeli vahekaartidele „Ülevaade“ ja „Autahvel“. Üks inimene võidab kuus ühe auhinna, sina loosis ei osale.';
var LOOS_KASITSI = '7. Sinu käsitsi töö: kuu esimeses trennis õpeta tehnikat ja tee lahtrisse D32 linnuke: tabel loosib lõppenud kuu piletite järgi välja auhinnad tabelist „Auhinnad“ (tulbad V–X) ' +
  'ja kirjutab võitjad vahekaartidele „Ülevaade“ ja „Autahvel“. Piletid on kuu vahekaardi tulbas PILETID. Topeltpäevad kirjuta plaani tulpa O. Kui keegi lõpetab, vali tema real Nimekirjas „Paus“: ' +
  'uuel kuul teda enam pole. Kui ta tahab oma nime ja tulemused päriselt ära, vali „Eemalda“ ja siis „Kinnitan eemaldamise“. Ühise tabeli omanik oled sina, nii et kõiki lukustatud lahtreid saad vajadusel ise parandada.';

// Plaani vahekaardile auhindade tabel (kui seda veel pole) ja loosi juhised ilma võitjate arvuta. Käib Seadistas ja öösel.
function auhinnad_(plan) {
  if (!plan) return false;
  var c32 = plan.getRange(C_LOOS_ARV);
  if (c32.getDataValidation() || str_(c32.getValue())) { c32.setDataValidation(null); c32.setValue(''); }
  var juhis = plan.getRange(32, 9);
  if (str_(juhis.getValue()) !== LOOS_JUHIS) juhis.setValue(LOOS_JUHIS);
  var desc = plan.getMaxRows() > 42 ? plan.getRange(42, 1, Math.min(15, plan.getMaxRows() - 41), 1).getValues() : [];
  for (var i = 0; i < desc.length; i++) {
    var s = str_(desc[i][0]);
    if (/^7\. Sinu käsitsi töö/.test(s) && s !== LOOS_KASITSI) plan.getRange(42 + i, 1).setValue(LOOS_KASITSI);
  }
  if (plan.getMaxColumns() < AUH_VEERG + 3) plan.insertColumnsAfter(plan.getMaxColumns(), AUH_VEERG + 3 - plan.getMaxColumns());
  if (str_(plan.getRange(PL0 - 1, AUH_VEERG).getValue()) === AUH_PAIS[0]) return false;
  var kavand = plan.getRange('P2');                                   // Eriku enda visand (29.10) tulpades P–R
  if (/auhinn/i.test(str_(kavand.getValue()))) {
    var v = plan.getRange('P2:S30'); v.breakApart(); v.clear();
    plan.setColumnWidth(16, 12); plan.setColumnWidth(17, 12);
  }
  var vaik = AUH_VAIKIMISI[grupiNimi_(plan).toLowerCase()] || AUH_VAIKIMISI[''];
  var V = AUH_VEERG, ala = plan.getRange(AUH0, V, AUHN, 3);
  ala.breakApart(); ala.clear();
  plan.getRange(1, V, 1, 3).merge();
  plan.getRange(1, V).setValue('AUHINNAD').setFontFamily('Oswald').setFontSize(12).setFontWeight('bold').setFontColor('#8B6B47').setVerticalAlignment('middle');
  plan.getRange(PL0 - 1, V, 1, 3).setValues([AUH_PAIS]).setBackground('#2B241E').setFontColor('#FFFFFF').setFontSize(9).setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  var read = [];
  for (var k = 0; k < AUHN; k++) read.push(vaik[k] ? vaik[k].map(txt_) : ['', '', '']);
  ala.setValues(read).setFontSize(10).setFontColor('#2B241E').setFontWeight('normal').setVerticalAlignment('middle').setWrap(true)
    .setBackgrounds(read.map(function (r, k) { var c = k % 2 ? '#FBF8F3' : '#FFFFFF'; return [c, c, c]; }));
  plan.getRange(AUH0, V, AUHN, 1).setFontWeight('bold');
  plan.getRange(AUH0, V + 2, AUHN, 1).setHorizontalAlignment('center').setFontColor('#8B6B47').setFontWeight('bold').setNumberFormat('0')
    .setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(0, 50).setAllowInvalid(false).setHelpText('Mitu tükki seda auhinda loosime (0–50).').build());
  plan.getRange(AUH0, V, AUHN, 3).setBorder(null, null, true, null, null, true, '#E6DED3', SpreadsheetApp.BorderStyle.SOLID);
  plan.getRange(PL0 - 1, V).setNote(AUH_JUHIS);
  plan.getRange(AUH0 + AUHN, V, 4, 3).merge();
  plan.getRange(AUH0 + AUHN, V).setValue(AUH_JUHIS).setFontSize(9).setFontColor('#6E655B').setFontStyle('italic').setWrap(true).setVerticalAlignment('top');
  plan.setColumnWidth(V, 200); plan.setColumnWidth(V + 1, 170); plan.setColumnWidth(V + 2, 80);
  return true;
}

// Erik 5.11: „pane kõik need 4 linki minu kuuharjutuse seadete alla … selge ja kindel ülevaade ja nupud“.
// Plaani vahekaardil V28:X33 plokk „Loosi viisid“: neli linki järjekorras. Veebilehe ja Loosiratta lingi annab
// kuuHarjutusLoosiLingid(veeb, ratas) (skripti seaded LOOS_LINK_VEEB/RATAS, kõigil gruppidel sama), linnuke ja varuloos arvutatakse.
var LV0 = 28, LV_PAIS = 'LOOSI VIISID';
function loosiLingid_() {
  var p = PropertiesService.getScriptProperties();
  return { veeb: str_(p.getProperty('LOOS_LINK_VEEB')), ratas: str_(p.getProperty('LOOS_LINK_RATAS')) };
}
function loosiViisid_(plan, pub) {
  if (!plan) return;
  if (plan.getMaxColumns() < AUH_VEERG + 3) plan.insertColumnsAfter(plan.getMaxColumns(), AUH_VEERG + 3 - plan.getMaxColumns());
  if (plan.getMaxRows() < LV0 + 6) plan.insertRowsAfter(plan.getMaxRows(), LV0 + 6 - plan.getMaxRows());
  var V = AUH_VEERG, L = loosiLingid_(), priv = plan.getParent(), loos = pub ? pub.getSheetByName(T_LOOS) : null;
  var privUrl = priv.getUrl().replace(/\/edit.*$/, '/edit'), pubUrl = pub ? pub.getUrl().replace(/\/edit.*$/, '/edit') : '';
  var viisid = [
    ['1. Veebileht', L.veeb, 'Vajuta lehel „Loosi võitjad“. Kõige kiirem, töötab ilma päästikuta.', 'Link tuleb siia, kui veebileht on avalikuks tehtud.'],
    ['2. Loosiratas', L.ratas, 'Eraldi kood ja eraldi projekt. Vajuta „Loosi võitjad“.', 'Link tuleb siia, kui Loosiratas on avalikuks tehtud.'],
    ['3. Linnuke D32', privUrl + '#gid=' + plan.getSheetId() + '&range=D32', 'Pane siin vahekaardil lahtrisse D32 linnuke. Vastus tuleb lahtrisse E32.', ''],
    ['4. Varuloos B3', loos ? pubUrl + '#gid=' + loos.getSheetId() + '&range=B3' : '', 'Ühise tabeli vahekaart „Loos | Draw“: kirjuta lahtrisse B3 number, näiteks 7. Töötab ilma skriptita.', 'Vahekaart „Loos | Draw“ tehakse ühisesse tabelisse öösel.']
  ];
  var ala = plan.getRange(LV0, V, 6, 3);
  ala.breakApart();
  plan.getRange(LV0, V, 1, 3).merge();
  plan.getRange(LV0, V).setValue(LV_PAIS).setFontFamily('Oswald').setFontSize(12).setFontWeight('bold').setFontColor('#8B6B47').setVerticalAlignment('bottom');
  plan.getRange(LV0 + 1, V, 1, 3).merge();
  plan.getRange(LV0 + 1, V).setValue('Kui üks viis 10 sekundiga ei vasta, võta kohe järgmine. Kehtib esimene loos, teist korda ei loosita.')
    .setFontSize(9).setFontColor('#6E655B').setFontStyle('italic').setWrap(true).setVerticalAlignment('middle');
  viisid.forEach(function (v, i) {
    var r = LV0 + 2 + i, nupp = plan.getRange(r, V), txt = plan.getRange(r, V + 1, 1, 2);
    var rt = SpreadsheetApp.newRichTextValue().setText(v[1] ? v[0] + ' ▶' : v[0]);
    if (v[1]) rt = rt.setLinkUrl(v[1]);
    nupp.setRichTextValue(rt.build()).setBackground(v[1] ? '#8B6B47' : '#B0A698').setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(11)
      .setHorizontalAlignment('center').setVerticalAlignment('middle');
    txt.merge();
    plan.getRange(r, V + 1).setValue(v[1] ? v[2] : (v[3] || v[2])).setFontSize(9).setFontColor('#2B241E').setFontStyle('normal').setWrap(true).setVerticalAlignment('middle');
  });
}

// Auhinnad plaani järjekorras: [{et, en, n}]. Tühjad read ja 0 jäävad välja.
function auhinnaLoend_(plan) {
  if (!plan || plan.getMaxColumns() < AUH_VEERG + 2 || str_(plan.getRange(PL0 - 1, AUH_VEERG).getValue()) !== AUH_PAIS[0]) return [];
  return plan.getRange(AUH0, AUH_VEERG, AUHN, 3).getValues().map(function (r) {
    return { et: str_(r[0]), en: str_(r[1]) || str_(r[0]), n: Math.floor(Number(r[2]) || 0) };
  }).filter(function (a) { return a.et && a.n > 0; });
}

// Viimane loos (igal grupil oma): { kuu: '2026-10', aeg: '3.11.2026', voitjad: [{ nimi, p, et, en }] }.
function loosOlek_(pub) {
  try { var kirje = loosiKirje_(pub || avalik_()); if (kirje) return kirje; } catch (err) { Logger.log('Loosi vahekaart: ' + err); }
  try { var o = JSON.parse(props_().getProperty('LOOS') || 'null'); return o && o.kuu && o.voitjad ? o : null; } catch (err) { return null; }
}
function loosis_(n, uued) { return 'loosis oli ' + n + (n === 1 ? ' inimene' : ' inimest') + ', loositaks ' + uued.length + (uued.length === 1 ? ' auhind.' : ' auhinda.'); }
function kuuVoti_(y, m) { return y + '-' + (m < 10 ? '0' : '') + m; }
function piletit_(p) { return p + (p === 1 ? ' pilet' : ' piletit'); }

// Uue kuu esimeses trennis: loosib lõppenud (eelmise) kuu piletite järgi välja plaani tabeli „Auhinnad“ auhinnad.
// Rohkem pileteid = suurem võimalus võita. Auhinna väärtus võimalust ei mõjuta: auhinnad jagatakse võitjatele juhuslikult.
// Loosis on ainult need, kellel on vähemalt 1 pilet (reeglid 5.5). Korraldaja (KLOON) ja „Endine osaleja“ ei osale.
// Üks inimene võidab kuus ühe auhinna. Kui sama kuu loos on juba tehtud, loositakse ainult juurde lisatud auhinnad.
function loosi_(plan, valik) {
  valik = valik || {};
  var proov = !!valik.proov, eel = proov ? 'PROOV, midagi ei salvestatud. ' : '';
  var pub = avalik_();
  if (!pub) return { tekst: 'Ühist tabelit veel pole. Vali „Kuu harjutus → Seadista“.' };
  KUUD_ = null;
  var t = tana_(), d = ymd_(t), k = eelmine_(d[0], d[1]);
  var m = kuuLeht_(pub, k[0], k[1]);
  if (!m) return { tekst: 'Eelmise kuu (' + ET_M[k[1] - 1].toLowerCase() + ') vahekaarti pole, loosida pole kelle vahel.' };
  var kn = ymd_(m.start)[1] - 1, kuus = ET_G[kn] + 's', Kuu = ET_G[kn].charAt(0).toUpperCase() + ET_G[kn].slice(1);
  var auh = auhinnaLoend_(plan);
  if (!auh.length) return { tekst: 'Auhindu pole kirjas. Kirjuta need sellel vahekaardil tabelisse „Auhinnad“ (tulbad V–X) ja tee siis linnuke uuesti.' };
  if (!proov) {
    try { loosiLeht_(pub, plan); } catch (err) { Logger.log('Loosi vahekaart: ' + err); }
    var vl = varuloos_(pub);
    if (vl) return vl;
  } else if (pub.getSheetByName(T_LOOS) && Number(pub.getSheetByName(T_LOOS).getRange('B3').getValue()) > 0) {
    return { tekst: eel + 'Vahekaardil „Loos | Draw“ on varuloosi number, seega tegelik loos võtab varuloosi tulemuse.' };
  }
  var voti = kuuVoti_(k[0], k[1]), olek = loosOlek_(pub);
  if (!olek || olek.kuu !== voti) olek = { kuu: voti, aeg: '', voitjad: [] };
  var f = pub.getSheetByName(T_FAME), rida = -1, varem = olek.voitjad.map(function (w) { return w.nimi; });
  if (f) {
    var a = f.getRange(FAME0, 1, FAMEN, 1).getValues();
    for (var i = 0; i < FAMEN; i++) if (String(a[i][0]) === m.name) { rida = FAME0 + i; break; }
    if (rida > 0) str_(f.getRange(rida, FAME_WIN).getValue()).split(/\s*[,\n]\s*/).filter(String).forEach(function (x) { if (varem.indexOf(x) < 0) varem.push(x); });
  }
  var antud = {};
  olek.voitjad.forEach(function (w) { antud[w.et] = (antud[w.et] || 0) + 1; });
  var jaak = [];                                                     // auhinnad, mis on veel loosimata (üks kord iga tükk)
  auh.forEach(function (x) { for (var j = antud[x.et] || 0; j < x.n; j++) jaak.push(x); });
  var loetelu = function (ws) {
    return ws.map(function (w, i) { return (i + 1) + '. ' + w.nimi + ' (' + piletit_(w.p) + ') – ' + w.et; }).join('; ');
  };
  if (!jaak.length) return { tekst: eel + Kuu + ' auhinnad on juba loositud (' + olek.aeg + '): ' + loetelu(jarjestaVoitjad_(olek.voitjad, auh)) +
    '. Kui lisad tabelisse „Auhinnad“ uusi auhindu, loosib linnuke ainult need juurde.' };
  var kloon = KLOON.toLowerCase();
  var nimed = m.sh.getRange(R0, 1, N, 1).getValues(), pil = m.sh.getRange(R0, PILETID, N, 1).getValues();
  var loos = [], kokku = 0;
  nimed.forEach(function (r, i) {
    var nimi = str_(r[0]), p = Math.floor(Number(pil[i][0]) || 0);
    if (!nimi || p <= 0 || nimi === EKS || nimi.toLowerCase() === kloon || varem.indexOf(nimi) >= 0) return;
    loos.push([nimi, p]); kokku += p;
  });
  if (!kokku && olek.voitjad.length) return { tekst: eel + Kuu + ' auhinnad on juba loositud (' + olek.aeg + '): ' + loetelu(jarjestaVoitjad_(olek.voitjad, auh)) +
    '. Rohkem piletiga osalejaid pole, seega ' + jaak.length + (jaak.length === 1 ? ' auhind jääb' : ' auhinda jääb') + ' loosimata.' };
  if (!kokku) return { tekst: eel + 'Loosis pole kedagi: ' + kuus + ' pole veel ühtegi piletit' + (varem.length ? ' (varem võitsid ' + varem.join(', ') + ')' : '') + '.' };
  for (var s = jaak.length - 1; s > 0; s--) { var r_ = Math.floor(Math.random() * (s + 1)), tmp = jaak[s]; jaak[s] = jaak[r_]; jaak[r_] = tmp; }
  var uued = [];
  while (uued.length < jaak.length && loos.length) {
    var x = Math.floor(Math.random() * kokku), v = loos.length - 1;
    for (var j = 0; j < loos.length; j++) { if (x < loos[j][1]) { v = j; break; } x -= loos[j][1]; }
    var pr = jaak[uued.length];
    uued.push({ nimi: loos[v][0], p: loos[v][1], et: pr.et, en: pr.en });
    kokku -= loos[v][1]; loos.splice(v, 1);
  }
  if (proov) return { tekst: eel + 'Loos töötab: ' + loosis_(loos.length + uued.length, uued) + ' Näiteks võidaksid: ' + loetelu(jarjestaVoitjad_(uued, auh)) + '.' };
  if (valik.kontroll) {                                              // teine mehhanism jõudis vahepeal ette: tema tulemus jääb
    var veel = loosiKirje_(pub);
    if (veel && veel.kuu === voti && veel.voitjad.length > olek.voitjad.length) return { tekst: Kuu + ' auhinnad on juba loositud (' + veel.aeg + '): ' + loetelu(jarjestaVoitjad_(veel.voitjad, auh)) + '.' };
  }
  olek.voitjad = olek.voitjad.concat(uued);
  olek.aeg = Utilities.formatDate(new Date(), TZ, 'd.MM.yyyy');
  loosiKirjuta_(pub, { kuu: olek.kuu, aeg: olek.aeg, voitjad: jarjestaVoitjad_(olek.voitjad, auh) }, valik.viis || 'linnuke D32');
  props_().setProperty('LOOS', JSON.stringify(olek));
  if (rida > 0) {
    var koik = varem.slice();
    uued.forEach(function (w) { koik.push(w.nimi); });
    f.getRange(rida, FAME_WIN).setValue(koik.join('\n')); autahvliKorgus_(f);
  }
  voitjadVaade_(pub, true);
  var aeg = Utilities.formatDate(new Date(), TZ, 'd.MM HH:mm'), jaab = jaak.length - uued.length;
  return { nimi: uued[0].nimi, nimed: uued.map(function (w) { return w.nimi; }),
    tekst: '🎉 ' + Kuu + ' loos on tehtud (' + aeg + '): ' + loetelu(jarjestaVoitjad_(uued, auh)) + '. ' +
      (jaab ? 'Piletiga osalejaid oli ainult ' + uued.length + ', seega jäi ' + jaab + (jaab === 1 ? ' auhind' : ' auhinda') + ' loosimata. ' : '') +
      'Võitjad on nüüd ühise tabeli vahekaartidel „Ülevaade“ ja „Autahvel“.' };
}

// Võitjad auhindade tabeli järjekorras (suurem auhind ülal, kui see on tabelis ülal), sama auhinna puhul loosi järjekorras.
function jarjestaVoitjad_(ws, auh) {
  var koht = {};
  auh.forEach(function (a, i) { if (!(a.et in koht)) koht[a.et] = i; });
  return ws.map(function (w, i) { return [w, i]; }).sort(function (a, b) {
    var x = a[0].et in koht ? koht[a[0].et] : 999, y = b[0].et in koht ? koht[b[0].et] : 999;
    return x - y || a[1] - b[1];
  }).map(function (x) { return x[0]; });
}

// Ülevaate vahekaardil graafiku „Grupi korduste arv päevas“ all (G19:J…): „<Kuu>kuu fortuuna soosis neid osalejaid“ ja viimase loosi võitjad.
// Uus loos (järgmise kuu alguses) asendab eelmise kuu võitjad, Autahvlile jäävad kõik alles. Enne esimest loosi on tabel tühi ja pealkirjas
// kuu, mille loos tuleb järgmisena. edetabel_ (Seadista) tühjendab read 19…121 tulpadeni K, seega joonistab Seadista selle pärast uuesti.
// Erik 30.10: pealkiri ja selgitus on tabeli päise kohal (read 20–21, mitte 19–20, sest edetabeli selgituse rida 20 on kõrge) ja nime järel tulp TIIM.
// Tulbad G H I J ja L: K on Ülevaate peidetud abitulp (edetabeli MATCH ja $K$4), seda ei puuduta. Peidetud K tõttu paistab tabel ühtne.
var VV0 = 20, VV_VEERG = 7, VV_MAX = 100, VV_TULBAD = [7, 8, 9, 10, 12];
function voitjadVaade_(pub, alati) {
  var b = pub.getSheetByName(T_BOARD);
  if (!b) return false;
  var olek = loosOlek_(pub), y, mm;
  if (olek) { y = Number(olek.kuu.slice(0, 4)); mm = Number(olek.kuu.slice(5)); }
  else {
    var d = ymd_(tana_()), k = eelmine_(d[0], d[1]), j = d[1] === 12 ? [d[0] + 1, 1] : [d[0], d[1] + 1];
    var v = [k, d, j].filter(function (x) { return kuuLeht_(pub, x[0], x[1]); })[0] || d;   // järgmisena loositav kuu
    y = v[0]; mm = v[1];
  }
  var voti = kuuVoti_(y, mm) + '|' + (olek ? olek.aeg + '|' + olek.voitjad.length : '-');
  if (!alati && props_().getProperty('LOOS_VAADE') === voti && /fortuuna/.test(b.getRange(VV0, VV_VEERG).getFormula())) return false;
  var plan = plaan_(), ws = olek ? jarjestaVoitjad_(olek.voitjad, auhinnaLoend_(plan)).slice(0, VV_MAX) : [];
  var L = "'" + T_GUIDE + "'!$C$3=\"English\"", q = function (s) { return String(s).replace(/"/g, '""'); };
  var tx = function (et, en) { return '=IF(' + L + ',"' + q(en) + '","' + q(et) + '")'; };
  var EN_K = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mm - 1];
  var G = ET_G[mm - 1], Kuu = G.charAt(0).toUpperCase() + G.slice(1);
  if (b.getMaxRows() < VV0 + 2 + VV_MAX) b.insertRowsAfter(b.getMaxRows(), VV0 + 2 + VV_MAX - b.getMaxRows());
  var C = VV_VEERG, T5 = VV_TULBAD;
  var plokk = function (r, n) { return [b.getRange(r, C, n, 4), b.getRange(r, 12, n, 1)]; };   // G:J ja L
  var ylal = b.getRange(VV0 - 1, C, 3, 6);                  // read 19–21 G:L (K on seal tühi), ka vana paigutuse rida 19
  ylal.breakApart(); ylal.clear();
  plokk(VV0 + 2, VV_MAX + 1).forEach(function (x) { x.breakApart(); x.clear(); });
  var rida = function (r, vals, fn) { b.getRange(r, C, 1, 4)[fn]([vals.slice(0, 4)]); b.getRange(r, 12)[fn === 'setValues' ? 'setValue' : 'setFormula'](vals[4]); };
  var yhine = function (r) { var g = b.getRange(r, C, 1, r < VV0 + 2 ? 6 : 4); g.merge(); return g; };   // allpool on K-s edetabeli valemid
  yhine(VV0);
  b.getRange(VV0, C).setFormula(tx(Kuu + 'kuu fortuuna soosis neid osalejaid', 'Fortune smiled on these participants in ' + EN_K))
    .setFontFamily('Oswald').setFontSize(14).setFontWeight('bold').setFontColor('#2B241E').setVerticalAlignment('bottom').setHorizontalAlignment('left').setWrap(false);
  yhine(VV0 + 1);
  b.getRange(VV0 + 1, C).setFormula(olek
      ? tx('Loosisime ' + olek.aeg + ' ' + G + ' piletite järgi. Mida rohkem pileteid, seda suurem oli võimalus võita. Kõik võitjad on ka vahekaardil „Autahvel“.',
           'Drawn on ' + olek.aeg + ' from the ' + EN_K + ' tickets. More tickets meant a better chance to win. All winners are also on the “Autahvel | Fame” tab.')
      : tx('Võitjad loosime uue kuu esimeses trennis ' + G + ' piletite järgi. Mida rohkem pileteid, seda suurem on võimalus võita.',
           'We draw the winners at the first training of the new month from the ' + EN_K + ' tickets. The more tickets, the better your chance to win.'))
    .setFontSize(8).setFontColor('#6E655B').setFontStyle('italic').setWrap(true).setVerticalAlignment('middle').setHorizontalAlignment('left');
  rida(VV0 + 2, [tx('NR', '#'), tx('NIMI', 'NAME'), tx('TIIM', 'TEAM'), tx('LOOSIPILETITE ARV', 'RAFFLE TICKETS'), tx('AUHIND', 'PRIZE')], 'setFormulas');
  plokk(VV0 + 2, 1).forEach(function (x) {
    x.setBackground('#2B241E').setFontColor('#FFFFFF').setFontSize(8).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  });
  if (!ws.length) {
    yhine(VV0 + 3);
    b.getRange(VV0 + 3, C).setFormula(tx('Võitjad tulevad siia pärast loosi.', 'The winners appear here after the draw.'))
      .setFontSize(10).setFontColor('#6E655B').setHorizontalAlignment('center').setVerticalAlignment('middle');
  } else {
    var r0 = VV0 + 3, n = ws.length, tiim = tiimid_(pub, y, mm);
    b.getRange(r0, C, n, 4).setValues(ws.map(function (w, i) { return [i + 1, txt_(w.nimi), txt_(tiim[w.nimi] || ''), w.p]; }));
    b.getRange(r0, 12, n, 1).setFormulas(ws.map(function (w) { return [tx(w.et, w.en || w.et)]; }));
    plokk(r0, n).forEach(function (x, k) {
      x.setFontSize(10).setFontColor('#2B241E').setFontWeight('normal').setVerticalAlignment('middle').setHorizontalAlignment(k ? 'left' : 'center')
        .setBackgrounds(ws.map(function (w, i) { var c = i % 2 ? '#F6F1EA' : '#FFFFFF'; return k ? [c] : [c, c, c, c]; }));
    });
    b.getRange(r0, C, n, 1).setNumberFormat('0').setFontWeight('bold').setFontColor('#8B6B47');
    b.getRange(r0, C + 3, n, 1).setNumberFormat('0');
    b.getRange(r0, C + 1, n, 1).setHorizontalAlignment('left').setFontWeight('bold');
    b.getRange(r0, C + 2, n, 1).setHorizontalAlignment('left').setFontColor('#6E655B');
    b.getRange(r0, 12, n, 1).setWrap(true);
  }
  b.setColumnWidth(C, 40); b.setColumnWidth(C + 1, 130); b.setColumnWidth(C + 2, 120); b.setColumnWidth(C + 3, 110); b.setColumnWidth(12, 210);
  props_().setProperty('LOOS_VAADE', voti);
  return true;
}

// Loositud kuu tiimid nime järgi (tulp C). OTSIN/LOOKING ei ole tiim.
function tiimid_(pub, y, mm) {
  var m = kuuLeht_(pub, y, mm), out = {};
  if (!m) return out;
  m.sh.getRange(R0, 1, N, 3).getValues().forEach(function (r) {
    var nimi = str_(r[0]), t = str_(r[2]);
    if (nimi && t && !/^(OTSIN|LOOKING)$/i.test(t)) out[nimi] = t;
  });
  return out;
}


// Erik 4.11: „peab olema 3x erinevat mehanismi … loos peab toimuma kohe, 10 sek jooksul max“. Loosi tulemus elab nüüd ühise tabeli
// vahekaardil „Loos | Draw“ (mitte ainult skripti mälus), nii et kõik mehhanismid näevad sama tulemust ja teist loosi ei tule:
//   1) linnuke D32 (see skript), 2) veebilehe nupp (see skript, ilma päästikuta), 3) eraldi projekt „Loosiratas“ (oma kood, loosiratas.gs),
//   4) varuloos ilma skriptita: Erik kirjutab lahtrisse B3 numbri ja valemid loosivad kohe (sama reegel: piletid kaaluvad, auhind juhuslik,
//      Erik ja piletita ei osale, üks auhind inimese kohta). Skript kannab varuloosi tulemuse hiljem ise Ülevaatesse ja Autahvlile.
// Salvestatud tulemus: H6:N105 (H kuu kujul 202610, I nr, J nimi, K piletid, L auhind, M prize, N „aeg · viis“ esimesel real). Peidetud abitulbad H–Z.
// Esimene salvestatud tulemus võidab alati: iga mehhanism vaatab enne loosi, kas selle kuu tulemus (või varuloos) on juba olemas.
var T_LOOS = 'Loos | Draw', LS0 = 6, LSN = 100, LSV = 30, LOOS_LEHT_VER = 'L4';
var LS_ET = ET_M.map(function (x) { return '"' + x + '"'; }).join(','), LS_EN = EN_S.map(function (x) { return '"' + x + '"'; }).join(',');
function loosiValemid_() {
  var kuu = function (nimi) {
    return 'IF(AND(INDIRECT("\'"&' + nimi + '&"\'!AW1")="KUULEHT",YEAR(INDIRECT("\'"&' + nimi + '&"\'!AW2"))*100+MONTH(INDIRECT("\'"&' + nimi + '&"\'!AW2"))=$H$2),' + nimi + ',NA())';
  };
  var v = {
    H2: '=YEAR(EDATE(TODAY(),-1))*100+MONTH(EDATE(TODAY(),-1))',
    I2: '=CHOOSE(MOD($H$2,100),' + LS_ET + ')&" "&INT($H$2/100)&" | "&CHOOSE(MOD($H$2,100),' + LS_EN + ')&" "&INT($H$2/100)',
    J2: '=CHOOSE(MOD($H$2,100),' + LS_ET + ')&" | "&CHOOSE(MOD($H$2,100),' + LS_EN + ')',
    B2: '=IFERROR(' + kuu('$K$2') + ',IFERROR(' + kuu('$I$2') + ',IFERROR(' + kuu('$J$2') + ',"")))',
    H3: '=SUMPRODUCT(--(LEN($T$6:$T$105)>0))',
    A4: '=IF(N($B$3)<0,"PROOV (miinusega number): nii loosiksid valemid praegu. Midagi ei salvestata, kustuta number pärast proovi. Öösel kustutab skript selle ise.",IF($H$6=$H$2,"✓ Loos on tehtud: "&$N$6&". Võitjad on all ning vahekaartidel „Ülevaade“ ja „Autahvel“.",IF($B$2="","Loositava kuu vahekaarti ei leitud.",' +
        'IF(ISNUMBER($B$3),"Varuloosi tulemus. Skript kannab selle ise vahekaartidele „Ülevaade“ ja „Autahvel“.","Loosimata. Loosis on "&COUNTIF($W$6:$W$105,TRUE)&" inimest, kokku "&SUMPRODUCT(($W$6:$W$105)*($R$6:$R$105))&" piletit."))))'
  };
  var nimi = 'INDEX($Q$6:$Q$105,MATCH(LARGE($S$6:$S$105,ROW()-5),$S$6:$S$105,0))';
  var auh = function (c) { return 'INDEX($' + c + '$6:$' + c + '$105,MATCH(LARGE($V$6:$V$105,ROW()-5),$V$6:$V$105,0))'; };
  v.naita = ['=IF(B6="","",ROW()-5)',
    '=IF(AND($H$6=$H$2,NOT(N($B$3)<0)),J6&"",IF(OR(NOT(ISNUMBER($B$3)),ROW()-5>$H$3),"",IFERROR(IF(LARGE($S$6:$S$105,ROW()-5)<0,"",' + nimi + '),"")))',
    '=IF(B6="","",IF(AND($H$6=$H$2,NOT(N($B$3)<0)),K6,IFERROR(INDEX($R$6:$R$105,MATCH(B6,$Q$6:$Q$105,0)),"")))',
    '=IF(B6="","",IF(AND($H$6=$H$2,NOT(N($B$3)<0)),L6,IFERROR(' + auh('T') + ',"")))',
    '=IF(B6="","",IF(AND($H$6=$H$2,NOT(N($B$3)<0)),M6,IFERROR(' + auh('U') + ',"")))'];
  v.abi = ['=IF($B$2="","",IFERROR(TRIM(INDIRECT("\'"&$B$2&"\'!A"&(ROW()-1))&""),""))',               // Q nimi
    '=IF($B$2="",0,IFERROR(INT(N(INDIRECT("\'"&$B$2&"\'!AN"&(ROW()-1)))),0))',                             // R piletid
    '=IF(AND(W6,ISNUMBER($B$3)),POWER(MOD(ABS(SIN(ABS($B$3)*129898/10000+ROW()*78233/1000))*437585453/10000,1)*999998/1000000+1/1000000,1/R6)+ROW()/1000000000000,-1)'];   // S võti
  v.auhv = '=IF(T6="",-1,MOD(ABS(SIN(ABS(N($B$3))*393468/10000+ROW()*11135/1000))*246346345/10000,1)+ROW()/1000000000000)';   // V
  v.sees = '=AND(Q6<>"",R6>=1,Q6<>"' + EKS + '",LOWER(Q6)<>"' + KLOON.toLowerCase() + '")';                // W
  return v;
}

// Teeb/uuendab vahekaardi „Loos | Draw“: valemid (kord iga versiooni kohta), auhindade tükid plaanist, loositava kuu nimi.
// Salvestatud tulemust (H:N) ja varuloosi numbrit (B3) ei puutu.
function loosiLeht_(pub, plan) {
  var sh = pub.getSheetByName(T_LOOS), uus = !sh;
  if (uus) sh = pub.insertSheet(T_LOOS, pub.getSheets().length);
  if (sh.getMaxColumns() < 26) sh.insertColumnsAfter(sh.getMaxColumns(), 26 - sh.getMaxColumns());
  if (sh.getMaxRows() < LS0 + LSN) sh.insertRowsAfter(sh.getMaxRows(), LS0 + LSN - sh.getMaxRows());
  if (str_(sh.getRange('Z1').getValue()) !== LOOS_LEHT_VER) {
    var v = loosiValemid_(), rida = function (a) { var o = []; for (var i = 0; i < a; i++) o.push(i); return o; };
    sh.getRange('A1:E5').breakApart();
    sh.getRange('A1:F5').clearContent();
    sh.getRange('A1:E1').merge();
    sh.getRange('A1').setValue('LOOS | DRAW').setFontFamily('Oswald').setFontSize(16).setFontWeight('bold').setFontColor('#2B241E');
    sh.getRange('A2').setValue('Loositav kuu | Month');
    sh.getRange('A3').setValue('Varuloos | Backup draw');
    sh.getRange('A2:A3').setFontWeight('bold').setFontSize(10).setFontColor('#6E655B');
    sh.getRange('B2').setFormula(v.B2).setFontWeight('bold');
    sh.getRange('B3').setBackground('#FFF4D6').setHorizontalAlignment('center').setFontWeight('bold').setFontSize(14)
      .setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(-999999, 999999).setAllowInvalid(false)
        .setHelpText('Loos: suvaline number 1–999999, võitjad tulevad kohe alla. Proov: miinusega number (näiteks -7), midagi ei salvestata.').build());
    sh.getRange('C3:E3').merge();
    sh.getRange('C3').setValue('Ainult Erikule, kui linnuke D32, veebileht ja Loosiratas kõik ei tööta: kirjuta lahtrisse B3 suvaline number (näiteks 7). ' +
      'Võitjad tulevad kohe alla, skripti pole vaja. Skript kannab nad hiljem ise vahekaartidele „Ülevaade“ ja „Autahvel“. ' +
      'Proovimiseks kirjuta miinusega number (näiteks -7): siis näed, kuidas valemid loosiksid, aga midagi ei salvestata.')
      .setFontSize(9).setFontStyle('italic').setFontColor('#6E655B').setWrap(true).setVerticalAlignment('middle');
    sh.getRange('A4:E4').merge();
    sh.getRange('A4').setFormula(v.A4).setFontSize(10).setFontColor('#2B241E').setWrap(true);
    sh.getRange('H2:J2').setFormulas([[v.H2, v.I2, v.J2]]);
    sh.getRange('H3').setFormula(v.H3);
    sh.getRange('A5:E5').setValues([['NR', 'NIMI | NAME', 'LOOSIPILETITE ARV | TICKETS', 'AUHIND', 'PRIZE']])
      .setBackground('#2B241E').setFontColor('#FFFFFF').setFontSize(8).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    sh.getRange('H5:N5').setValues([['kuu', 'nr', 'nimi', 'piletid', 'auhind', 'prize', 'aeg / viis']]);
    sh.getRange('Q5:W5').setValues([['nimi', 'piletid', 'võti', 'auhind', 'prize', 'auhinna võti', 'loosis']]);
    sh.getRange(LS0, 1, LSV, 5).setFormulas(rida(LSV).map(function (i) { return v.naita.map(function (f) { return f.replace(/([A-Z])6(?![0-9])/g, '$1' + (LS0 + i)); }); }));
    sh.getRange(LS0, 1, LSV, 5).setFontSize(11).setVerticalAlignment('middle')
      .setBackgrounds(rida(LSV).map(function (i) { var c = i % 2 ? '#F6F1EA' : '#FFFFFF'; return [c, c, c, c, c]; }));
    sh.getRange(LS0, 1, LSV, 1).setHorizontalAlignment('center').setFontWeight('bold').setFontColor('#8B6B47');
    sh.getRange(LS0, 2, LSV, 1).setFontWeight('bold');
    sh.getRange(LS0, 3, LSV, 1).setHorizontalAlignment('center');
    var ab = rida(LSN).map(function (i) { return v.abi.map(function (f) { return f.replace(/([A-Z])6(?![0-9])/g, '$1' + (LS0 + i)); }); });
    sh.getRange(LS0, 17, LSN, 3).setFormulas(ab);
    sh.getRange(LS0, 22, LSN, 2).setFormulas(rida(LSN).map(function (i) { var r = LS0 + i; return [v.auhv.replace(/T6/g, 'T' + r), v.sees.replace(/([QR])6/g, '$1' + r)]; }));
    sh.setColumnWidth(1, 40); sh.setColumnWidth(2, 170); sh.setColumnWidth(3, 110); sh.setColumnWidth(4, 200); sh.setColumnWidth(5, 180);
    sh.setRowHeight(3, 48); sh.setRowHeight(4, 34);
    sh.getRange('Z1').setValue(LOOS_LEHT_VER);
    sh.hideColumns(7, 20);                                   // G–Z: salvestatud tulemus ja abitulbad
    kaitse_(sh, []);                                         // ainult omanik (Erik ja skript) saab muuta
  }
  var b3 = sh.getRange('B3');
  if (typeof b3.getValue() === 'number' && b3.getValue() < 0 && Utilities.formatDate(new Date(), TZ, 'HH') < '06') b3.setValue('');   // unustatud proov öösel ära
  var olek = null;
  if (!Number(sh.getRange(LS0, 8).getValue())) {             // vana loos (enne 4.11) oli ainult skripti mälus: kanna üle
    try { olek = JSON.parse(props_().getProperty('LOOS') || 'null'); } catch (err) { olek = null; }
    if (olek && olek.kuu && olek.voitjad && olek.voitjad.length) loosiKirjuta_(pub, olek, 'linnuke', true);
  }
  if (plan) {                                                // auhinnad tükkidena (5 × 5€ = 5 rida), tabeli järjekorras
    var tk = [];
    auhinnaLoend_(plan).forEach(function (a) { for (var j = 0; j < a.n && tk.length < LSN; j++) tk.push([txt_(a.et), txt_(a.en)]); });
    while (tk.length < LSN) tk.push(['', '']);
    var ala = sh.getRange(LS0, 20, LSN, 2);
    if (JSON.stringify(ala.getValues().map(function (r) { return [str_(r[0]), str_(r[1])]; })) !== JSON.stringify(tk.map(function (r) { return [str_(r[0]), str_(r[1])]; }))) ala.setValues(tk);
  }
  var d = ymd_(tana_()), k = eelmine_(d[0], d[1]), m = kuuLeht_(pub, k[0], k[1]);   // täpne vahekaardi nimi (valem leiab ka ise)
  var kv = [[m ? m.name : '', m ? k[0] * 100 + k[1] : '']], k2 = sh.getRange('K2:L2');
  if (JSON.stringify(k2.getValues()) !== JSON.stringify(kv)) k2.setValues(kv);
  return sh;
}

// Salvestatud tulemus vahekaardilt: { kuu: '2026-10', aeg, viis, voitjad: [{ nimi, p, et, en }] } või null.
function loosiKirje_(pub) {
  var sh = pub && pub.getSheetByName(T_LOOS);
  if (!sh || sh.getMaxColumns() < 14) return null;
  var v = sh.getRange(LS0, 8, LSN, 7).getValues(), k = Math.floor(Number(v[0][0]) || 0);
  if (k < 200001) return null;
  var av = str_(v[0][6]).split(' · ');
  return { kuu: kuuVoti_(Math.floor(k / 100), k % 100), aeg: (av[0] || '').split(' ')[0], viis: av[1] || '',
    voitjad: v.filter(function (r) { return str_(r[2]); }).map(function (r) { return { nimi: str_(r[2]), p: Math.floor(Number(r[3]) || 0), et: str_(r[4]), en: str_(r[5]) || str_(r[4]) }; }) };
}
function loosiKirjuta_(pub, olek, viis, vanaAeg) {
  var sh = pub.getSheetByName(T_LOOS) || loosiLeht_(pub, null);
  var k = Number(olek.kuu.slice(0, 4)) * 100 + Number(olek.kuu.slice(5)), aeg = vanaAeg ? olek.aeg : Utilities.formatDate(new Date(), TZ, 'd.MM.yyyy HH:mm');
  var read = olek.voitjad.slice(0, LSN).map(function (w, i) { return [k, i + 1, txt_(w.nimi), w.p, txt_(w.et), txt_(w.en || w.et), i ? '' : aeg + ' · ' + viis]; });
  while (read.length < LSN) read.push(['', '', '', '', '', '', '']);
  sh.getRange(LS0, 8, LSN, 7).setValues(read);
  if (sh.getRange('B3').getValue() !== '') sh.getRange('B3').setValue('');   // varuloosi number pole enam vaja
}

// Varuloos (number lahtris B3, valemid loosisid): kui selle kuu tulemust veel salvestatud pole, salvestab valemite tulemuse,
// kirjutab võitjad Autahvlile ja Ülevaatesse. Tagastab { tekst } või null, kui varuloosi pole.
function varuloos_(pub) {
  var sh = pub.getSheetByName(T_LOOS);
  if (!sh) return null;
  var p = sh.getRange('A2:N3').getValues(), seemne = p[1][1];
  if (typeof seemne !== 'number' || !(seemne > 0)) return null;
  var d = ymd_(tana_()), k = eelmine_(d[0], d[1]), voti = k[0] * 100 + k[1];
  if (Number(sh.getRange(LS0, 8).getValue()) === voti) return null;
  if (Number(p[0][7]) !== voti) return null;                  // valemite kuu ei klapi (TODAY), ei julge
  var ws = sh.getRange(LS0, 1, LSV, 5).getValues().filter(function (r) { return str_(r[1]); })
    .map(function (r) { return { nimi: str_(r[1]), p: Math.floor(Number(r[2]) || 0), et: str_(r[3]), en: str_(r[4]) || str_(r[3]) }; });
  if (!ws.length) return null;
  var olek = { kuu: kuuVoti_(k[0], k[1]), aeg: Utilities.formatDate(new Date(), TZ, 'd.MM.yyyy'), voitjad: ws };
  loosiKirjuta_(pub, olek, 'varuloos');
  props_().setProperty('LOOS', JSON.stringify(olek));
  var m = kuuLeht_(pub, k[0], k[1]);
  if (m) autahvliVoitjad_(pub, m.name, ws.map(function (w) { return w.nimi; }), false);
  voitjadVaade_(pub, true);
  var Kuu = ET_G[k[1] - 1].charAt(0).toUpperCase() + ET_G[k[1] - 1].slice(1);
  return { tekst: Kuu + ' loos tehti varuloosiga (vahekaart „Loos | Draw“, number ' + seemne + '): ' +
    ws.map(function (w, i) { return (i + 1) + '. ' + w.nimi + ' (' + piletit_(w.p) + ') – ' + w.et; }).join('; ') + '. Võitjad on nüüd ka vahekaartidel „Ülevaade“ ja „Autahvel“.' };
}

// Autahvli kuu reale (tulp J) võitjate nimed: lisa = true lisab olemasolevatele.
function autahvliVoitjad_(pub, kuuNimi, nimed, lisa) {
  var f = pub.getSheetByName(T_FAME);
  if (!f) return;
  var a = f.getRange(FAME0, 1, FAMEN, 1).getValues();
  for (var i = 0; i < FAMEN; i++) if (String(a[i][0]) === kuuNimi) {
    var c = f.getRange(FAME0 + i, FAME_WIN), koik = lisa ? str_(c.getValue()).split(/\s*[,\n]\s*/).filter(String) : [];
    nimed.forEach(function (x) { if (koik.indexOf(x) < 0) koik.push(x); });
    c.setValue(koik.join('\n')); autahvliKorgus_(f);
    return;
  }
}


// ================================================================ reeglid dokumendina

// Teeb (või uuendab) Google'i dokumendi reeglitega, jagab selle lugemiseks ja paneb lingi vahekaardile „Reeglid“.
function reeglid_(pub) {
  if (KH_PATCH.doc_url && !GRUPP_) return KH_PATCH.doc_url;   // põhigrupi dokument on valmis tehtud; teine grupp saab oma              // reeglite dokument on valmis tehtud, lingid on juba mallis
  var props = props_(), id = props.getProperty('DOC_ID'), doc = null;
  if (id) {
    try { if (!DriveApp.getFileById(id).isTrashed()) doc = DocumentApp.openById(id); } catch (err) { doc = null; }
  }
  var sisu = JSON.stringify(KH_PATCH.rules) + (GRUPP_ ? taisnimi_() : ''), h = 0;   // grupi nime muutus kirjutab dokumendi uuesti
  for (var i = 0; i < sisu.length; i++) h = (h * 31 + sisu.charCodeAt(i)) | 0;
  var sig = sisu.length + ':' + h;
  if (!doc) {
    doc = DocumentApp.create(DOC_NAME + silt_());
    props.setProperty('DOC_ID', doc.getId());
    props.deleteProperty('DOC_SISU');
    var kaust = kaust_(pub);
    if (kaust) { try { DriveApp.getFileById(doc.getId()).moveTo(DriveApp.getFolderById(kaust)); } catch (err) {} }
  }
  var docId = doc.getId(), url = doc.getUrl();
  try { if (doc.getName() !== DOC_NAME + silt_()) doc.setName(DOC_NAME + silt_()); } catch (err) {}              // enne sulgemist: suletud dokumendilt neid enam ei saa
  if (props.getProperty('DOC_SISU') !== sig) {
    kirjutaReeglid_(doc);
    props.setProperty('DOC_SISU', sig);
  }
  try { DriveApp.getFileById(docId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) {}
  var rl = pub.getSheetByName(T_RULES);
  if (rl) rl.getRange('C4').setRichTextValue(SpreadsheetApp.newRichTextValue()
    .setText('📄 Ava reeglid dokumendina · Open the rules as a document').setLinkUrl(url).build());
  var g = pub.getSheetByName(T_GUIDE);                        // Juhendi lõpus: „Loe kõiki reegleid siit“
  if (g) {
    var n = Math.min(g.getMaxRows(), 120), f = g.getRange(1, 3, n, 1).getFormulas();
    for (var i = 0; i < n; i++) {
      if (f[i][0].indexOf('Loe kõiki reegleid siit') < 0) continue;
      var sisu = f[i][0].indexOf('=HYPERLINK("') === 0 ? f[i][0].replace(/^=HYPERLINK\("[^"]*",/, '').replace(/\)$/, '') : f[i][0].slice(1);
      g.getRange(i + 1, 3).setFormula('=HYPERLINK("' + url + '",' + sisu + ')');
    }
  }
  return url;
}

function kirjutaReeglid_(doc) {
  var body = doc.getBody(), H = DocumentApp.ParagraphHeading;
  body.clear();
  var p = body.getParagraphs()[0];
  p.setText('Kuu harjutus · Reeglid');                      // setText ei tagasta midagi (null), seepärast eraldi
  p.setHeading(H.TITLE);
  body.appendParagraph(taisnimi_() + ' · Üksus. English version below.').setHeading(H.NORMAL).editAsText().setBold(false);
  [1, 2].forEach(function (L) {
    if (L === 2) body.appendParagraph('Monthly challenge · Rules').setHeading(H.TITLE);
    KH_PATCH.rules.forEach(function (sek) {
      body.appendParagraph(sek[0][L - 1]).setHeading(H.HEADING2);
      sek[1].forEach(function (it, k) {
        var jargmine = sek[1][k + 1];                       // Erik 30.10: iga lõigu järel tühi rida (loetelu punktid jäävad koos)
        if (it[0]) {
          var t = body.appendParagraph(it[0] + '  ' + grupiTekst_(it[L])).setHeading(H.NORMAL).editAsText();
          t.setBold(false); t.setBold(0, it[0].length - 1, true);
        } else {
          body.appendListItem(grupiTekst_(it[L])).setGlyphType(DocumentApp.GlyphType.BULLET).editAsText().setBold(false);
        }
        if (!(jargmine && !jargmine[0])) body.appendParagraph('').setHeading(H.NORMAL);
      });
    });
  });
  doc.saveAndClose();
}

// ================================================================ seadistuse abid

// Vanast (v4) plaanist tuleb üle see, mida oled ise muutnud, ja e-post ning postituste linnukesed.
function migreeri_(vana, plan) {
  var tunnus = vana.getMaxColumns() >= 20 ? String(vana.getRange('T1').getValue()) : '';
  if (/^KH[5-9]$/.test(tunnus)) { migreeriKH5_(vana, plan, tunnus !== 'KH5', tunnus === 'KH7', tunnus === 'KH8' || tunnus === 'KH9', tunnus === 'KH9'); return; }
  if (str_(vana.getRange('K2').getValue()) !== 'Algus') return;
  var old = vana.getRange(3, 1, 13, 15).getValues();
  var rng = plan.getRange(PL0, 1, PLN, 14), nv = rng.getValues(), muutus = false;
  var OI = [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14], NI = [2, 3, 4, 6, 7, 8, 10, 12, 9, 11, 13];
  old.forEach(function (r) {
    var s = toSerial_(r[10]);
    if (s === null) return;
    var d = ymd_(s), pre = V4[d[0] + '-' + d[1]] || [];
    nv.forEach(function (row) {
      var ns = toSerial_(row[1]);
      if (ns === null) return;
      var nd = ymd_(ns);
      if (nd[0] !== d[0] || nd[1] !== d[1]) return;
      OI.forEach(function (oi, j) {
        var val = r[oi] === null ? '' : r[oi], eel = pre[j] === undefined ? '' : pre[j];
        if (String(val).trim() === String(eel).trim()) return;
        row[NI[j]] = val;
        if (NI[j] === 4) row[5] = val;                     // v4-s tegid Algaja ja Põhi sama arvu
        muutus = true;
      });
    });
  });
  if (muutus) plan.getRange(PL0, 3, PLN, 12).setValues(nv.map(function (r) { return r.slice(2, 14).map(txt_); }));
  var mail = str_(vana.getRange('C19').getValue());
  if (mail.indexOf('@') > 0) plan.getRange(C_EMAIL).setValue(mail);
  var on = vana.getRange('B24:B27').getValues();
  plan.getRange(POST0, 2, 4, 1).setValues(on.map(function (r) { return [r[0] !== false && String(r[0]).toUpperCase() !== 'FALSE']; }));
}

// Eelmise versiooni (KH5–KH9) plaanist tuleb üle kõik: plaan kuude kaupa, e-post ja postituste linnukesed.
// KH5-s oli üks veerg „Algaja ja Põhi“ (E); nüüd on Algaja (E) ja Põhi (F) eraldi, alguses sama arvuga.
// KH9-s olid juba 2x päevad (tulp O) ja postitused samadel ridadel.
function migreeriKH5_(vana, plan, kh6, kh7, kh8, kh9) {
  var old = vana.getRange(PL0, 1, PLN, kh6 ? 14 : 13).getValues(), o2x = kh9 ? vana.getRange(PL0, PL_2X, PLN, 1).getDisplayValues() : null;
  var n2x = plan.getRange(PL0, PL_2X, PLN, 1).getValues(), on2x = false;
  var rng = plan.getRange(PL0, 1, PLN, 14), nv = rng.getValues();
  old.forEach(function (r) {
    var s = toSerial_(r[1]);
    if (s === null) return;
    var d = ymd_(s);
    nv.forEach(function (row) {
      var ns = toSerial_(row[1]);
      if (ns === null) return;
      var nd = ymd_(ns);
      if (nd[0] !== d[0] || nd[1] !== d[1]) return;
      var v = r.map(function (x) { return x === null ? '' : x; });
      if (o2x) { n2x[nv.indexOf(row)][0] = o2x[old.indexOf(r)][0]; on2x = true; }
      for (var i = 2; i < 14; i++) row[i] = kh6 ? v[i] : '';
      if (kh6) return;
      row[2] = v[2]; row[3] = v[3]; row[4] = v[4]; row[5] = v[4]; row[6] = v[5]; row[7] = v[6];
      row[8] = v[7]; row[9] = v[8]; row[10] = v[9]; row[11] = v[10]; row[12] = v[11]; row[13] = v[12];
    });
  });
  plan.getRange(PL0, 3, PLN, 12).setValues(nv.map(function (r) { return r.slice(2, 14).map(txt_); }));
  if (on2x) plan.getRange(PL0, PL_2X, PLN, 1).setValues(n2x.map(function (r) { return [txt_(str_(r[0]))]; }));
  plan.getRange(C_EMAIL).setValue(str_(vana.getRange(C_EMAIL).getValue()));
  var d0 = vana.getRange(C_PREVIEW), f0 = d0.getFormula();
  if (!f0 && toSerial_(d0.getValue()) !== null) plan.getRange(C_PREVIEW).setValue(d0.getValue());
  var on = vana.getRange(kh9 ? POST0 : POST0_VANA, 2, 4, 1).getValues();
  plan.getRange(POST0, 2, 4, 1).setValues(on.map(function (r) { return [r[0] !== false && String(r[0]).toUpperCase() !== 'FALSE']; }));
  if (kh7) plan.getRange(C_LOOS_TULEMUS).setValue(vana.getRange('D32').getValue());   // KH7-s oli tulemus D32-s
  if (kh8) {
    plan.getRange(C_LOOS_TULEMUS).setValue(txt_(vana.getRange(C_LOOS_TULEMUS).getValue()));
  }
}

// Teeb manustatud xlsx-failist Google'i tabeli (Drive'i kaudu, sinu kontole).
function impordi_(nimi, kaust) {
  var bytes = Utilities.base64Decode(KH_XLSX.join(''));
  var meta = { name: nimi, mimeType: 'application/vnd.google-apps.spreadsheet' };
  if (kaust) meta.parents = [kaust];
  var piir = 'kuuharjutus' + Date.now();
  var pea = '--' + piir + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) +
    '\r\n--' + piir + '\r\nContent-Type: ' + MIME_XLSX + '\r\n\r\n';
  var saba = '\r\n--' + piir + '--';
  var payload = Utilities.newBlob(pea).getBytes().concat(bytes).concat(Utilities.newBlob(saba).getBytes());
  var res = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
    method: 'post', contentType: 'multipart/related; boundary=' + piir, payload: payload,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error('Tabeli loomine ebaõnnestus (' + res.getResponseCode() + '): ' + res.getContentText());
  return SpreadsheetApp.openById(JSON.parse(res.getContentText()).id);
}

function kaust_(ss) {
  try {
    var it = DriveApp.getFileById(ss.getId()).getParents();
    return it.hasNext() ? it.next().getId() : null;
  } catch (err) { return null; }
}

function avalik_() {
  var props = props_(), id = props.getProperty('PUB_ID');
  if (!id) {
    var plan = plaan_(), m = plan ? String(plan.getRange(C_LINK).getValue()).match(/\/d\/([\w-]{20,})/) : null;
    if (m) id = m[1];
  }
  if (!id) return null;
  try {
    if (korda_(function () { return DriveApp.getFileById(id).isTrashed(); })) return null;
    return korda_(function () { return SpreadsheetApp.openById(id); });
  } catch (err) { return null; }
}

function privaatne_() {
  var id = props_().getProperty('PRIV_ID');
  return id ? korda_(function () { return SpreadsheetApp.openById(id); }) : SpreadsheetApp.getActive();
}

function plaan_(priv) {
  if (GRUPP_) {
    if (!GRUPP_.plan) GRUPP_.plan = grupid_(priv).filter(function (x) { return x && grupiNimi_(x) === GRUPP_.nimi; })[0] || null;
    return GRUPP_.plan;
  }
  priv = priv || privaatne_();
  var s = priv.getSheets();
  for (var i = 0; i < s.length; i++) if (onPlaan_(s[i]) && !grupiNimi_(s[i])) return s[i];
  return null;
}

// ================================================================ grupid

// Iga grupp = oma plaani vahekaart privaatses tabelis ja oma ühine tabel. Põhigrupi vahekaart on „Kuuharjutus“ (U1 tühi),
// teise grupi oma näiteks „Kuuharjutus · Swed“ (U1 = grupi nimi). Teise grupi plaan võtab harjutused põhiplaanist (valemid),
// üle kirjutatud lahter jääb grupile omaks. Link, loos, postitused ja skripti mälu (props_) on igal grupil oma.
var GRUPP_ = null;                                           // null = põhigrupp
var POHIGRUPP = 'Algajad ja Kalisteenika grupp';             // põhigrupi nimi reeglites (teises grupis tuleb selle asemele grupi nimi)

// Postituste eelvaate valemid (uus harjutus, nädala seis; eesti ja inglise keeles) elavad plaani vahekaardil, nii et uus tekst
// (Erik 20.10: nädalakiri näitas „7 inimest 100% peal ja 10 vähemalt 80%“, uue kuu teade sai uue sõnastuse) ei jõua olemasolevale
// vahekaardile ise. Kui versioon on vana, võetakse valemid mallist (kopeerimine säilitab valemi igas lokaadis). Käib korra.
function postiValemid_(plan) {
  var props = props_();
  if (props.getProperty('POSTID') === POSTID) return false;
  var priv = plan.getParent(), aj = impordi_(PUB_NAME + ' (ajutine)', null), tmp = null;
  try {
    tmp = aj.getSheetByName(T_PLAN).copyTo(priv);
    var uus = POST0 + 4;                                            // „Eesmärk täis“ (27.10): vanal vahekaardil seda rida pole
    if (!str_(plan.getRange(uus, 3).getValue())) {
      tmp.getRange(uus, 1, 1, 18).copyTo(plan.getRange(uus, 1, 1, 18));
      plan.setRowHeight(uus, tmp.getRowHeight(uus));
      plan.getRange(uus, 5, 1, 6).merge(); plan.getRange(uus, 12, 1, 6).merge();
      plan.getRange(uus, 2).insertCheckboxes().setValue(true);
      tmp.getRange('T23:T24').copyTo(plan.getRange('T23:T24'));
    }
    [POST0, POST0 + 1, POST0 + 2, POST0 + 3, uus].forEach(function (rida) {   // 26.–27.11: ka start ja tulemused (h/min sekundite kuul)
      [5, 12].forEach(function (veerg) {
        tmp.getRange(rida, veerg).copyTo(plan.getRange(rida, veerg), SpreadsheetApp.CopyPasteType.PASTE_FORMULA, false);
      });
    });
  } finally {
    if (tmp) priv.deleteSheet(tmp);
    DriveApp.getFileById(aj.getId()).setTrashed(true);
  }
  props.setProperty('POSTID', POSTID);
  return true;
}

function onPlaan_(sh) { return !!sh && sh.getMaxColumns() >= 21 && sh.getRange('T1').getValue() === VER; }
function grupiNimi_(plan) { return plan ? str_(plan.getRange('U1').getValue()) : ''; }

// Kõik grupid: põhigrupp (tema vahekaart või null, kui seda veel pole) ja teised.
function grupid_(priv) {
  var s = (priv || privaatne_()).getSheets().filter(onPlaan_);
  return [s.filter(function (x) { return !grupiNimi_(x); })[0] || null].concat(s.filter(function (x) { return grupiNimi_(x); }));
}

// Käivitab fn grupi kontekstis (plaani vahekaart, null = põhigrupp, või grupi nimi).
function grupiga_(plan, fn) {
  var vana = GRUPP_, nimi = typeof plan === 'string' ? plan : grupiNimi_(plan);
  GRUPP_ = nimi ? { nimi: nimi, plan: typeof plan === 'string' ? null : plan } : null;
  KUUD_ = null;
  try { return fn(); } finally { GRUPP_ = vana; KUUD_ = null; }
}
function koigile_(priv, fn) { return grupid_(priv).map(function (g) { return grupiga_(g, fn); }); }

// Menüüst: tegevus käib selle grupi kohta, mille vahekaart on lahti (muidu põhigrupp).
function aktiivsele_(fn) {
  var sh = null;
  try { sh = SpreadsheetApp.getActiveSheet(); } catch (err) {}
  return grupiga_(onPlaan_(sh) ? sh : null, fn);
}

function silt_() { return GRUPP_ ? ' · ' + GRUPP_.nimi : ''; }
function pubNimi_() { return GRUPP_ ? 'Kuu harjutus · ' + GRUPP_.nimi + ' | Monthly challenge' : PUB_NAME; }
function grupiTekst_(s) { return GRUPP_ ? String(s).split(POHIGRUPP).join(taisnimi_()) : s; }
// Grupi nimi reeglites („kalisteenikagrupi (Swedpank grupp)“). Kui grupp siin kirjas pole, on see „<nimi> grupp“.
var GRUPI_NIMED = { 'swed': 'Swedpank grupp' };
function taisnimi_() {
  if (!GRUPP_) return POHIGRUPP;
  var n = GRUPP_.nimi;
  return GRUPI_NIMED[n.toLowerCase()] || (/grupp$/i.test(n) ? n : n + ' grupp');
}

// Skripti mälu: teise grupi võtmetel on lõpus @grupp. Ühised võtmed jäävad samaks.
function props_() {
  var p = PropertiesService.getScriptProperties();
  if (!GRUPP_) return p;
  var k = function (x) { return /^(PRIV_ID$|PUB_VER:|GRUPP:|YLEVAADE$)/.test(x) ? x : x + '@' + GRUPP_.nimi; };
  return { getProperty: function (x) { return p.getProperty(k(x)); },
           setProperty: function (x, v) { p.setProperty(k(x), v); return this; },
           deleteProperty: function (x) { p.deleteProperty(k(x)); return this; } };
}

// E-kirja pealkirjas on teise grupi nimi: „Kuu harjutus · Swed: Start“.
// Erik 6.12: kõik ühe päeva kirjad tulevad ühes kirjas. Kiri läheb järjekorda (skripti mälu, võtmed KOOND:…) ja koondSaada_ saadab
// järjekorra kord päevas hommikuse töö lõpus (kell 10). Kohe läheb ainult see, mille Erik ise menüüst tellib (proovikirjad).
var KOOND = true;                                            // false = iga kiri eraldi (vanad testid)
var KOOND_TYKK = 2500;                                       // tähemärki ühes mäluväärtuses (piir on 9 kB)
function kiri_(o, kohe) {
  if (String(o.subject).indexOf('Kuu harjutus' + silt_()) < 0 || !silt_()) o.subject = String(o.subject).replace('Kuu harjutus', 'Kuu harjutus' + silt_());   // pausikirjadel oli nimi juba sees („· Swed · Swed“)
  if (!KOOND || kohe) { MailApp.sendEmail(o); return; }
  var p = PropertiesService.getScriptProperties(), id = 'KOOND:' + Date.now() + '-' + Math.floor(Math.random() * 1e6) + ':';
  var j = JSON.stringify({ to: o.to, subject: o.subject, body: o.body || '', htmlBody: o.htmlBody || '', name: o.name || 'Kuu harjutus', aeg: Date.now() });
  var n = Math.ceil(j.length / KOOND_TYKK), v = {};
  for (var i = 0; i < n; i++) v[id + ('00' + i).slice(-3) + '/' + n] = j.slice(i * KOOND_TYKK, (i + 1) * KOOND_TYKK);
  p.setProperties(v);                                        // ühe kirja tükid korraga: pooleldi kirja ei jää
}

// Järjekorras olevad kirjad, vanim enne. Poolikud (tükk puudu) jäävad välja ja kustuvad 3 päeva pärast.
function koondKirjad_() {
  var p = PropertiesService.getScriptProperties(), koik = p.getProperties(), grupid = {}, vead = [];
  Object.keys(koik).forEach(function (k) {
    var m = /^(KOOND:[^:]+:)(\d{3})\/(\d+)$/.exec(k);
    if (!m) return;
    var g = grupid[m[1]] = grupid[m[1]] || { id: m[1], n: Number(m[3]), osad: {}, votmed: [] };
    g.osad[Number(m[2])] = koik[k]; g.votmed.push(k);
  });
  var kirjad = [];
  Object.keys(grupid).forEach(function (id) {
    var g = grupid[id], j = '';
    for (var i = 0; i < g.n; i++) { if (!(i in g.osad)) { j = null; break; } j += g.osad[i]; }
    var o = null;
    try { o = j === null ? null : JSON.parse(j); } catch (err) { o = null; }
    if (o) { o.votmed = g.votmed; kirjad.push(o); return; }
    var aeg = Number(id.split(':')[1].split('-')[0]) || 0;
    if (Date.now() - aeg > 3 * 86400000) g.votmed.forEach(function (k) { p.deleteProperty(k); });
  });
  return kirjad.sort(function (a, b) { return a.aeg - b.aeg; });
}

// Saadab järjekorra: iga saaja saab ühe kirja. Ainult üks kiri = saadetakse nii nagu ta on. vanus = saada ainult siis, kui vanim on vähemalt nii vana (ms).
function koondSaada_(vanus) {
  if (!KOOND) return 0;
  var p = PropertiesService.getScriptProperties(), kirjad = koondKirjad_();
  if (!kirjad.length || (vanus && Date.now() - kirjad[0].aeg < vanus)) return 0;
  var saajad = {}, jarjekord = [], saadetud = 0;
  kirjad.forEach(function (o) {
    var k = String(o.to).toLowerCase();
    if (!saajad[k]) { saajad[k] = []; jarjekord.push(k); }
    saajad[k].push(o);
  });
  jarjekord.forEach(function (k) {
    var kk = saajad[k];
    try {
      var o = kk.length === 1 ? { to: kk[0].to, subject: kk[0].subject, body: kk[0].body, name: kk[0].name } : koondKiri_(kk);
      if (kk.length === 1 && kk[0].htmlBody) o.htmlBody = kk[0].htmlBody;
      MailApp.sendEmail(o);
    } catch (err) { Logger.log('Koondkiri: ' + err); return; }              // jääb järjekorda, järgmine kord uuesti
    kk.forEach(function (o) { o.votmed.forEach(function (x) { p.deleteProperty(x); }); });
    saadetud++;
  });
  return saadetud;
}

// Pealkirjas on kirjade lühinimed („Kuu harjutus · 6.12: Nädala seis, Swed: Nädala seis, 2 pausile“), sees iga kiri oma pealkirja all.
function koondKiri_(kk) {
  var lyhike = function (s) { return String(s).replace(/^(PROOV · )?Kuu harjutus( · )?/, '$1').replace(/^:\s*/, '').trim() || String(s); };
  var nimed = kk.map(function (o) { return lyhike(o.subject); });
  var paev = Utilities.formatDate(new Date(kk[kk.length - 1].aeg), TZ, 'd.MM');
  var subject = 'Kuu harjutus · ' + paev + ': ' + nimed.join(', ');
  if (subject.length > 230) subject = subject.slice(0, 227) + '…';
  var html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#2B241E;max-width:560px">' +
    '<p>Selles kirjas on ' + kk.length + ' Kuu harjutuse teadet:</p><ol style="margin:0 0 8px 0;padding-left:22px">' +
    nimed.map(function (n) { return '<li>' + html_(n) + '</li>'; }).join('') + '</ol>' +
    kk.map(function (o, i) {
      return '<hr style="border:none;border-top:2px solid #D9CEC0;margin:26px 0 6px">' +
        '<h2 style="font-size:18px;margin:6px 0 8px">' + (i + 1) + '. ' + html_(nimed[i]) + '</h2>' +
        (o.htmlBody || '<div style="white-space:pre-wrap">' + html_(o.body) + '</div>');
    }).join('') + '</div>';
  var body = 'Selles kirjas on ' + kk.length + ' Kuu harjutuse teadet: ' + nimed.join(', ') + '.' +
    kk.map(function (o, i) { return '\n\n\n========== ' + (i + 1) + '. ' + nimed[i] + ' ==========\n\n' + o.body; }).join('');
  return { to: kk[0].to, subject: subject, body: body, htmlBody: html, name: 'Kuu harjutus' };
}

// Menüüst „Lisa uus grupp“: uus plaani vahekaart (harjutused tulevad põhiplaanist) ja Seadista teeb grupile ühise tabeli.
function lisaGrupp() {
  var ui = SpreadsheetApp.getUi(), priv = SpreadsheetApp.getActive();
  GRUPP_ = null;
  var pohi = plaan_(priv);
  if (!pohi) { ui.alert('Vali enne „Kuu harjutus → Seadista“.'); return; }
  var v = ui.prompt('Lisa uus grupp', 'Kirjuta grupi nimi, näiteks Swed. See tuleb ühise tabeli ja vahekaardi nimesse.', ui.ButtonSet.OK_CANCEL);
  if (v.getSelectedButton() !== ui.Button.OK) return;
  var nimi = str_(v.getResponseText()).replace(/['"|@:!]/g, '').replace(/\s+/g, ' ').trim();
  if (!nimi) { ui.alert('Grupi nimi jäi tühjaks.'); return; }
  if (grupid_(priv).some(function (g) { return g && grupiNimi_(g).toLowerCase() === nimi.toLowerCase(); }) || priv.getSheetByName(T_PLAN + ' · ' + nimi)) {
    ui.alert('Grupp „' + nimi + '“ on juba olemas.'); return;
  }
  looGrupp_(priv, pohi, nimi);
  seadista();
}

function looGrupp_(priv, pohi, nimi) {
  var g = pohi.copyTo(priv).setName(T_PLAN + ' · ' + nimi), P = viide_(pohi);
  g.getRange('U1').setValue(nimi);
  g.getRange('A1').setValue('KUUHARJUTUS · ' + nimi + ' · korraldaja vahekaart (ainult sulle)');
  var f = [];
  for (var r = PL0; r < PL0 + PLN; r++) {
    var rida = [];
    for (var c = 3; c <= PL_2X; c++) { var a = P + String.fromCharCode(64 + c) + r; rida.push('=' + a); }
    f.push(rida);
  }
  var ala = g.getRange(PL0, 3, PLN, PL_2X - 2), vorm = ala.getNumberFormats();
  ala.clearNote().setNumberFormat('General').setFormulas(f).setNumberFormats(vorm);   // tulp O on tekst („7, 21“): valem enne, vorming siis tagasi
  g.getRange(C_LINK).setValue('');
  g.getRange(C_EMAIL).setFormula('=' + P + C_EMAIL);
  g.getRange(C_PREVIEW).setFormula('=TODAY()');
  [C_LOOS, C_KUU, C_PROOV].forEach(function (a) { g.getRange(a).setValue(false); });
  [C_LOOS_TULEMUS, C_KUU_TULEMUS, C_PROOV_TULEMUS].forEach(function (a) { g.getRange(a).setValue(''); });
  g.getRange(PL0 - 1, 3).setNote('Harjutused, numbrid ja 2x päevad tulevad vahekaardilt „' + T_PLAN + '“. Kui ' + nimi +
    ' grupil on mõnel kuul midagi teisiti, kirjuta see lahter siin üle. Link, loos, linnukesed ja postitused on sellel vahekaardil ainult ' + nimi + ' grupi omad.');
  g.hideColumns(20, 2);
  priv.setActiveSheet(g);
  priv.moveActiveSheet(priv.getSheets().indexOf(pohi) + 2);
  return g;
}

// Valemid grupi vahekaardil on lihtsad viited põhiplaanile (='Kuuharjutus'!C3). Koma ega semikoolonit neis pole,
// sest Eesti lokaadiga tabelis ei saa skripti kirjutatud komaga valemist aru (#ERROR!). Tühi lahter jääb tühjaks.
function viide_(pohi) { return "'" + pohi.getName().replace(/'/g, "''") + "'!"; }

// v11 kirjutas grupi vahekaardile =IF('Kuuharjutus'!C3="","",…): Eesti lokaadis #ERROR!. Need lahtrid saavad uue valemi,
// üle kirjutatud lahtrid jäävad nagu on. Käivitub Seadista ja öise hoolduse ajal.
function grupiValemid_(g, pohi) {
  var P = viide_(pohi), vana = /^=IF\('(?:[^']|'')*'!\$?([A-Z]+)\$?(\d+)\s*=\s*""\s*[,;]\s*""\s*[,;]/;
  [g.getRange(PL0, 3, PLN, PL_2X - 2), g.getRange(C_EMAIL)].forEach(function (ala) {
    var f = ala.getFormulas(), n = 0, koik = true;
    var uus = f.map(function (row) {
      return row.map(function (x) { var m = x.match(vana); if (m) { n++; return '=' + P + m[1] + m[2]; } koik = false; return x; });
    });
    if (!n) return;
    var vorm = ala.getNumberFormats();
    if (koik) { ala.setNumberFormat('General').setFormulas(uus).setNumberFormats(vorm); return; }
    uus.forEach(function (row, i) {
      row.forEach(function (x, j) {
        if (x !== f[i][j]) ala.getCell(i + 1, j + 1).setNumberFormat('General').setFormula(x).setNumberFormat(vorm[i][j]);
      });
    });
  });
}

// Teise grupi juhendi pealkiri: „ÜKSUSE KUU HARJUTUS ● SWED GRUPP“. Font on nii väike, et pealkiri mahub ühele reale.
function pealkiri_(pub) {
  var g = pub.getSheetByName(T_GUIDE);
  if (!g) return;
  var c = g.getRange('A1'), f = c.getFormula(), n = GRUPP_.nimi.toUpperCase();
  var et = 'ÜKSUSE KUU HARJUTUS', en = 'ÜKSUS MONTHLY CHALLENGE', et2 = et + ' ● ' + n + ' GRUPP', en2 = en + ' ● ' + n + ' GROUP';
  if (f.indexOf('"' + et + '"') < 0 || f.indexOf('"' + en + '"') < 0) return;   // juba tehtud
  c.setFormula(f.split('"' + et + '"').join('"' + et2 + '"').split('"' + en + '"').join('"' + en2 + '"'));
  c.setFontSize(Math.max(11, Math.min(20, Math.floor(20 * 24 / Math.max(et2.length, en2.length)))));
}

// Teise grupi ühine tabel: loob või uuendab, jagab lingiga, paneb lingi grupi plaani ja reeglid oma dokumenti.
function grupiSeadista_(priv, plan) {
  var pohi = grupid_(priv)[0];
  if (pohi) grupiValemid_(plan, pohi);
  var props = props_(), viga = '', pub = avalik_(), uus = !pub;
  try { postiValemid_(plan); } catch (err) { viga = 'Postituste tekste ei saanud uuendada: ' + (err && err.message ? err.message : err); }
  try { auhinnad_(plan); } catch (err) { viga += (viga ? ' ' : '') + 'Auhindade tabelit ei saanud teha: ' + (err && err.message ? err.message : err); }
  if (!pub) {
    pub = impordi_(pubNimi_(), kaust_(priv));
    props.setProperty('PUB_ID', pub.getId());
    props.setProperty('PUB_VER:' + pub.getId(), String(PUB_VER));
  }
  props.setProperty('GRUPP:' + pub.getId(), GRUPP_.nimi);
  tz_(pub);
  if (pub.getName() !== pubNimi_()) pub.rename(pubNimi_());
  var pooleli = false;
  if (uus) props.setProperty('EHITUS:' + pub.getId(), EHITUS);
  else if (!(JATKA && props.getProperty('EHITUS:' + pub.getId()) === EHITUS) && !aegaOn_(AJAPIIR)) pooleli = true;   // järgmine Seadista
  else viga = uuendaPub_(pub);
  var mall = pub.getSheetByName(T_PLAN);
  if (mall) pub.deleteSheet(mall);
  [false, true].forEach(function (v) { pub.createTextFinder(POHIGRUPP).matchFormulaText(v).replaceAllWith(taisnimi_()); });
  pealkiri_(pub);
  var jagatud = true;
  try { DriveApp.getFileById(pub.getId()).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.EDIT); } catch (err) { jagatud = false; }
  plan.getRange(C_LINK).setValue(pub.getUrl());
  lingid_(pub);
  var dok = '';
  try { dok = reeglid_(pub); } catch (err) { viga = 'Reeglite dokumenti ei saanud teha: ' + (err && err.message ? err.message : err); }
  return { nimi: GRUPP_.nimi, pub: pub, jagatud: jagatud, dok: dok, viga: viga, pooleli: pooleli };
}

function tz_(ss) { if (ss.getSpreadsheetTimeZone() !== TZ) ss.setSpreadsheetTimeZone(TZ); }

function vabaNimi_(ss, nimi) {
  if (!ss.getSheetByName(nimi)) return nimi;
  for (var i = 2; ; i++) if (!ss.getSheetByName(nimi + ' ' + i)) return nimi + ' ' + i;
}

// ================================================================ kuupäevad ja tekst

// Kuupäevad on seerianumbrid nagu tabelis (1 = 31.12.1899), et ajavööndid sassi ei läheks.
function serial_(y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5); }
function ymd_(s) { var x = new Date(Date.UTC(1899, 11, 30) + s * 864e5); return [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()]; }
function paevi_(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function jargmine_(y, m) { return m === 12 ? [y + 1, 1] : [y, m + 1]; }
function eelmine_(y, m) { return m === 1 ? [y - 1, 12] : [y, m - 1]; }
function lehenimi_(y, m) { return ET_M[m - 1] + ' | ' + EN_S[m - 1]; }
function tana_() { return toSerial_(new Date()); }
function toSerial_(v) {
  if (v instanceof Date) {
    if (isNaN(v.getTime())) return null;
    var p = Utilities.formatDate(v, TZ, 'yyyy-MM-dd').split('-');
    return serial_(Number(p[0]), Number(p[1]), Number(p[2]));
  }
  if (typeof v === 'number' && isFinite(v)) return Math.floor(v);
  return null;
}
function str_(v) { return v === null || v === undefined ? '' : String(v).trim(); }
function num_(v) { return typeof v === 'number' ? v : Number(String(v).replace(',', '.').trim() || NaN); }
function txt_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
function html_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// ================================================================ automaatne Seadista uue koodi järel
// Eraldi skript „Kuu harjutuse uuendaja“ vahetab selle koodi ise välja. Uus kood märkab, et teda pole veel seadistatud,
// ja käivitab Seadista ise: kui 6 minutist ei piisa, jätkab minuti pärast uuesti, kuni kõik on tehtud (kõige rohkem AUTO_MAX korda).
var AUTO_MAX = 6, AUTO_PAASTIK = 'kuuHarjutusAutoSeadista';
var AUTO_JOOKS = false;                                     // true, kui Seadista käivitas autoSeadista (mitte Erik)

// Erik 8.11: minutipäästik ületas 7.11 korra 6 minuti piiri ja sai kaks korda Google'i serveri vea (iga kord pärast mitut minutit
// ootamist). Tavaliselt kestab ta 4–30 sekundit. Nüüd: (1) kui eelmine minutikäivitus veel käib või Seadista käib, jäävad rasked
// sammud (linnukesed, päästikute kontroll) sel minutil vahele, et käivitused ei kuhjuks samale tabelile; (2) linnukesed ja kiire
// uuendus lõpetavad 4 minuti järel ja ülejäänu tehakse järgmisel minutil; (3) tabeli avamine proovib ajutise serveri vea korral uuesti.
var MINUT_PIIR = 4 * 60 * 1000, MINUT_ALGUS = 0;            // MINUT_ALGUS = 0: mitte minutipäästik, piirangut pole
function minutAegaOn_() { return !MINUT_ALGUS || Date.now() - MINUT_ALGUS < MINUT_PIIR; }
function ajutine_(err) {
  return /server error|Service (Spreadsheets|unavailable|error)|timed out|try again|Internal error|Backend error/i.test(String(err && err.message ? err.message : err));
}
// Käivitab fn; ajutise Google'i vea korral proovib veel kaks korda (1,5 s ja 4 s pausiga), kui aega on.
function korda_(fn) {
  for (var i = 0; ; i++) {
    try { return fn(); } catch (err) {
      if (i >= 2 || !ajutine_(err) || !minutAegaOn_()) throw err;
      Utilities.sleep(i ? 4000 : 1500);
    }
  }
}

// Kiire kontroll iga päästiku alguses. Ei viska kunagi viga.
// Erik 2.12: Google saatis nädalaga 21 tõrkekirja („server error occurred“, minutipäästik kuuHarjutusVersioon). Nüüd on ka skripti
// mälu esimene lugemine try sees: kui Google'i server ei vasta, jääb see minut vahele ja järgmine minut proovib uuesti, viga ei lenda välja.
function versioon(kiire, e) {
  var p0 = null, raske = true;
  if (kiire) {
    MINUT_ALGUS = Date.now();
    try {
      p0 = PropertiesService.getScriptProperties();
      var eelmine = Number(p0.getProperty('MINUT_KAIB')) || 0, sk = Number(p0.getProperty('SEADISTA_KAIB')) || 0;
      raske = !(eelmine && MINUT_ALGUS - eelmine < 6 * 60 * 1000) && !(sk && MINUT_ALGUS - sk < 7 * 60 * 1000);
      if (raske) p0.setProperty('MINUT_KAIB', String(MINUT_ALGUS));
      else Logger.log('Eelmine minutikäivitus või Seadista käib veel: linnukesed ja päästikute kontroll jäävad sel minutil vahele.');
    } catch (err) { Logger.log('Skripti mälu ei vastanud (' + (err && err.message ? err.message : err) + '), proovin järgmisel minutil.'); return; }
  }
  try { versioon1_(kiire, e, raske); }
  catch (err) { Logger.log('Versioon: ' + (err && err.message ? err.message : err)); }
  finally { if (kiire && raske) try { p0.deleteProperty('MINUT_KAIB'); } catch (err) {} }
}
function versioon1_(kiire, e, raske) {
  try { elusta_(kiire, e); } catch (err) { Logger.log('Elustamine: ' + (err && err.message ? err.message : err)); }
  // Erik 4.11: iga minut tehtud päästikute kontroll (avab privaatse tabeli ja loeb kõik vahekaardid) kulutas Gmaili konto
  // päästikute päevalimiidi (90 min) hommikuks ära ja siis ei käivitunud ükski päästik. Nüüd kord tunnis; Seadista ja öö teevad ka.
  if (kiire && raske) try {
    var pk = PropertiesService.getScriptProperties(), pv = Number(pk.getProperty('PAASTIKUD_AEG')) || 0;
    if (Date.now() - pv >= 60 * 60 * 1000) { pk.setProperty('PAASTIKUD_AEG', String(Date.now())); paastikudKorda(); }
  } catch (err) { Logger.log('Päästikud: ' + (err && err.message ? err.message : err)); }
  if (kiire && raske) try { linnukesed_(); } catch (err) { Logger.log('Linnukesed: ' + (err && err.message ? err.message : err)); }
  try {
    var p = PropertiesService.getScriptProperties();
    if (kiire && Date.now() - (Number(p.getProperty('KLOON_OOTEL')) || Date.now()) > 3 * 60 * 1000) kloonOotel();   // ühekordne päästik kadus
    if (!p.getProperty('PRIV_ID') || p.getProperty('SEADISTATUD') === EHITUS) return;
    // Kiire osa tehakse minutipäästikust kord iga uue koodi kohta, ka siis, kui osaleja muudatus märkas koodi enne (2.11: muidu jäi see vahele).
    var vajaKiire = kiire && p.getProperty('KIIRE_TEHTUD') !== EHITUS;
    if (p.getProperty('AUTO_OOTEL') === EHITUS && !vajaKiire) return;
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) return;                          // proovin järgmisel korral
    try {
      if (p.getProperty('AUTO_OOTEL') !== EHITUS) {
        p.setProperty('AUTO_OOTEL', EHITUS);
        p.setProperty('AUTO_KORD', '0');
        autoJargmine_(60 * 1000);
      }
      if (vajaKiire) p.setProperty('KIIRE_TEHTUD', EHITUS);
    } finally { lock.releaseLock(); }
    if (vajaKiire) kiire_();                                 // ilma lukuta nagu enne: ei oota pooleliolevat Seadistat
  } catch (err) { Logger.log('Versiooni kontroll: ' + (err && err.message ? err.message : err)); }
}

// Kohe uue koodi järel (Erik 30.10: 15 minutit on liiga kaua): ainult tekstid ja 2x/eripäevad kõigis gruppides.
// Täis-Seadista (mall, valemid, kaitsed) tuleb minut hiljem nagu enne.
function kiire_() {
  var priv = korda_(function () { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('PRIV_ID')); });
  var jai = 0;
  grupid_(priv).forEach(function (g) {
    if (!g) return;
    if (!minutAegaOn_()) { jai++; return; }
    try {
      grupiga_(g, function () {
        KUUD_ = null;
        var pub = avalik_();
        if (!pub) return;
        try { var pl = plaan_(privaatne_()); autoPaus_(pub, pl, tana_()); } catch (e) { Logger.log('Automaatne paus: ' + e.message); }
        try { pausidOosel_(pub); } catch (e) { Logger.log('Pausid: ' + e.message); }
        try { eesmarkUuesti_(); } catch (e) { Logger.log('Eesmärk täis uuesti: ' + e.message); }
        tekstid_(pub);
        try { epostVeerg_(pub); } catch (e) { Logger.log('E-posti veerg: ' + e.message); }
        lisaVorming_(pub);                                   // enne muud, et üks ebaõnnestunud samm seda ei takistaks
        try { tyhjadVormid_(pub); } catch (e) { Logger.log('Tühjad vormid: ' + e.message); }
        topeltElus_(g);
        try { vanadKuud_(pub); } catch (e) { Logger.log('Vana kuu: ' + e.message); }
        try { loosiLeht_(pub, g); } catch (e) { Logger.log('Loosi vahekaart: ' + e.message); }
        try { loosiViisid_(g, pub); } catch (e) { Logger.log('Loosi viisid: ' + e.message); }
      });
    } catch (err) { Logger.log('Kiire uuendus: ' + (err && err.message ? err.message : err)); }
  });
  KUUD_ = null;
  if (jai) {                                                  // aeg otsas: järgmine minut teeb kiire osa uuesti (kuni Seadista on tehtud)
    Logger.log('Kiire uuendus: ' + jai + ' grupp(i) jäi ajapuudusel järgmisele minutile.');
    PropertiesService.getScriptProperties().deleteProperty('KIIRE_TEHTUD');
  }
}

// Erik 27.11: novembri „Eesmärk täis“ kiri tuli sekundites („38 820 sekundit“). Pärast parandust (tunnid ja minutid) saadab
// hommikune käivitus (kell 10) selle kirja uue tekstiga veel ühe korra, ainult grupile, kellele see oli juba saadetud. Käib korra.
var EESMARK_UUESTI = '2026-11';
function eesmarkUuesti_() {
  var props = props_(), d = ymd_(tana_());
  if (props.getProperty('EESMARK_UUESTI') === EESMARK_UUESTI) return;
  props.setProperty('EESMARK_UUESTI', EESMARK_UUESTI);
  if (d[0] + '-' + d[1] === EESMARK_UUESTI) props.deleteProperty('eesmark:' + EESMARK_UUESTI);
}

function autoJargmine_(ms) {
  ScriptApp.getProjectTriggers().forEach(function (tr) { if (tr.getHandlerFunction() === AUTO_PAASTIK) ScriptApp.deleteTrigger(tr); });
  ScriptApp.newTrigger(AUTO_PAASTIK).timeBased().after(ms).create();
}

function autoSeadista() {
  var p = PropertiesService.getScriptProperties();
  ScriptApp.getProjectTriggers().forEach(function (tr) { if (tr.getHandlerFunction() === AUTO_PAASTIK) ScriptApp.deleteTrigger(tr); });
  if (p.getProperty('SEADISTATUD') === EHITUS && p.getProperty('AUTO_UUESTI') !== EHITUS) { p.deleteProperty('AUTO_OOTEL'); return; }
  var kaib = Number(p.getProperty('SEADISTA_KAIB') || 0);
  if (kaib && Date.now() - kaib < 7 * 60 * 1000) { autoJargmine_(2 * 60 * 1000); return; }   // keegi käivitas Seadista ise, ootan
  var kord = Number(p.getProperty('AUTO_KORD') || 0) + 1;
  p.setProperty('AUTO_KORD', String(kord));
  var viga = '';
  AUTO_JOOKS = true;
  try { viga = seadista() || ''; } catch (err) { viga = String(err && err.message ? err.message : err); }
  finally { AUTO_JOOKS = false; }
  var valmis = p.getProperty('SEADISTATUD') === EHITUS;
  // Erik 2.11: uuendustest kirju ei tule. Õnnestunud uuendusest ei tule midagi; kui mõni samm jäi tegemata, proovib skript
  // vaikselt uuesti (kokku kuni AUTO_MAX korda). Kiri tuleb ainult siis, kui Seadista ei jõudnud ka siis lõpuni ja Erik peab ise käivitama.
  if (valmis && !viga) { p.deleteProperty('AUTO_OOTEL'); p.deleteProperty('AUTO_UUESTI'); return; }
  if (kord < AUTO_MAX) {
    if (valmis) p.setProperty('AUTO_UUESTI', EHITUS);
    autoJargmine_(60 * 1000); return;
  }
  p.deleteProperty('AUTO_UUESTI');                          // AUTO_OOTEL jääb: sama koodiga uuesti ei alustata
  if (valmis) { Logger.log('Automaatne Seadista: ' + viga); return; }      // osa samme jäi tegemata: järgmine kood või käsitsi Seadista teeb need uuesti
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), name: 'Kuu harjutus', subject: 'Kuu harjutus: Seadista jäi pooleli',
    body: 'Skripti uus versioon on sees, aga Seadista ei jõudnud ' + AUTO_MAX + ' korraga lõpuni. ' +
      'Ava oma tabel ja vali „Kuu harjutus → Seadista“.' + (viga ? '\n\nViimane teade: ' + viga : '') });
}

return {
  versioon: versioon, autoSeadista: autoSeadista, paastikudKorda: paastikudKorda, veeb: veeb, veebiLoos: veebiLoos, tuhistaLoos: tuhistaLoos, loosiLingid: loosiLingid,
  menuu: menuu, seadista: seadista, naitaLinki: naitaLinki, looUusKuuleht: looUusKuuleht, uuendaEelvaade: uuendaEelvaade,
  saadaProov: saadaProov, lisaGrupp: lisaGrupp, aktiivsele: aktiivsele_, oine: oine, hommik: hommik, muudatus: muudatus, plaaniMuudatus: plaaniMuudatus, loosiMenuust: loosiMenuust, ylevaade: ylevaade, nimekiri: nimekiri, kloonOotel: kloonOotel, paastikudNaita: paastikudNaita,
  _: function (x) { return eval(x); }                       // ainult testimiseks
};
})();

// ================================================================ menüü ja päästikud (ainult need nimed on väljas)
function kuuHarjutusMenuu() { KuuHarjutus.versioon(); KuuHarjutus.menuu(); }
function kuuHarjutusSeadista() { KuuHarjutus.seadista(); }
function kuuHarjutusLink() { KuuHarjutus.naitaLinki(); }
function kuuHarjutusUusKuuleht() { KuuHarjutus.aktiivsele(KuuHarjutus.looUusKuuleht); }
function kuuHarjutusEelvaade() { KuuHarjutus.aktiivsele(KuuHarjutus.uuendaEelvaade); }
function kuuHarjutusProov() { KuuHarjutus.aktiivsele(KuuHarjutus.saadaProov); }
function kuuHarjutusLisaGrupp() { KuuHarjutus.lisaGrupp(); }
function kuuHarjutusOine() { KuuHarjutus.versioon(); KuuHarjutus.oine(); }
function kuuHarjutusHommik() { KuuHarjutus.versioon(); KuuHarjutus.hommik(); }
function kuuHarjutusMuudatus(e) { KuuHarjutus.versioon(false, e); KuuHarjutus.muudatus(e); }
function kuuHarjutusPlaan(e) { KuuHarjutus.versioon(); KuuHarjutus.plaaniMuudatus(e); }
function doGet() { return KuuHarjutus.veeb(); }                   // veebileht loosiks telefonis (Erik 4.11)
function kuuHarjutusVeebiLoos(g, proov) { return KuuHarjutus.veebiLoos(g, proov); }
function kuuHarjutusLoosiLingid(veeb, ratas) { return KuuHarjutus.loosiLingid(veeb, ratas); }   // editorist: veebilehe ja Loosiratta /exec lingid plaani plokki „Loosi viisid“
function kuuHarjutusTuhistaLoos(g) { return KuuHarjutus.tuhistaLoos(g); }   // editorist: põhigrupp; Swed: kuuHarjutusTuhistaLoos('Swed')
function kuuHarjutusLoos() { KuuHarjutus.aktiivsele(KuuHarjutus.loosiMenuust); }
function kuuHarjutusYlevaade() { KuuHarjutus.ylevaade(); }
function kuuHarjutusNimekiri() { KuuHarjutus.nimekiri(); }
function kuuHarjutusKloon() { KuuHarjutus.kloonOotel(); }
function kuuHarjutusPaastikudNaita() { return KuuHarjutus.paastikudNaita(); }   // editoris: päästikute ülevaade (Erik 4.11)
function kuuHarjutusVersioon() { try { KuuHarjutus.versioon(true); } catch (err) { Logger.log('Versioon: ' + (err && err.message ? err.message : err)); } }   // minutipäästik ei viska kunagi viga (Erik 2.12)
function kuuHarjutusPaastikud() { return KuuHarjutus.paastikudKorda(); }   // „Arhiiv & tähtajad“ öine käivitus kutsub seda (Erik 2.11)
function kuuHarjutusAutoSeadista() { KuuHarjutus.autoSeadista(); }

// ================================================================ uuenduse andmed ja ühise tabeli fail (xlsx, base64)
var KH_PATCH = {
"cells": [
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"MONTHLY CHALLENGE\",\"KUU HARJUTUS\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"ÜKSUS MONTHLY CHALLENGE\",\"ÜKSUSE KUU HARJUTUS\")",
null
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Language\",\"Keel\")",
"Keel / Language",
null
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Tap the cell and pick Eesti to switch back. The whole sheet switches.\",\"Vajuta lahtrile ja vali English. Kogu tabel vahetab keelt.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Tap the cell and pick Eesti to switch back. You can also switch at the top of every tab, the whole sheet switches.\",\"Vajuta lahtrile ja vali English. Keelt saad vahetada ka iga vahekaardi ülaservas, kogu tabel vahetab keelt.\")",
30
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Below your target? Type it anyway. Every rep goes into the group total.\",\"Jäi alla eesmärgi? Kirjuta ikka. Iga kordus läheb ühisesse summasse.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Below your target? Type it anyway. Every rep you do at home goes into the group total we compete for.\",\"Jäid alla eesmärgi? Kirjuta ikka. Iga kodus tehtud kordus läheb ühisesse korduste summasse, mille nimel ka võistleme.\")",
75.19999999999999
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Joker, a day off. You get 2 a month and they count as done.\",\"Jokker ehk vaba päev. Kuus on 2 ja need loevad tehtuks.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Couldn't do it today? Type “J” in the cell. You can use a Joker 2 times a month. Joker days count as done.\",\"Täna ei saanud teha? Kirjuta lahtrisse „J“. 2 korda kuus võid kasutada Jokkerit. Jokkeri päevad loetakse tehtuks.\")",
61.4
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Forgot? You can still fill in yesterday's cell today. Older days are locked.\",\"Unustasid? Eilset lahtrit saad täita veel täna. Vanemaid päevi muuta ei saa.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Forgot to log it? You can still fill in yesterday's cell today. Older days are locked.\",\"Unustasid märkida? Eilset lahtrit saad täita veel täna. Vanemaid päevi muuta ei saa.\")",
61.4
],
[
"Juhend | Guide",
"=IFERROR(IF('Juhend | Guide'!$C$3=\"English\",CHOOSE(MONTH(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW2\")),\"January\",\"February\",\"March\",\"April\",\"May\",\"June\",\"July\",\"August\",\"September\",\"October\",\"November\",\"December\")&\": \"&UPPER(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW9\")),CHOOSE(MONTH(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW2\")),\"Jaanuar\",\"Veebruar\",\"Märts\",\"Aprill\",\"Mai\",\"Juuni\",\"Juuli\",\"August\",\"September\",\"Oktoober\",\"November\",\"Detsember\")&\": \"&UPPER(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW8\"))),\"\")",
"=IFERROR(IF('Juhend | Guide'!$C$3=\"English\",CHOOSE(MONTH(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW2\")),\"January\",\"February\",\"March\",\"April\",\"May\",\"June\",\"July\",\"August\",\"September\",\"October\",\"November\",\"December\")&\" exercise: \"&UPPER(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW9\")),CHOOSE(MONTH(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW2\")),\"Jaanuari\",\"Veebruari\",\"Märtsi\",\"Aprilli\",\"Mai\",\"Juuni\",\"Juuli\",\"Augusti\",\"Septembri\",\"Oktoobri\",\"Novembri\",\"Detsembri\")&\" harjutus: \"&UPPER(INDIRECT(\"'\"&'Autahvel | Fame'!$AB$4&\"'!AW8\"))),\"\")",
null
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Pick it in the LEVEL column of the month tab. You can change it during your first week. All levels count the same.\",\"Taseme valid kuulehel veerus TASE. Muuta saad oma esimese nädala jooksul. Kõik tasemed loevad võrdselt.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"You can pick and change your level during the first 7 days from the start of the month or from when you joined. Then it's locked until the month ends. If you don't pick one, your level is Base. Try a harder level next month. All levels count the same.\",\"Taset saad valida ja muuta esimese 7 päeva jooksul kuu algusest või oma liitumisest. Siis on tase kuu lõpuni lukus. Kui sa taset ei vali, on sinu tase Põhi. Raskemat taset saad proovida järgmisel kuul. Kõiki tasemeid loeme võrdsena.\")",
80.52
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Badges: ✅ Finisher (80%), 🥇 Iron (100%), 🏆 Perfect (every day, no joker or H), 🔁 Comeback (missed 3+ days in a row but still finished), 💥 Volume champ (most reps above your daily target). All on the Fame tab.\",\"Embleemid: ✅ Läbitud (80%), 🥇 Raudne (100%), 🏆 Täiuslik (iga päev, ilma jokkeri ja H-ta), 🔁 Tagasitulek (vahele jäi 3+ päeva järjest, aga kuu sai ikka läbitud), 💥 Mahukuningas (kõige rohkem kordusi üle oma päeva eesmärgi). Kõik on vahekaardil Autahvel.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Badges:\n✅ Finisher: 80% of days done\n🥇 Iron: 100%\n🏆 Perfect: every day, no joker or H\n🔁 Comeback: missed 3+ days in a row but still finished\n💥 Volume champ: highest average EXTRA, i.e. most above your target per day on average\nA badge needs at least 10 counted days in the month. All badge winners are shown on the Fame tab.\",\"Embleemid:\n✅ Läbitud: 80% päevadest tehtud\n🥇 Raudne: 100%\n🏆 Täiuslik: iga päev, ilma jokkeri ja H-ta\n🔁 Tagasitulek: vahele jäi 3+ päeva järjest, aga kuu sai ikka läbitud\n💥 Mahukuningas: kõige suurem keskmine LISA ehk keskmiselt päevas kõige rohkem üle oma eesmärgi\nEmbleemi saab, kui kuus on vähemalt 10 arvestatud päeva. Kõik embleemide võitjad on näha vahekaardil „Autahvel“.\")",
185.6
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Badges: ✅ Finisher (80%), 🥇 Iron (100%), 🏆 Perfect (every day, no joker or H), 🔁 Comeback, 💥 Volume champ. All on the Fame tab.\",\"Embleemid: ✅ Läbitud (80%), 🥇 Raudne (100%), 🏆 Täiuslik (iga päev, ilma jokkeri ja H-ta), 🔁 Tagasitulek, 💥 Mahukuningas. Kõik on lehel Autahvel.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Badges:\n✅ Finisher: 80% of days done\n🥇 Iron: 100%\n🏆 Perfect: every day, no joker or H\n🔁 Comeback: missed 3+ days in a row but still finished\n💥 Volume champ: highest average EXTRA, i.e. most above your target per day on average\nA badge needs at least 10 counted days in the month. All badge winners are shown on the Fame tab.\",\"Embleemid:\n✅ Läbitud: 80% päevadest tehtud\n🥇 Raudne: 100%\n🏆 Täiuslik: iga päev, ilma jokkeri ja H-ta\n🔁 Tagasitulek: vahele jäi 3+ päeva järjest, aga kuu sai ikka läbitud\n💥 Mahukuningas: kõige suurem keskmine LISA ehk keskmiselt päevas kõige rohkem üle oma eesmärgi\nEmbleemi saab, kui kuus on vähemalt 10 arvestatud päeva. Kõik embleemide võitjad on näha vahekaardil „Autahvel“.\")",
185.6
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Every day you reach your target is one raffle ticket. Jokers and H give no ticket, and your % or level doesn't matter in the draw. See your tickets in the TICKETS column. We draw at the last training of the month.\",\"Iga päev, mil jõuad oma eesmärgini, on üks loosipilet. Jokker ja H pileteid ei anna, protsent ja tase loosis ei loe. Oma pileteid näed kuu vahekaardi tulbas PILETID. Loosime kuu viimases trennis.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"For every day you reach your target you get 1 raffle ticket. Joker and sick days give no ticket, but they don't lower your monthly %. See your tickets in the TICKETS column of the month tab. At the start of every month we draw prizes for the tickets!\",\"Iga trennipäeva eest, mil jõuad oma eesmärgini, saad 1 loosipileti. Jokkeri ja haiguspäeva eest piletit ei saa, aga kuu protsenti need ei vähenda. Oma pileteid näed kuu vahekaardi tulbas PILETID. Iga kuu alguses loosime piletite eest välja auhindu!\")",
116.6
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Every done day is one raffle ticket. We draw at the last training of the month.\",\"Iga tehtud päev on üks loosipilet. Loosime kuu viimases trennis.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"For every day you reach your target you get 1 raffle ticket. Joker and sick days give no ticket, but they don't lower your monthly %. See your tickets in the TICKETS column of the month tab. At the start of every month we draw prizes for the tickets!\",\"Iga trennipäeva eest, mil jõuad oma eesmärgini, saad 1 loosipileti. Jokkeri ja haiguspäeva eest piletit ei saa, aga kuu protsenti need ei vähenda. Oma pileteid näed kuu vahekaardi tulbas PILETID. Iga kuu alguses loosime piletite eest välja auhindu!\")",
116.6
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"If a day shows 2x and you do double your target that day, you get an extra ticket.\",\"Kui päeva kohal on 2x ja teed sel päeval kaks korda oma eesmärgi, saad lisapileti.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"If the organiser marks a day with 2x and you do double your target that day, you get an extra ticket.\",\"Kui korraldaja määrab trennipäeva kohale 2x ja teed sel päeval kaks korda oma eesmärgi, saad lisapileti.\")",
61.4
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"PAUSE\",\"PAUS\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"PAUSE AND LEAVING\",\"PAUS JA LAHKUMINE\")",
null
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Can't join next month? On the Roster tab pick “Paus · Pause” next to your name. When you're back, pick “Osalen · In” there. Don't delete your name.\",\"Järgmisel kuul ei saa osaleda? Vali lehel Nimekiri oma nime kõrval „Paus“. Tagasi tulles vali seal „Osalen“. Oma nime ära kustuta.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Can't join next month? On the Roster tab pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”, then “Kinnitan eemaldamise · Confirm removal”: your name and results are deleted from every tab.\",\"Järgmisel kuul ei saa osaleda? Vali vahekaardil „Nimekiri“ oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“ ja kinnituseks „Kinnitan eemaldamise“: sinu nimi ja tulemused kustuvad igalt vahekaardilt.\")",
104.6
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Can't join next month? On the Roster tab pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”, then “Kinnitan eemaldamise · Confirm removal”: your name and results are deleted from every tab.\",\"Järgmisel kuul ei saa osaleda? Vali lehel „Nimekiri“ oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“ ja kinnituseks „Kinnitan eemaldamise“: sinu nimi ja tulemused kustuvad igalt lehelt.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Can't join next month? On the Roster tab pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”, then “Kinnitan eemaldamise · Confirm removal”: your name and results are deleted from every tab.\",\"Järgmisel kuul ei saa osaleda? Vali vahekaardil „Nimekiri“ oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“ ja kinnituseks „Kinnitan eemaldamise“: sinu nimi ja tulemused kustuvad igalt vahekaardilt.\")",
104.6
],
[
"Nimekiri | Roster",
"=IF('Juhend | Guide'!$C$3=\"English\",\"ROSTER\",\"NIMEKIRI\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"PARTICIPANTS\",\"OSALEJATE NIMEKIRI\")",
null
],
[
"Nimekiri | Roster",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. That name and all its results are then deleted from every tab and the names below move up. Picked it by mistake? Pick “Osalen · In” again.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Siis kustuvad see nimi ja kõik selle tulemused igalt vahekaardilt ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow) and your email in the EMAIL column next to it. Your name then appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane) ja selle kõrvale tulpa E-POST oma e-post. Siis ilmub nimi ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
78
],
[
"Nimekiri | Roster",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Can't join next month? Pick “Paus · Pause” next to your name. When you're back, pick “Osalen · In”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuulehele. Järgmisel kuul ei saa osaleda? Vali oma nime kõrval „Paus“. Tagasi tulles vali „Osalen“.\")",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow) and your email in the EMAIL column next to it. Your name then appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane) ja selle kõrvale tulpa E-POST oma e-post. Siis ilmub nimi ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
78
],
[
"Nimekiri | Roster",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. That name and all its results are then deleted from every tab and the names below move up. Picked it by mistake? Pick “Osalen · In” again.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Siis kustuvad see nimi ja kõik selle tulemused igalt lehelt ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuulehele. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow) and your email in the EMAIL column next to it. Your name then appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane) ja selle kõrvale tulpa E-POST oma e-post. Siis ilmub nimi ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
78
],
[
"Nimekiri | Roster",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow) and your email in the EMAIL column next to it. Your name then appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane) ja selle kõrvale tulpa E-POST oma e-post. Siis ilmub nimi ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
78
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Group progress and leaderboard. Everything updates by itself.\",\"Grupi seis ja edetabel. Kõik uueneb ise.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Group progress and leaderboard. All numbers update by themselves.\",\"Siin näed grupi seisu ja edetabelit. Kõik numbrid uuenevad ise.\")",
null
],
[
"Ülevaade | Board",
"=IFERROR(COUNTIF(INDIRECT(\"'\"&$K$4&\"'!AO5:AO104\"),\"?*\"),0)",
"=IFERROR(COUNTIFS(INDIRECT(\"'\"&$K$4&\"'!AK5:AK104\"),\"<1\",INDIRECT(\"'\"&$K$4&\"'!AO5:AO104\"),\"?*\"),0)",
null
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"FINISHED 80%+\",\"LÄBINUD 80%+\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"80%+\",\"80%+\")",
null
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Order: completion, then done days, then extra reps.\",\"Järjestus: täitmine, siis tehtud päevad, siis lisakordused.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"The athletes ranked highest are those who achieved their set goals on the highest percentage of the days they participated in (column COMPLETION %).\n\nIf two or more athletes have the same COMPLETION %, those who completed more days overall are ranked higher (column DONE).\n\nIf the number of completed days is also equal, those who exceeded their targets by a greater margin are ranked higher. The more they exceeded their targets, the higher their ranking.\",\"Eespool on need atleedid, kes saavutasid oma eesmärgi suuremal osal päevadest, mil nad tegid kaasa (tulp TULEMUS %).\n\nKui TULEMUS % tulp on võrdne, on eespool osalejad, kes on kokku läbinud rohkem treeningpäevi (tulp TEHTUD).\n\nKui ka läbitud päevade arv on võrdne, on eespool atleedid, kes ületasid oma seatud eesmärki rohkem. Mida suurem oli eesmärgi ületamine, seda kõrgem on koht pingereas.\")",
110
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Higher result ranks first. With equal results, more days at your target ranks first. If that's equal too, more reps above your target decide.\",\"Eespool on see, kelle tulemus on kõrgem. Võrdse tulemuse korral on eespool see, kes on rohkem päevi oma eesmärgini jõudnud. Kui ka need on võrdsed, otsustab see, kes on teinud rohkem kordusi üle oma eesmärgi.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"The athletes ranked highest are those who achieved their set goals on the highest percentage of the days they participated in (column COMPLETION %).\n\nIf two or more athletes have the same COMPLETION %, those who completed more days overall are ranked higher (column DONE).\n\nIf the number of completed days is also equal, those who exceeded their targets by a greater margin are ranked higher. The more they exceeded their targets, the higher their ranking.\",\"Eespool on need atleedid, kes saavutasid oma eesmärgi suuremal osal päevadest, mil nad tegid kaasa (tulp TULEMUS %).\n\nKui TULEMUS % tulp on võrdne, on eespool osalejad, kes on kokku läbinud rohkem treeningpäevi (tulp TEHTUD).\n\nKui ka läbitud päevade arv on võrdne, on eespool atleedid, kes ületasid oma seatud eesmärki rohkem. Mida suurem oli eesmärgi ületamine, seda kõrgem on koht pingereas.\")",
110
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Ahead are those who reached their target on a bigger share of the days they took part (COMPLETION %). If that % is equal, more days done in total ranks first. If that's equal too, whoever went more above their own target ranks first.\",\"Eespool on need osalejad, kes jõudsid suuremal osal oma osalemise päevadest oma eesmärgini (TULEMUS %). Kui see protsent on võrdne, on eespool see, kellel on kokku rohkem tehtud päevi. Kui ka need on võrdsed, on eespool see, kes tegi oma eesmärgist rohkem üle: mida rohkem üle, seda eespool.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"The athletes ranked highest are those who achieved their set goals on the highest percentage of the days they participated in (column COMPLETION %).\n\nIf two or more athletes have the same COMPLETION %, those who completed more days overall are ranked higher (column DONE).\n\nIf the number of completed days is also equal, those who exceeded their targets by a greater margin are ranked higher. The more they exceeded their targets, the higher their ranking.\",\"Eespool on need atleedid, kes saavutasid oma eesmärgi suuremal osal päevadest, mil nad tegid kaasa (tulp TULEMUS %).\n\nKui TULEMUS % tulp on võrdne, on eespool osalejad, kes on kokku läbinud rohkem treeningpäevi (tulp TEHTUD).\n\nKui ka läbitud päevade arv on võrdne, on eespool atleedid, kes ületasid oma seatud eesmärki rohkem. Mida suurem oli eesmärgi ületamine, seda kõrgem on koht pingereas.\")",
110
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Ahead are the athletes who reached their target on more of the days they took part (COMPLETION %). If that is equal, those with more done days overall rank ahead. If that's equal too, those who went more above their target rank ahead: the more above, the higher.\",\"Eespool on need atleedid, kes jõudsid rohkem nendest päevadest, kus nad osa võtsid, oma seatud eesmärgini (TULEMUS %). Kui see on võrdne, jäävad eespoole need, kellel on üldse rohkem tehtud päevi. Kui ka need on võrdsed, jäävad eespoole need, kes tegid oma eesmärgist rohkem üle: mida rohkem üle, seda eespool.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"The athletes ranked highest are those who achieved their set goals on the highest percentage of the days they participated in (column COMPLETION %).\n\nIf two or more athletes have the same COMPLETION %, those who completed more days overall are ranked higher (column DONE).\n\nIf the number of completed days is also equal, those who exceeded their targets by a greater margin are ranked higher. The more they exceeded their targets, the higher their ranking.\",\"Eespool on need atleedid, kes saavutasid oma eesmärgi suuremal osal päevadest, mil nad tegid kaasa (tulp TULEMUS %).\n\nKui TULEMUS % tulp on võrdne, on eespool osalejad, kes on kokku läbinud rohkem treeningpäevi (tulp TEHTUD).\n\nKui ka läbitud päevade arv on võrdne, on eespool atleedid, kes ületasid oma seatud eesmärki rohkem. Mida suurem oli eesmärgi ületamine, seda kõrgem on koht pingereas.\")",
110
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Above are the athletes who achieved their goals on more of the days they participated (COMPLETION %). If that is equal, those with more done days overall rank ahead. If that's equal too, those who went more above their target rank ahead: the more above, the higher.\",\"Eespool on need atleedid, kes jõudsid rohkem nendest päevadest, kus nad osa võtsid, oma seatud eesmärgini (TULEMUS %). Kui see on võrdne, jäävad eespoole need, kellel on üldse rohkem tehtud päevi. Kui ka need on võrdsed, jäävad eespoole need, kes tegid oma eesmärgist rohkem üle: mida rohkem üle, seda eespool.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"The athletes ranked highest are those who achieved their set goals on the highest percentage of the days they participated in (column COMPLETION %).\n\nIf two or more athletes have the same COMPLETION %, those who completed more days overall are ranked higher (column DONE).\n\nIf the number of completed days is also equal, those who exceeded their targets by a greater margin are ranked higher. The more they exceeded their targets, the higher their ranking.\",\"Eespool on need atleedid, kes saavutasid oma eesmärgi suuremal osal päevadest, mil nad tegid kaasa (tulp TULEMUS %).\n\nKui TULEMUS % tulp on võrdne, on eespool osalejad, kes on kokku läbinud rohkem treeningpäevi (tulp TEHTUD).\n\nKui ka läbitud päevade arv on võrdne, on eespool atleedid, kes ületasid oma seatud eesmärki rohkem. Mida suurem oli eesmärgi ületamine, seda kõrgem on koht pingereas.\")",
110
],
[
"*kuu*",
"=IF('Juhend | Guide'!$C$3=\"English\",\"PAIR\",\"PAAR\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"TEAM\",\"TIIM\")",
null
],
[
"*kuu*",
"=IF('Juhend | Guide'!$C$3=\"English\",\"name or LOOKING\",\"nimi või OTSIN\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"team or LOOKING\",\"tiim või OTSIN\")",
null
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"LOOKING FOR A PARTNER\",\"OTSIVAD PAARILIST\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"LOOKING FOR A TEAM\",\"OTSIVAD TIIMI\")",
null
],
[
"Autahvel | Fame",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Fills in by itself when a month ends. The organiser adds the raffle winners.\",\"Täitub ise, kui kuu on läbi. Loosivõitjad kirjutab korraldaja.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Fills in by itself when a month ends. Raffle winners appear here after the draw.\",\"Täitub ise, kui kuu on läbi. Loosivõitjad tulevad siia ise pärast loosi.\")",
null
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Tap the cell and pick Eesti to switch back. You can also switch at the top of every tab, the whole sheet switches.\",\"Vajuta lahtrile ja vali English. Keelt saad vahetada ka iga lehe ülaservas, kogu tabel vahetab keelt.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Tap the cell and pick Eesti to switch back. You can also switch at the top of every tab, the whole sheet switches.\",\"Vajuta lahtrile ja vali English. Keelt saad vahetada ka iga vahekaardi ülaservas, kogu tabel vahetab keelt.\")",
30.0
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Add your name and email on the Roster tab\",\"Kirjuta oma nimi ja e-post lehele „Nimekiri“\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Add your name and email on the Roster tab\",\"Kirjuta oma nimi ja e-post vahekaardile „Nimekiri“\")",
36.36
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"In the first empty row (it's yellow), type your name, and your email in the EMAIL column. You only do this once: your name appears on every month tab by itself.\",\"Kirjuta esimesse vabasse ritta (see on kollane) oma nimi ja veergu E-POST oma e-post. Seda teed ainult üks kord: sinu nimi ilmub ise igale kuulehele.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"In the first empty row (it's yellow), type your name, and your email in the EMAIL column. You only do this once: your name appears on every month tab by itself.\",\"Kirjuta esimesse vabasse ritta (see on kollane) oma nimi ja tulpa E-POST oma e-post. Seda teed ainult üks kord: sinu nimi ilmub ise igale kuu vahekaardile.\")",
61.2
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Open the month tab and pick your level\",\"Ava kuu leht ja vali oma tase\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Open the month tab and pick your level\",\"Ava kuu vahekaart ja vali oma tase\")",
21.18
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Find your name and pick what suits you in the LEVEL column. The level descriptions are below.\",\"Leia oma nimi ja vali veerus TASE, mis sulle sobib. Tasemete kirjeldused on allpool.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Find your name and pick what suits you in the LEVEL column. The level descriptions are below.\",\"Leia oma nimi ja vali tulbas TASE, mis sulle sobib. Tasemete kirjeldused on allpool.\")",
47.4
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Pick this if you want a real challenge.\",\"Vali, kui tahad endale päris väljakutset.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Pick this if you want a real challenge.\",\"Vali, kui tahad endale suurt väljakutset.\")",
33.8
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Done at least 80% of your days? You've finished the month. See your % in the COMPLETION column of the month tab.\",\"Kui said vähemalt 80% päevadest tehtud, oled kuu läbinud. Oma protsenti näed kuulehe veerus TÄITMINE.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Done at least 80% of your days? You've finished the month. See your % in the COMPLETION column of the month tab.\",\"Kui said vähemalt 80% päevadest tehtud, oled kuu läbinud. Oma protsenti näed kuu vahekaardi tulbas TULEMUS.\")",
61.4
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"For every day you reach your target you get 1 raffle ticket. Joker and sick days give no ticket, but they don't lower your monthly %. See your tickets in the TICKETS column of the month tab. At the start of every month we draw prizes for the tickets!\",\"Iga trennipäeva eest, mil jõuad oma eesmärgini, saad 1 loosipileti. Jokkeri ja haiguspäeva eest piletit ei saa, aga kuu protsenti need ei vähenda. Oma pileteid näed kuulehe veerus PILETID. Iga kuu alguses loosime piletite eest välja auhindu!\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"For every day you reach your target you get 1 raffle ticket. Joker and sick days give no ticket, but they don't lower your monthly %. See your tickets in the TICKETS column of the month tab. At the start of every month we draw prizes for the tickets!\",\"Iga trennipäeva eest, mil jõuad oma eesmärgini, saad 1 loosipileti. Jokkeri ja haiguspäeva eest piletit ei saa, aga kuu protsenti need ei vähenda. Oma pileteid näed kuu vahekaardi tulbas PILETID. Iga kuu alguses loosime piletite eest välja auhindu!\")",
116.6
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Find a partner or even a trio and make a team (2–3 people). Each of you types the team name (for example Bears) in the TEAM column on the month tab, next to your own name. No team? Type LOOKING.\",\"Leia paariline või suisa kolmik ja looge tiim (2–3 inimest). Kirjutage tiimi nimi (näiteks Karud) kuu vahekaardil veergu TIIM, igaüks oma nime taha. Tiimi pole? Kirjuta OTSIN.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Find a partner or even a trio and make a team (2–3 people). Each of you types the team name (for example Bears) in the TEAM column on the month tab, next to your own name. No team? Type LOOKING.\",\"Leia paariline või suisa kolmik ja looge tiim (2–3 inimest). Kirjutage tiimi nimi (näiteks Karud) kuu vahekaardil tulpa TIIM, igaüks oma nime taha. Tiimi pole? Kirjuta OTSIN.\")",
89.0
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Everyone's reps go into one pot. See the progress on the Board tab.\",\"Kõigi kordused lähevad ühte potti. Seisu näed lehel „Ülevaade“.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Everyone's reps go into one pot. See the progress on the Board tab.\",\"Kõigi kordused lähevad ühte potti. Seisu näed vahekaardil „Ülevaade“.\")",
47.59999999999999
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Can't join next month? On the Roster tab pick “Paus · Pause” next to your name. You finish the current month as usual. At the start of the new month your name moves to the end of the list. When you're back, pick “Osalen · In” there. Don't delete your name.\",\"Järgmisel kuul ei saa osaleda? Vali lehel „Nimekiri“ oma nime kõrval „Paus“. Käimasoleva kuu teed lõpuni nagu tavaliselt. Uue kuu alguses liigub sinu nimi nimekirja lõppu. Tagasi tulles vali seal „Osalen“. Oma nime ära kustuta.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Can't join next month? On the Roster tab pick “Paus · Pause” next to your name. You finish the current month as usual. At the start of the new month your name moves to the end of the list. When you're back, pick “Osalen · In” there. Don't delete your name.\",\"Järgmisel kuul ei saa osaleda? Vali vahekaardil „Nimekiri“ oma nime kõrval „Paus“. Käimasoleva kuu teed lõpuni nagu tavaliselt. Uue kuu alguses liigub sinu nimi nimekirja lõppu. Tagasi tulles vali seal „Osalen“. Oma nime ära kustuta.\")",
116.6
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"TABS\",\"LEHED\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"TABS\",\"VAHEKAARDID\")",
28.0
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Month\",\"Kuuleht\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Month\",\"Kuu vahekaart\")",
116.6
],
[
"Nimekiri | Roster",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow) and your email in the EMAIL column next to it. Your name then appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane) ja selle kõrvale veergu E-POST oma e-post. Siis ilmub nimi ise igale kuulehele. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow) and your email in the EMAIL column next to it. Your name then appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane) ja selle kõrvale tulpa E-POST oma e-post. Siis ilmub nimi ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
null
],
[
"*kuu*",
"=IF('Juhend | Guide'!$C$3=\"English\",\"COMPLETION\",\"TÄITMINE\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"COMPLETION\",\"TULEMUS\")",
null
],
[
"Ülevaade | Board",
"=IF('Juhend | Guide'!$C$3=\"English\",\"COMPLETION\",\"TÄITMINE\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"COMPLETION\",\"TULEMUS\")",
null
],
[
"Reeglid | Rules",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Pick the level that suits you in the LEVEL column of the month tab.\",\"Vali endale sobiv tase kuu vahekaardi veerus TASE.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Pick the level that suits you in the LEVEL column of the month tab.\",\"Vali endale sobiv tase kuu vahekaardi tulbas TASE.\")",
null
],
[
"Reeglid | Rules",
"=IF('Juhend | Guide'!$C$3=\"English\",\"You finish the month if you completed at least 80% of your days. See your % in the COMPLETION column. Joker days count as done, H and X days are left out. To get a badge you need at least 10 counted days in the month.\",\"Kuu on läbitud, kui oled teinud vähemalt 80% päevadest. Oma protsenti näed kuu vahekaardi veerus TULEMUS. Jokkeriga päev loeb tehtuks, H- ja X-päevi ei arvestata. Embleemi saamiseks peab sul kuus olema vähemalt 10 arvestatud päeva.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"You finish the month if you completed at least 80% of your days. See your % in the COMPLETION column. Joker days count as done, H and X days are left out. To get a badge you need at least 10 counted days in the month.\",\"Kuu on läbitud, kui oled teinud vähemalt 80% päevadest. Oma protsenti näed kuu vahekaardi tulbas TULEMUS. Jokkeriga päev loeb tehtuks, H- ja X-päevi ei arvestata. Embleemi saamiseks peab sul kuus olema vähemalt 10 arvestatud päeva.\")",
null
],
[
"Reeglid | Rules",
"=IF('Juhend | Guide'!$C$3=\"English\",\"For every day you reach your target you get 1 raffle ticket. Joker and sick days give no ticket, but they don't lower your monthly %. You get extra tickets on a double day (7.3) and with your team (8.4). See your tickets in the TICKETS column. The more tickets, the better your chance to win. Only the number of tickets counts, your level doesn't change your chance. The organiser draws the prizes at the first training of the new month, when all of the month's tickets are in. Everyone with at least one ticket is in the draw, the organiser isn't. The prize's value doesn't change your chance: each winner gets a random prize. One prize per person per month. Winners appear under the chart on the “Ülevaade | Board” tab and on the “Autahvel | Fame” tab.\",\"Iga trennipäeva eest, mil jõuad oma eesmärgini, saad 1 loosipileti. Jokkeri ja haiguspäeva eest piletit ei saa, aga kuu protsenti need ei vähenda. Lisapileteid saad topeltpäeval (7.3) ja tiimiga (8.4). Oma pileteid näed kuu vahekaardi veerus PILETID. Mida rohkem pileteid, seda suurem on võimalus auhind võita. Loosis loeb ainult piletite arv, sinu tase võiduvõimalust ei mõjuta. Korraldaja loosib auhinnad välja uue kuu esimeses trennis, kui kõik kuu piletid on koos. Loosis on kõik, kellel on vähemalt üks pilet, korraldaja ise loosis ei osale. Auhinna väärtus võiduvõimalust ei mõjuta, sest kes võidab, saab auhinna juhuslikult. Üks inimene saab kuus võita ühe auhinna. Võitjad ilmuvad vahekaardile „Ülevaade“ graafiku alla ja vahekaardile „Autahvel“.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"For every day you reach your target you get 1 raffle ticket. Joker and sick days give no ticket, but they don't lower your monthly %. You get extra tickets on a double day (7.3) and with your team (8.4). See your tickets in the TICKETS column. The more tickets, the better your chance to win. Only the number of tickets counts, your level doesn't change your chance. The organiser draws the prizes at the first training of the new month, when all of the month's tickets are in. Everyone with at least one ticket is in the draw, the organiser isn't. The prize's value doesn't change your chance: each winner gets a random prize. One prize per person per month. Winners appear under the chart on the “Ülevaade | Board” tab and on the “Autahvel | Fame” tab.\",\"Iga trennipäeva eest, mil jõuad oma eesmärgini, saad 1 loosipileti. Jokkeri ja haiguspäeva eest piletit ei saa, aga kuu protsenti need ei vähenda. Lisapileteid saad topeltpäeval (7.3) ja tiimiga (8.4). Oma pileteid näed kuu vahekaardi tulbas PILETID. Mida rohkem pileteid, seda suurem on võimalus auhind võita. Loosis loeb ainult piletite arv, sinu tase võiduvõimalust ei mõjuta. Korraldaja loosib auhinnad välja uue kuu esimeses trennis, kui kõik kuu piletid on koos. Loosis on kõik, kellel on vähemalt üks pilet, korraldaja ise loosis ei osale. Auhinna väärtus võiduvõimalust ei mõjuta, sest kes võidab, saab auhinna juhuslikult. Üks inimene saab kuus võita ühe auhinna. Võitjad ilmuvad vahekaardile „Ülevaade“ graafiku alla ja vahekaardile „Autahvel“.\")",
null
],
[
"Reeglid | Rules",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Skipping next month? On the “Nimekiri | Roster” tab pick “Paus · Pause” in the NEXT MONTH column next to your name. You finish the current month as usual, your row won't appear on the new month and your name moves to the end of the list when the new month starts. When you're back, pick “Osalen · In” there and your row comes right back. Don't delete your name.\",\"Kui sa järgmisel kuul kaasa ei tee, vali vahekaardil „Nimekiri“ oma nime kõrval veerus JÄRGMISEL KUUL „Paus“. Käimasoleva kuu teed lõpuni nagu tavaliselt, uuel kuul sinu rida ei ilmu ja uue kuu alguses liigub su nimi nimekirja lõppu. Tagasi tulles vali samas kohas „Osalen“ ja sinu rida ilmub kohe tagasi. Oma nime ära kustuta.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Skipping next month? On the “Nimekiri | Roster” tab pick “Paus · Pause” in the NEXT MONTH column next to your name. You finish the current month as usual, your row won't appear on the new month and your name moves to the end of the list when the new month starts. When you're back, pick “Osalen · In” there and your row comes right back. Don't delete your name.\",\"Kui sa järgmisel kuul kaasa ei tee, vali vahekaardil „Nimekiri“ oma nime kõrval tulbas JÄRGMISEL KUUL „Paus“. Käimasoleva kuu teed lõpuni nagu tavaliselt, uuel kuul sinu rida ei ilmu ja uue kuu alguses liigub su nimi nimekirja lõppu. Tagasi tulles vali samas kohas „Osalen“ ja sinu rida ilmub kohe tagasi. Oma nime ära kustuta.\")",
null
],
[
"Reeglid | Rules",
"=IF('Juhend | Guide'!$C$3=\"English\",\"If you're leaving for good, pick “Eemalda · Remove” in the same column and confirm with “Kinnitan eemaldamise · Confirm removal”. The next night your name and this month's results are deleted and the names below move up. In finished months the numbers stay under the name “Endine osaleja” (former member). Until that night you can still pick “Osalen · In”; after that it can't be undone.\",\"Kui lõpetad päriselt, vali samas veerus „Eemalda“ ja kinnituseks „Kinnitan eemaldamise“. Järgmisel ööl kustuvad sinu nimi ja käimasoleva kuu tulemused ning järgmised nimed nihkuvad ülespoole. Lõppenud kuudes jäävad numbrid alles nime „Endine osaleja“ all. Kuni ööni saad veel „Osalen“ valida, hiljem seda tagasi võtta ei saa.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"If you're leaving for good, pick “Eemalda · Remove” in the same column and confirm with “Kinnitan eemaldamise · Confirm removal”. The next night your name and this month's results are deleted and the names below move up. In finished months the numbers stay under the name “Endine osaleja” (former member). Until that night you can still pick “Osalen · In”; after that it can't be undone.\",\"Kui lõpetad päriselt, vali samas tulbas „Eemalda“ ja kinnituseks „Kinnitan eemaldamise“. Järgmisel ööl kustuvad sinu nimi ja käimasoleva kuu tulemused ning järgmised nimed nihkuvad ülespoole. Lõppenud kuudes jäävad numbrid alles nime „Endine osaleja“ all. Kuni ööni saad veel „Osalen“ valida, hiljem seda tagasi võtta ei saa.\")",
null
],
[
"Reeglid | Rules",
"=IF('Juhend | Guide'!$C$3=\"English\",\"It's easier together. Find a teammate or two and make a team (2–3 people). Each of you types the same team name in the TEAM column next to your name, for example “Bears”.\",\"Koos on lihtsam. Leia tiimikaaslane või suisa kaks ja looge tiim (2–3 inimest). Kirjutage kõik kuu vahekaardil oma nime taha veergu TIIM sama tiimi nimi, näiteks „Karud“.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"It's easier together. Find a teammate or two and make a team (2–3 people). Each of you types the same team name in the TEAM column next to your name, for example “Bears”.\",\"Koos on lihtsam. Leia tiimikaaslane või suisa kaks ja looge tiim (2–3 inimest). Kirjutage kõik kuu vahekaardil oma nime taha tulpa TIIM sama tiimi nimi, näiteks „Karud“.\")",
null
],
[
"Reeglid | Rules",
"=IF('Juhend | Guide'!$C$3=\"English\",\"No team? Type LOOKING in the TEAM column. Everyone looking is shown on the Board.\",\"Tiimikaaslast pole? Kirjuta veergu TIIM sõna OTSIN. Kõik otsijad on näha vahekaardil „Ülevaade“.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"No team? Type LOOKING in the TEAM column. Everyone looking is shown on the Board.\",\"Tiimikaaslast pole? Kirjuta tulpa TIIM sõna OTSIN. Kõik otsijad on näha vahekaardil „Ülevaade“.\")",
null
]
],
"roster_a2_rule": "COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0",
"status": [
"Osalen · In",
"Paus · Pause",
"Eemalda · Remove",
"Kinnitan eemaldamise · Confirm removal"
],
"status_help": "Paus = järgmisel kuul ei osale. Osalen = olen tagasi. Eemalda = kustutab nime ja tulemused, kinnita siis „Kinnitan eemaldamise“. / Paus = skip next month. Osalen = I'm back. Eemalda = deletes name and results, then confirm.",
"name_help": "Kirjuta oma nimi esimesse vabasse ritta. Sama nime ei saa kaks korda kirjutada, siis lisa initsiaal, näiteks Mari K. / Type your name in the first empty row. A name can't be used twice, so add an initial, e.g. Mari K.",
"first_rule": "AND($B4=\"\",$B3<>\"\")",
"remove_rule": "OR($C4=\"Eemalda · Remove\",$C4=\"Kinnitan eemaldamise · Confirm removal\")",
"day_rule": "IF($A5=\"\",FALSE,IF(D$2>$AW$3,FALSE,IF($AW$2+D$2-1>TODAY(),FALSE,IF(ISNUMBER(D5),AND(D5>=0,D5<1000,OR(ISERROR(SEARCH(\"plank\",$AW$8&$AW$9)),AND(D$4<>\"\",D$4<>\"2x\",D$4<>\"VIDEO\"),AND(N(D5)>0,N(D5)<1),AND(N(D5)>=60,MOD(N(D5),30)=0))),IF(UPPER(TRIM(D5))=\"J\",SUMPRODUCT(--(UPPER(TRIM($D5:$AH5))=\"J\"))<=2,IF(UPPER(TRIM(D5))=\"H\",TRUE,IF(UPPER(TRIM(D5))=\"X\",$AW$2+D$2-1<MAX(N(INDIRECT(\"'Nimekiri | Roster'!D\"&(ROW()-1))),$AW$21),FALSE)))))))",
"day_help": "Kirjuta oma reale tänasesse või eilsesse lahtrisse: number, J (kuni 2 kuus) või H. / Use your row, today's or yesterday's cell: a number, J (max 2 a month) or H.",
"level_help": "Vali ja muuda esimese 7 päeva jooksul, siis on tase kuu lõpuni lukus. Kui ei vali, oled Põhi. / Pick or change it in your first 7 days, then it's locked until the month ends. No pick means Base.",
"board_rows": [
19,
121
],
"plan": {},
"rules": [
[
[
"1. Mis on kuu harjutus?",
"1. What is the monthly challenge?"
],
[
[
"1.1",
"Kuu harjutus on meie kalisteenikagrupi (Algajad ja Kalisteenika grupp) kodune väljakutse. Igal kuul on üks harjutus: teed seda kodus iga päev natuke ja paned tulemuse ühisesse tabelisse kirja.",
"The monthly challenge is our calisthenics group's (Algajad ja Kalisteenika grupp) home challenge. Each month has one exercise: do a little of it at home every day and log it in the shared sheet."
],
[
"1.2",
"Peamine eesmärk on järjepidevus, mitte maksimaalne sooritus. Algajal ja tugevaimal on täpselt sama suur võimalus kuu läbida ja auhind võita.",
"The main goal is consistency, not maximum performance. A beginner and the strongest athlete have exactly the same chance to finish the month and win a prize."
],
[
"1.3",
"Esimene kuu on oktoober 2026 ja teeme kätekõverdusi.",
"The first month is October 2026 and we do push-ups."
],
[
"1.4",
"Kaasa võivad teha kõik grupi liikmed, ka need, kes saali ei jõua. Kirjuta oma nimi ja e-post tabeli vahekaardile „Nimekiri“ või anna korraldajale teada. Sinu rida ilmub kuu vahekaardile, kui mõlemad on kirjas. Tabeli link on WhatsAppi grupi kirjelduses.",
"Every group member can join, including those who can't make it to the studio. Add your name and email on the “Nimekiri | Roster” tab or tell the organiser. Your row appears on the month tab once both are there. The sheet link is in the WhatsApp group description."
]
]
],
[
[
"2. Harjutus ja tase",
"2. Exercise and level"
],
[
[
"2.1",
"Uue kuu harjutusest anname WhatsAppis teada eelmise kuu 20. kuupäeval. Samal päeval tuleb tabelisse uue kuu vahekaart: seal saad kohe valida taseme, tulemusi saad kirjutada alates 1. kuupäevast.",
"We announce the next exercise in WhatsApp on the 20th of the month before. The new month tab appears in the sheet the same day: you can pick your level right away and log results from the 1st."
],
[
"2.2",
"Vali endale sobiv tase kuu vahekaardi tulbas TASE.",
"Pick the level that suits you in the LEVEL column of the month tab."
],
[
"",
"Algaja: kui alles alustad, teed sama arvu kordusi lihtsamas variandis. Näiteks oktoobris on see 30 kätekõverdust põlvedelt või kätega laua najal.",
"Starter: just starting? Same number of reps, easier version. For example, in October 30 push-ups on your knees or hands on a table."
],
[
"",
"Põhi: sobib enamikule. Näiteks oktoobris on see 30 kätekõverdust.",
"Base: suits most people. For example, in October 30 push-ups."
],
[
"",
"Pluss: vali see, kui oled juba tugevam. Näiteks oktoobris on see 50 kätekõverdust.",
"Plus: pick this if you're stronger. For example, in October 50 push-ups."
],
[
"",
"Tipp: vali see, kui tahad endale suurt väljakutset. Näiteks oktoobris on see 100 kätekõverdust.",
"Beast: pick this if you want a big challenge. For example, in October 100 push-ups."
],
[
"2.3",
"Kõiki tasemeid loeme võrdsena. Taset saad valida ja muuta esimese 7 päeva jooksul kuu algusest või oma liitumisest. Seejärel on tase kuu lõpuni lukus. Kui tunned, et jaksad rohkem, vali järgmisel kuul raskem tase.",
"All levels count the same. You can pick and change your level during the first 7 days from the start of the month or from when you joined. Then it's locked until the month ends. If you feel you can do more, pick a harder level next month."
],
[
"2.4",
"Kordused võid teha korraga või mitmes jaos, arvesse läheb päeva kogusumma. Plangu ja teiste hoidmiste puhul liida sekundid kokku, ühe jala harjutuste puhul mõlema jala kordused (20 + 20 = 40).",
"Do your reps at once or in several sets, the day's total counts. For planks and other holds add up the seconds, for single-leg exercises add both legs (20 + 20 = 40)."
],
[
"2.5",
"Arvesse lähevad ainult korralikult tehtud kordused. Õige tehnika õpetame selgeks kuu esimeses trennis.",
"Only clean reps count. We teach the technique at the first training of the month."
],
[
"2.6",
"Kuu harjutus on mõeldud igapäevase rutiini ehitamiseks ja seetõttu kõik harjutused mis me teeme ühiselt trennis arvesse ei lähe.",
"The monthly challenge is meant for building a daily routine, so any exercises we do together at training do not count."
]
]
],
[
[
"3. Kirja panemine",
"3. Logging"
],
[
[
"3.1",
"Kirjuta iga päev oma reale tänase kuupäeva lahtrisse number (mitu kordust või sekundit tegid), J (jokker ehk vaba päev, neid on kuus 2) või H (haige või vigastatud; pohmell siia ei loe, et sa teaks). Telefonis kasuta Google Sheetsi rakendust ja logi sisse, sest telefoni brauseris tabelisse kirjutada ei saa.",
"Every day type in today's cell on your row: a number (reps or seconds), J (joker, a free day, 2 a month) or H (sick or injured; a hangover doesn't count, just so you know). On a phone, use the Google Sheets app and sign in, because a phone browser can't edit the sheet."
],
[
"3.2",
"Tühi lahter tähendab, et päev jäi vahele. Päevadele enne sinu liitumist paneb tabel ise X-i.",
"An empty cell means a missed day. The sheet puts X on days before you joined."
],
[
"3.3",
"Tegid vähem kui eesmärk? Kirjuta ikka. Iga kodus tehtud kordus läheb ühisesse korduste summasse, mille nimel ka võistleme.",
"Did fewer than your target? Log it anyway. Every rep you do at home goes into the group total we compete for."
],
[
"3.4",
"Kirjuta ainult oma reale ja ainult seda, mida ise tegid. Kui telefon on tühi või oled maal netivaakumis, võid paluda tiimikaaslasel enda eest kirja panna.",
"Only log on your own row and only what you did yourself. If your phone is dead or you're somewhere without internet, you can ask a teammate to log it for you."
]
]
],
[
[
"4. Kui päev jääb vahele",
"4. Missed a day"
],
[
[
"4.1",
"Pole hullu. Eilse päeva saad täna järele teha: tee mõlema päeva kordused ja pane mõlemad kirja. Vanemaid päevi tabel muuta ei lase.",
"No problem. You can make up yesterday today: do both days' reps and log both. The sheet won't let you change older days."
],
[
"4.2",
"Kuus on kasutada 2 jokkerit (siin on pohmell lubatud). Kirjuta J ja loeme päeva tehtuks.",
"You have 2 jokers a month (a hangover is fine here). Type J and the day counts as done."
],
[
"4.3",
"Haige või lihased valutavad? Ära tee trenni, vaid kirjuta H. Need päevad sinu tulemust ei vähenda.",
"Sick or your muscles hurt? Don't train, type H. Those days don't lower your result."
]
]
],
[
[
"5. Kuu lõpp, embleemid ja loos",
"5. Month end, badges and raffle"
],
[
[
"5.1",
"Päev on tehtud, kui jõuad oma taseme eesmärgini. Siis muutub lahter roheliseks.",
"A day is done when you reach your level's target. The cell turns green."
],
[
"5.2",
"Kuu on läbitud, kui oled teinud vähemalt 80% päevadest. Oma protsenti näed kuu vahekaardi tulbas TULEMUS. Jokkeriga päev loeb tehtuks, H- ja X-päevi ei arvestata. Embleemi saamiseks peab sul kuus olema vähemalt 10 arvestatud päeva.",
"You finish the month if you completed at least 80% of your days. See your % in the COMPLETION column. Joker days count as done, H and X days are left out. To get a badge you need at least 10 counted days in the month."
],
[
"5.3",
"Kuu lõpus annab Üksus sulle embleemi: Läbitud (vähemalt 80%), Raudne (100%, jokkerid on lubatud) või Täiuslik (iga päev tehtud, ilma jokkeri ja H-ta). Lisaks on kaks eriembleemi:",
"At month end you get a badge from Üksus: Finisher (at least 80%), Iron (100%, jokers allowed) or Perfect (every day, no joker or H). There are also two special badges:"
],
[
"",
"🔁 Tagasitulek: sul jäi vahele 3 või rohkem päeva järjest, aga tulid tagasi ja läbisid kuu ikkagi (vähemalt 80%). See embleem tunnustab, et vahepealne paus ei lõpetanud sinu kuud.",
"🔁 Comeback: you missed 3 or more days in a row, but came back and still finished the month (at least 80%). It celebrates not letting a break end your month."
],
[
"",
"💥 Mahukuningas: selle saab see, kes tegi keskmiselt päevas oma eesmärgist kõige rohkem üle (kuu vahekaardi tulp LISA). Näiteks kui su eesmärk on 50 ja teed enamasti 60, on sul keskmiselt umbes +20%. Päevad alla eesmärgi vähendavad keskmist, nii et LISA võib olla ka miinuses. Arvesse lähevad need, kes on kuus osalenud vähemalt 10 päeva. Nii ei mängi tase rolli. Igal kuul saab selle embleemi üks inimene.",
"💥 Volume champ: whoever went the most over their own daily target on average per day (the EXTRA column of the month tab). For example, with a target of 50 and mostly doing 60, you are about +20% on average. Days below your target lower the average, so EXTRA can also be negative. Only people who took part for at least 10 days count. Your level doesn't matter. One person gets it each month."
],
[
"5.4",
"Kõik embleemid ilmuvad ise vahekaardile „Autahvel“.",
"All badges appear on the “Autahvel | Fame” tab automatically."
],
[
"5.5",
"Iga trennipäeva eest, mil jõuad oma eesmärgini, saad 1 loosipileti. Jokkeri ja haiguspäeva eest piletit ei saa, aga kuu protsenti need ei vähenda. Lisapileteid saad topeltpäeval (7.3) ja tiimiga (8.4). Oma pileteid näed kuu vahekaardi tulbas PILETID. Mida rohkem pileteid, seda suurem on võimalus auhind võita. Loosis loeb ainult piletite arv, sinu tase võiduvõimalust ei mõjuta. Korraldaja loosib auhinnad välja uue kuu esimeses trennis, kui kõik kuu piletid on koos. Loosis on kõik, kellel on vähemalt üks pilet, korraldaja ise loosis ei osale. Auhinna väärtus võiduvõimalust ei mõjuta, sest kes võidab, saab auhinna juhuslikult. Üks inimene saab kuus võita ühe auhinna. Võitjad ilmuvad vahekaardile „Ülevaade“ graafiku alla ja vahekaardile „Autahvel“.",
"For every day you reach your target you get 1 raffle ticket. Joker and sick days give no ticket, but they don't lower your monthly %. You get extra tickets on a double day (7.3) and with your team (8.4). See your tickets in the TICKETS column. The more tickets, the better your chance to win. Only the number of tickets counts, your level doesn't change your chance. The organiser draws the prizes at the first training of the new month, when all of the month's tickets are in. Everyone with at least one ticket is in the draw, the organiser isn't. The prize's value doesn't change your chance: each winner gets a random prize. One prize per person per month. Winners appear under the chart on the “Ülevaade | Board” tab and on the “Autahvel | Fame” tab."
],
[
"5.6",
"Kuu viimase päeva saad kirja panna veel järgmise kuu 1. kuupäeval. Seejärel vahekaart lukustub ja uus kuu algab kohe.",
"You can still log the last day on the 1st of the next month. Then the tab locks and the new month starts right away."
]
]
],
[
[
"6. Liitumine ja paus",
"6. Joining and pausing"
],
[
[
"6.1",
"Liituda saab ka kuu keskel: kirjuta oma nimi ja e-post vahekaardile „Nimekiri“. Sinu rida ilmub kuu vahekaardile, kui mõlemad on kirjas. Varasematele päevadele tuleb ise X ja neid ei arvestata.",
"You can join mid-month: add your name and email on the “Nimekiri | Roster” tab. Your row appears on the month tab once both are there. Earlier days get X automatically and don't count."
],
[
"6.2",
"Näiteks 8. oktoobril liitudes arvestatakse 24 päeva. Kui neist 20 on tehtud, on tulemus 83% ja kuu on läbitud.",
"For example, joining on 8 October counts 24 days. With 20 of them done you're at 83% and have finished the month."
],
[
"6.3",
"Kui sa järgmisel kuul kaasa ei tee, vali vahekaardil „Nimekiri“ oma nime kõrval tulbas JÄRGMISEL KUUL „Paus“. Käimasoleva kuu teed lõpuni nagu tavaliselt, uuel kuul sinu rida ei ilmu ja uue kuu alguses liigub su nimi nimekirja lõppu. Tagasi tulles vali samas kohas „Osalen“ ja sinu rida ilmub kohe tagasi. Oma nime ära kustuta.",
"Skipping next month? On the “Nimekiri | Roster” tab pick “Paus · Pause” in the NEXT MONTH column next to your name. You finish the current month as usual, your row won't appear on the new month and your name moves to the end of the list when the new month starts. When you're back, pick “Osalen · In” there and your row comes right back. Don't delete your name."
],
[
"6.4",
"Kui lõpetad päriselt, vali samas tulbas „Eemalda“ ja kinnituseks „Kinnitan eemaldamise“. Järgmisel ööl kustuvad sinu nimi ja käimasoleva kuu tulemused ning järgmised nimed nihkuvad ülespoole. Lõppenud kuudes jäävad numbrid alles nime „Endine osaleja“ all. Kuni ööni saad veel „Osalen“ valida, hiljem seda tagasi võtta ei saa.",
"If you're leaving for good, pick “Eemalda · Remove” in the same column and confirm with “Kinnitan eemaldamise · Confirm removal”. The next night your name and this month's results are deleted and the names below move up. In finished months the numbers stay under the name “Endine osaleja” (former member). Until that night you can still pick “Osalen · In”; after that it can't be undone."
],
[
"6.5",
"Kui sa ei ole kuu viimase 7 päeva jooksul midagi kirja pannud (ei numbrit, J-d ega H-d), alustad uut kuud pausil: skript paneb su uue kuu esimesel ööl nimekirjas pausile ja uue kuu rida kaob. Kui paned kuu viimase päeva tulemuse kirja alles järgmisel päeval, tuled järgmisel ööl ise tagasi. Nii ei jää lahkunud inimesed ühisesse eesmärki ega protsentidesse. Kui sa pole terve kuu jooksul ühtegi korda kirjutanud, jääd pausita (võib-olla alustasid poole pealt). Samamoodi jääd alles, kui oled uuel kuul juba midagi kirja pannud või liitusid alles viimase 7 päeva jooksul. Tagasi tulles vali nimekirjas oma nime kõrval „Osalen“.",
"If you haven't logged anything (no number, J or H) in the last 7 days of the month, you start the new month paused: on the first night of the new month the script puts you on pause on the roster and your row on the new month disappears. If you log the month's last day only the next day, you're back automatically the following night. This way people who have left don't stay in the group goal and percentages. If you didn't log anything at all during the month, you are not paused (maybe you started halfway). You also stay in if you've already logged something in the new month or joined within the last 7 days of the month. When you're back, pick “Osalen · In” next to your name on the roster."
],
[
"6.6",
"Kui sa ei ole 10 päeva jooksul kuu algusest (või oma liitumisest) midagi kirja pannud (ei numbrit, J-d ega H-d), paneb skript su pausile. Sinu rida kaob kuu vahekaardilt ja nimi liigub nimekirja lõppu. Nii ei jää lahkunud inimesed pärssima ühist eesmärki. Tagasi tulles vali nimekirjas oma nime kõrval „Osalen“, siis alustad nagu uus liituja.",
"If you haven't logged anything (no number, J or H) within 10 days of the start of the month (or of joining), the script puts you on pause. Your row disappears from the month tab and your name moves to the end of the list. This way people who have left don't hold back the group goal. When you're back, pick “Osalen · In” next to your name on the roster and you start like a new member."
],
[
"6.7",
"Kui sa ei ole 40 päeva jooksul midagi kirja pannud (ei numbrit, J-d ega H-d), kustutab skript su nimekirjast ja käimasolevatelt kuudelt, ka siis, kui oled pausil. Lõppenud kuude tulemused, võidud ja Autahvel jäävad sinu nimega alles. Tagasi tulles kirjuta nimekirja sama nimi ja sama e-post, siis jätkub sinu ajalugu. Nimi on seotud e-postiga: sama nime teise e-postiga võtta ei saa.",
"If you haven't logged anything (no number, J or H) for 40 days, the script deletes you from the roster and the current months, also when you're paused. Results of finished months, wins and the Hall of Fame stay under your name. When you come back, type the same name and the same email on the roster and your history continues. The name is linked to the email: the same name can't be taken with another email."
]
]
],
[
[
"7. Ühine eesmärk ja topeltpäev",
"7. Group goal and double day"
],
[
[
"7.1",
"Kõigi kordused lähevad ühte potti. Ühine eesmärk on kõigi 1. kuupäevaks nimekirjas olevate inimeste päevaeesmärkide summa terve kuu peale. Iga inimese päevaeesmärk sõltub tema tasemest (kui taset pole valitud, arvestame põhitaset). Näiteks kui 8 inimese päevaeesmärgid on kokku 420 kordust, on ühine eesmärk 420 × 31 päeva = 13 020 kordust. Hiljem liitujad aitavad meil sinna kiiremini jõuda. Seisu näed vahekaardil „Ülevaade“.",
"Everyone's reps go into one pot. The group goal is the sum of the daily targets of everyone on the roster on the 1st, for the whole month. Each person's daily target depends on their level (if no level is picked, we count Base). For example, if 8 people's daily targets add up to 420 reps, the group goal is 420 × 31 days = 13,020 reps. Later joiners help us get there faster. See progress on the “Ülevaade | Board” tab."
],
[
"7.2",
"Kui jõuame eesmärgini, tähistame seda koos grupipildi või mõne muu laheda tegevusega!",
"When we reach the goal, we celebrate with a group photo or something fun!"
],
[
"7.3",
"Vahel teeme topeltpäeva: korraldaja märgib trennipäeva kohale 2x. Kes teeb sel päeval oma eesmärgi kaks korda, saab lisapileti. Päev loeb tehtuks ka tavalise eesmärgiga.",
"Sometimes we have a double day: the organiser marks a training day with 2x. Do double your target that day and you get an extra ticket. Your normal target still counts as done."
]
]
],
[
[
"8. Tiimid",
"8. Teams"
],
[
[
"8.1",
"Koos on lihtsam. Leia tiimikaaslane või suisa kaks ja looge tiim (2–3 inimest). Kirjutage kõik kuu vahekaardil oma nime taha tulpa TIIM sama tiimi nimi, näiteks „Karud“.",
"It's easier together. Find a teammate or two and make a team (2–3 people). Each of you types the same team name in the TEAM column next to your name, for example “Bears”."
],
[
"8.2",
"Tiimikaaslast pole? Kirjuta tulpa TIIM sõna OTSIN. Kõik otsijad on näha vahekaardil „Ülevaade“.",
"No team? Type LOOKING in the TEAM column. Everyone looking is shown on the Board."
],
[
"8.3",
"Tiimikaaslased utsitavad üksteist. Kui tiimikaaslase lahter on õhtul veel tühi, saada talle sõnum „Kas täna juba tehtud?“. Suures grupis me kedagi nimeliselt välja ei too.",
"Teammates nudge each other. If a teammate's cell is still empty in the evening, message them: “Done today?”. Never call anyone out in the big group."
],
[
"8.4",
"Kui tiimi kõik liikmed teevad kuu 100% täis, saab iga tiimiliige 4 lisapiletit. Jokkerid (kuni 2) ja haiguspäevad ei võta tiimi lisapileteid ära, nii et igaüks võib kaks päeva Jokkeriga vahele jätta. Kui keegi tiimist jääb alla 100%, ei saa neid lisapileteid keegi. Lisapiletid tulevad tulpa PILETID kuu lõpus, kui tulemus on selge. Lisapiletid käivad 2- ja 3-liikmelisele tiimile.",
"If every team member completes the month at 100%, each of them gets 4 extra tickets. Jokers (up to 2) and sick days don't take the team tickets away, so everyone can skip two days with a Joker. If anyone in the team stays below 100%, nobody gets these extra tickets. The extra tickets appear in the TICKETS column when the month ends. The extra tickets are for teams of 2 or 3."
],
[
"8.5",
"Tiim kehtib ühe kuu. Tiimi saad kirja panna ja muuta esimese 7 päeva jooksul kuu algusest või oma liitumisest, siis on see kuu lõpuni lukus. Nii ei saa keegi kuu lõpus lisapiletite pärast kiiresti tiimi teha. Tiimis olemine ei ole kohustuslik.",
"A team lasts one month. You can set or change your team in your first 7 days from the start of the month or from when you joined, then it's locked until the month ends. That way nobody can form a team at the end of the month just for the extra tickets. Being in a team is optional."
]
]
],
[
[
"9. WhatsApp ja ausus",
"9. WhatsApp and honesty"
],
[
[
"9.1",
"WhatsAppi saadame 20. kuupäeval uue harjutuse, 1. kuupäeval stardi, pühapäeviti nädala seisu ja 3. kuupäeval tulemused. Kuu lõpus küsime ka, kas kuu oli liiga kerge, paras või liiga raske.",
"In WhatsApp: the new exercise on the 20th, the start on the 1st, a weekly update on Sundays and results on the 3rd. At month end we also ask whether the month was too easy, just right or too hard."
],
[
"9.2",
"Iga päev „tehtud“ kirjutama ei pea, aga pildid ja kaasaelamine on alati oodatud.",
"No need to post “done” every day, but photos and cheering are always welcome."
],
[
"9.3",
"Kõik põhineb ausal sõnal ja tõendeid me ei küsi.",
"Everything runs on the honour system. No proof needed."
],
[
"9.4",
"Kasuta tabelis eesnime või hüüdnime, sest lingi kaudu näevad tabelit kõik.",
"Use first names or nicknames in the sheet, because anyone with the link can see it."
],
[
"9.5",
"Reegleid võime muuta. Muudatustest anname teada enne uue kuu algust.",
"The rules may change. We announce changes before the new month starts."
]
]
]
],
"palette": {
"15202B": "2B241E",
"2B55E6": "8B6B47",
"E6ECFF": "F2E8DA",
"C9D5FA": "E3D3BC",
"1E3A8A": "5C4630",
"F1F4F8": "F6F1EA",
"F7F8FA": "FBF8F3",
"E4E8EE": "ECE5DC",
"EEF0F3": "F2EDE6",
"5B6673": "6E655B",
"C9D1DC": "D9CEC0",
"9AA3AE": "A59B8F",
"8A94A0": "978C80",
"A6AEB8": "B0A698",
"DCE1E8": "E6DED3"
}
};
var EHITUS = 'f15bb562e9a8';
var KH_XLSX = [
  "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"
];
// ================================================================ SKRIPTI LÕPP (kui see rida on olemas, on kogu skript kleebitud)
