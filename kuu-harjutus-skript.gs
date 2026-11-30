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
function oine() { hooldus_(); }

// Iga päev kell 10 (10.00–10.15): postitused ja meeldetuletused; numbrid arvutatakse sel ajal uuesti.
function hommik() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(120000)) throw new Error('Skript oli hõivatud.');
  try {
    var vead = [];
    koigile_(null, function () { try { hommik1_(); } catch (err) { vead.push(err && err.message ? err.message : String(err)); } });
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
    if (e.range.getLastColumn() < 2 || col > 3 || e.range.getLastRow() < RR0) return;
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
    samm('keel', function () { keel_(pub, 'Eesti'); });           // igaüks valib keele ise, hommikul on see jälle eesti
    samm('lõppenud kuu', function () { kuulehed_(pub, true).forEach(function (m) { if (!m.frozen && t > m.end) staatiline_(m); }); });
    samm('nimekiri', function () { sobita_(pub, t, false); });
    samm('märkused', function () { markused_(pub); });
    samm('kommentaarid', function () { kommentaarid_(pub); });
    samm('pausile', function () { autoPaus_(pub, plan, t); });
    samm('kirjeteta pausile', function () { kirjeteta_(pub, plan, t); });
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
  var tagasi = tagasiPausilt_(pub, t), nimed = eiTaitnud_(pub, t), to = plan ? saaja_(plan) : '';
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

function eiTaitnud_(pub, t) {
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
  var nimed = [], elavad = kuud.filter(function (m) { return !m.frozen && m.start > vana.end; });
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
    nimed.push(nimi);
  });
  if (t === vana.end + 1) props.setProperty('eitaitnudnimed:' + pub.getId() + ':' + vana.start, JSON.stringify(nimed));
  return nimed;
}

