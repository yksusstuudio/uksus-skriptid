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
      var ok = y === '' || y === null || (typeof y === 'number' && isFinite(y) && y >= 0 && y < 1000 && (!m.plank || plankOk_(y) || !!eripaev_(m, c0 + j - FD + 1))) || y === 'H' || y === 'J' || y === 'X';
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
      'Today hold a plank for as long as you can, without breaks. Write your time in the cell in seconds (e.g. 95) or as minutes and seconds (e.g. 1:35).\nToday any result counts the day as done, even if it is below your daily target. Today the time does not have to be in steps of 30.' }
};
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
"day_rule": "IF($A5=\"\",FALSE,IF(D$2>$AW$3,FALSE,IF($AW$2+D$2-1>TODAY(),FALSE,IF(ISNUMBER(D5),AND(D5>=0,D5<1000,OR(ISERROR(SEARCH(\"plank\",$AW$8&$AW$9)),AND(D$4<>\"\",D$4<>\"2x\"),AND(N(D5)>0,N(D5)<1),AND(N(D5)>=60,MOD(N(D5),30)=0))),IF(UPPER(TRIM(D5))=\"J\",SUMPRODUCT(--(UPPER(TRIM($D5:$AH5))=\"J\"))<=2,IF(UPPER(TRIM(D5))=\"H\",TRUE,IF(UPPER(TRIM(D5))=\"X\",$AW$2+D$2-1<MAX(N(INDIRECT(\"'Nimekiri | Roster'!D\"&(ROW()-1))),$AW$21),FALSE)))))))",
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
var EHITUS = '2a231159450d';
var KH_XLSX = [
  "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"
];
// ================================================================ SKRIPTI LÕPP (kui see rida on olemas, on kogu skript kleebitud)