// Erik 5.11: kes pole 10 päeva jooksul oma algusest (kuu 1. kuupäev või hilisem liitumine/tagasitulek) midagi kirja pannud (number, J või H),
// läheb pausile: tema rida kaob käimasolevalt (ja juba loodud järgmiselt) kuu vahekaardilt ning samal ööl liigub ta nimekirja ja kuu
// vahekaartide lõppu (pausidLoppu_). Otsus tehakse alles öösel, kui ka 10. päeva lahter pole enam kirjutatav (eilse lahtri aeg läbi).
// Tagasi tulles („Osalen“) on ta nagu uus liituja: liitumiskuupäev on see päev, varasemad päevad X, tase ja tiim valib uuesti.
// Ainult öises hoolduses, et päeval ükski rida ei kaoks ega nihkuks. Erik ise ja kõik, kes pole „Osalen“, jäävad puutumata.
var ALGUSE_PAEVI = 10;                                       // 0 = reegel väljas (vanad testid)
function kirjeteta_(pub, plan, t) {
  if (!ALGUSE_PAEVI) return [];
  var ro = pub.getSheetByName(T_ROSTER);
  if (!ro || nimekirjaKohti_(ro) < N) return [];
  var elavad = kuulehed_(pub, true).filter(function (m) { return !m.frozen && t <= m.end; });
  var m = elavad.filter(function (x) { return x.start <= t; })[0];
  if (!m || t < m.start + ALGUSE_PAEVI + 1) return [];
  var v = ro.getRange(RR0, 2, N, 5).getValues(), mv = m.sh.getRange(R0, 1, N, FD - 1 + m.days).getValues();
  var kirje = function (x) { return typeof x === 'number' || /^[JH]$/i.test(str_(x)); };
  var nimed = [], read = [];
  v.forEach(function (r, k) {
    var nimi = str_(r[0]), liitus = toSerial_(r[2]);
    if (!nimi || nimi.toLowerCase() === KLOON.toLowerCase() || str_(r[1]) !== IN || str_(r[4]) !== IN) return;
    if (str_(mv[k][0]).toLowerCase() !== nimi.toLowerCase()) return;              // rida pole sel kuul nähtav (või ei klapi): ei puutu
    var algus = Math.max(m.start, liitus === null ? m.start : liitus);
    if (t < algus + ALGUSE_PAEVI + 1) return;                                     // 10 päeva pole veel täis
    if (mv[k].slice(FD - 1).some(kirje)) return;
    ro.getRange(RR0 + k, 3).setValue(PAUSE).setNote(ALGUSE_MARKUS);
    ro.getRange(RR0 + k, 6).setValue(PAUSE);
    elavad.forEach(function (x) { tyhjenda_(x, k, false); });
    nimed.push(nimi); read.push(k);
  });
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
  var v0 = ro.getRange(RR0, 2, N, 5).getValues();          // B nimi, C olek, D liitus, E eelmine nimi, F eelmine olek
  var v = v0.map(function (r) { return [str_(r[0]), str_(r[1]), toSerial_(r[2]), str_(r[3]), str_(r[4])]; });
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
    var uued = v.filter(function (r) { return r[0] && !koht.hasOwnProperty(r[0]); }).map(function (r) { return [r[0], r[1]]; });
    v.forEach(function (r) { r[0] = r[3]; r[1] = r[3] ? r[4] : r[1]; });
    uued.forEach(function (u) {
      for (var k = 0; k < N; k++) if (!v[k][0] && !v[k][3]) { v[k][0] = u[0]; v[k][1] = u[1]; return; }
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
      v[w] = v[u]; v[u] = ['', '', null, '', ''];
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
      v.splice(q, 1);
      v.push(['', '', null, '', '']);
      eemaldati = true;
      teated.push(x[3] + ' on eemaldatud. / ' + x[3] + ' was removed.');
    } else {
      x[1] = x[4] === PAUSE ? PAUSE : x[3] ? IN : '';
      if (x[3]) teated.push('Kinnitamiseks vali enne „Eemalda · Remove“ ja siis „Kinnitan eemaldamise“. / Pick “Eemalda · Remove” first, then “Kinnitan eemaldamise · Confirm removal”.');
    }
  }

  for (var k = 0; k < N; k++) {
    var r = v[k];
    if (!r[0] && !r[3]) { r[2] = null; r[4] = ''; continue; }            // tühi rida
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
      var st = r[1] === PAUSE ? PAUSE : IN;
      var lt = (!naita || logist) ? logiLiitumine_(r[0], t) : null;       // ootel nimi (lukk oli kinni): liitumise päev on see, mil nimi kirja pandi
      var lp = lt === null ? t : lt;
      r[1] = st; r[2] = lp; r[3] = r[0]; r[4] = st;
      kaivad().forEach(function (m) { liida_(m, k, lp); });
      if (st === PAUSE) kaivad().forEach(function (m) { paus_(m, k, lp); });
      continue;
    }
    if (r[2] === null && r[1] !== REMOVE) {                               // Erik 3.10: nimi on, liitumiskuupäev puudub
      var lii = liitumine_(pub, r[0], k, t);
      r[2] = lii;
      kaivad().forEach(function (m) { if (!onValem_(m, k)) liida_(m, k, lii); else xTaide_(m, k, lii); });
      teated.push(r[0] + ': liitumiskuupäev oli puudu, panin selle kirja. / ' + r[0] + ': the join date was missing, I filled it in.');
    }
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
    v.push(['', '', null, '', '']);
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
      ro.getRange(RR0, 2, N, 5).setValues(v.map(function (r) { return [txt_(r[0]), txt_(r[1]), r[2] === null ? '' : r[2], txt_(r[3]), txt_(r[4])]; }));
    } finally { nimeReegel_(ro); }
    ro.getRange(RR0, 4, N, 1).setNumberFormat('d.mm.yyyy');
  } else if (JSON.stringify(v) !== algne) {
    var ennem = JSON.parse(algne);
    for (var i = 0; i < N; i++) {                                         // üks rida korraga: olek, kuupäev ja eelmine nimi ei jää pooleli
      var nm = v[i][0] !== ennem[i][0], muutus = nm;
      for (var j = 1; j < 5 && !muutus; j++) if (v[i][j] !== ennem[i][j]) muutus = true;
      if (!muutus) continue;
      var rida = [txt_(v[i][0]), txt_(v[i][1]), v[i][2] === null ? '' : v[i][2], txt_(v[i][3]), txt_(v[i][4])].slice(nm ? 0 : 1);   // nime lahtrisse puutun ainult siis, kui see muutus
      ro.getRange(RR0 + i, nm ? 2 : 3, 1, rida.length).setValues([rida]);
      if (v[i][2] !== null) ro.getRange(RR0 + i, 4).setNumberFormat('d.mm.yyyy');
    }
  }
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
  var ala = ro.getRange(RR0, 2, N, 5), v = ala.getValues(), osaleb = [], pausNimega = [], pausTyhi = [], tyhi = [];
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
    var paigal = function (k) { return tyhi.indexOf(k) >= 0 || str_(v[k][1]) === REMOVE || str_(v[k][1]) === CONFIRM; };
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
  if (ro) kaitse_(ro, [ro.getRange(RR0, 2, N, 2), ro.getRange('D2')]);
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
  kiri_({ to: to, subject: (proov ? 'PROOV · ' : '') + 'Kuu harjutus: ' + nimi, body: body, htmlBody: html, name: 'Kuu harjutus' });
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
      });
    } finally { DriveApp.getFileById(ajutine.getId()).setTrashed(true); }
  }

  if (ver < 7) proovi('värvid', function () { varvid_(pub); });
  var ro = pub.getSheetByName(T_ROSTER);
  if (ro) proovi('nimekiri', function () { nimekirjaVormid_(ro); });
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
function kiri_(o) {
  o.subject = String(o.subject).replace('Kuu harjutus', 'Kuu harjutus' + silt_());
  MailApp.sendEmail(o);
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
function versioon(kiire, e) {
  var p0 = PropertiesService.getScriptProperties(), raske = true;
  if (kiire) {
    MINUT_ALGUS = Date.now();
    var eelmine = Number(p0.getProperty('MINUT_KAIB')) || 0, sk = Number(p0.getProperty('SEADISTA_KAIB')) || 0;
    raske = !(eelmine && MINUT_ALGUS - eelmine < 6 * 60 * 1000) && !(sk && MINUT_ALGUS - sk < 7 * 60 * 1000);
    if (raske) p0.setProperty('MINUT_KAIB', String(MINUT_ALGUS));
    else Logger.log('Eelmine minutikäivitus või Seadista käib veel: linnukesed ja päästikute kontroll jäävad sel minutil vahele.');
  }
  try { versioon1_(kiire, e, raske); }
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
function kuuHarjutusVersioon() { KuuHarjutus.versioon(true); }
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
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
78
],
[
"Nimekiri | Roster",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Can't join next month? Pick “Paus · Pause” next to your name. When you're back, pick “Osalen · In”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuulehele. Järgmisel kuul ei saa osaleda? Vali oma nime kõrval „Paus“. Tagasi tulles vali „Osalen“.\")",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
78
],
[
"Nimekiri | Roster",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. That name and all its results are then deleted from every tab and the names below move up. Picked it by mistake? Pick “Osalen · In” again.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Siis kustuvad see nimi ja kõik selle tulemused igalt lehelt ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuulehele. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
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
"=IF('Juhend | Guide'!$C$3=\"English\",\"Add your name on the Roster tab\",\"Kirjuta oma nimi lehele „Nimekiri“\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"Add your name on the Roster tab\",\"Kirjuta oma nimi vahekaardile „Nimekiri“\")",
21.18
],
[
"Juhend | Guide",
"=IF('Juhend | Guide'!$C$3=\"English\",\"In the first empty row (it's yellow). You only do this once: your name appears on every month tab by itself.\",\"Kirjuta esimesse vabasse ritta (see on kollane). Seda teed ainult üks kord: sinu nimi ilmub ise igale kuulehele.\")",
"=IF('Juhend | Guide'!$C$3=\"English\",\"In the first empty row (it's yellow). You only do this once: your name appears on every month tab by itself.\",\"Kirjuta esimesse vabasse ritta (see on kollane). Seda teed ainult üks kord: sinu nimi ilmub ise igale kuu vahekaardile.\")",
47.4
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
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuulehele. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
"=IF(COUNTIF($C$4:$C$103,\"Eemalda · Remove\")>0,IF('Juhend | Guide'!$C$3=\"English\",\"⚠️ Confirm the removal: on the red row pick “Kinnitan eemaldamise · Confirm removal”. The next night that name and this month's results are deleted and the names below move up. Picked it by mistake? Pick “Osalen · In” again before the night.\",\"⚠️ Kinnita eemaldamine: vali punasel real „Kinnitan eemaldamise“. Järgmisel ööl kustuvad see nimi ja selle kuu tulemused ning järgmised nimed nihkuvad ülespoole. Eksisid? Vali enne ööd uuesti „Osalen“.\"),IF('Juhend | Guide'!$C$3=\"English\",\"Type your name in the first empty row (yellow). It appears on every month tab by itself. Skipping next month? Pick “Paus · Pause” next to your name, and “Osalen · In” when you're back. Leaving for good? Pick “Eemalda · Remove”.\",\"Kirjuta oma nimi esimesse vabasse ritta (kollane). See ilmub ise igale kuu vahekaardile. Järgmisel kuul ei osale? Vali oma nime kõrval „Paus“, tagasi tulles „Osalen“. Lõpetad päriselt? Vali „Eemalda“.\"))",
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
"Kaasa võivad teha kõik grupi liikmed, ka need, kes saali ei jõua. Kirjuta oma nimi tabeli vahekaardile „Nimekiri“ või anna korraldajale teada. Tabeli link on WhatsAppi grupi kirjelduses.",
"Every group member can join, including those who can't make it to the studio. Add your name on the “Nimekiri | Roster” tab or tell the organiser. The sheet link is in the WhatsApp group description."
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
"Liituda saab ka kuu keskel: kirjuta oma nimi vahekaardile „Nimekiri“. Varasematele päevadele tuleb ise X ja neid ei arvestata.",
"You can join mid-month: add your name on the “Nimekiri | Roster” tab. Earlier days get X automatically and don't count."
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
var EHITUS = 'b213794e8a27';
var KH_XLSX = [
  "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"
];
// ================================================================ SKRIPTI LÕPP (kui see rida on olemas, on kogu skript kleebitud)
