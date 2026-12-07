const KLYUCH_DANYKH = "schoolhub_dani";

const DNI = ["Неділя", "Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота"];
const MISIATSI = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
// для запису типу "29 листопада"
const MISIATSI_RODOVYI = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
const KOLORY_PREDMETIV = ["#4a6fa5", "#5f9e7f", "#c0765a", "#8a7bb0", "#b8956a", "#5b9aa0", "#a4687c", "#7d8a4f"];

function znaity(id) {
  return document.getElementById(id);
}

function stvorytyEl(teh, klas, tekst) {
  const el = document.createElement(teh);
  if (klas) el.className = klas;
  if (tekst !== undefined) el.textContent = tekst;
  return el;
}

function novyiId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function nul(chyslo) {
  return String(chyslo).padStart(2, "0");
}

// сьогоднішня дата у форматі 2026-11-04
function sohodniRiadok() {
  const d = new Date();
  return d.getFullYear() + "-" + nul(d.getMonth() + 1) + "-" + nul(d.getDate());
}

// з рядка "2026-11-04" робимо справжню дату
function dataIzRiadka(riadok) {
  const chastyny = riadok.split("-");
  return new Date(Number(chastyny[0]), Number(chastyny[1]) - 1, Number(chastyny[2]));
}

// скільки днів до дати
function dniDo(riadok) {
  const sohodni = new Date();
  sohodni.setHours(0, 0, 0, 0);
  const rizn = dataIzRiadka(riadok) - sohodni;
  return Math.round(rizn / (1000 * 60 * 60 * 24));
}

// "29 листопада"
function formatData(riadok) {
  const d = dataIzRiadka(riadok);
  return d.getDate() + " " + MISIATSI_RODOVYI[d.getMonth()];
}

function slovoDni(n) {
  const ostannia = n % 10;
  if (n % 100 >= 11 && n % 100 <= 14) return "днів";
  if (ostannia === 1) return "день";
  if (ostannia >= 2 && ostannia <= 4) return "дні";
  return "днів";
}

function kolirPredmeta(nazva) {
  let suma = 0;
  const mala = nazva.toLowerCase();
  for (let i = 0; i < mala.length; i++) {
    suma += mala.charCodeAt(i);
  }
  return KOLORY_PREDMETIV[suma % KOLORY_PREDMETIV.length];
}


// Дані 

function zavantazhytyDani() {
  try {
    const zapys = localStorage.getItem(KLYUCH_DANYKH);
    if (zapys) {
      const d = JSON.parse(zapys);
      return {
        uroky: Array.isArray(d.uroky) ? d.uroky : [],
        zavdannia: Array.isArray(d.zavdannia) ? d.zavdannia : [],
        podii: Array.isArray(d.podii) ? d.podii : [],
        notatky: typeof d.notatky === "string" ? d.notatky : ""
      };
    }
  } catch (pomylka) {
    console.log("Не вдалося завантажити дані", pomylka);
  }
  return { uroky: [], zavdannia: [], podii: [], notatky: "" };
}

let dani = zavantazhytyDani();

function zberehtyDani() {
  try {
    localStorage.setItem(KLYUCH_DANYKH, JSON.stringify(dani));
  } catch (pomylka) {
    alert("Не вдалося зберегти дані в браузері");
    console.log(pomylka);
  }
}


let obranyiDen = new Date().getDay();
if (obranyiDen === 0) obranyiDen = 1; // у неділю уроків нема, тому показуємо понеділок
let redahuvannaUrokuId = null;
let redahuvannaZavdanniaId = null;
let redahuvannaPodiiId = null;
let dataKalendaria = new Date();
let obranaData = sohodniRiadok();


//Перемикання сторінок

function pokazatyStorinku(nazva) {
  document.querySelectorAll(".storinka").forEach(function (storinka) {
    storinka.classList.toggle("aktyvna", storinka.id === "storinka-" + nazva);
  });
  document.querySelectorAll(".knopka-menyu").forEach(function (knopka) {
    knopka.classList.toggle("aktyvna", knopka.dataset.storinka === nazva);
  });
  window.scrollTo(0, 0);
}

document.querySelectorAll(".knopka-menyu").forEach(function (knopka) {
  knopka.addEventListener("click", function () {
    pokazatyStorinku(knopka.dataset.storinka);
  });
});

document.querySelectorAll("[data-perejty]").forEach(function (knopka) {
  knopka.addEventListener("click", function () {
    pokazatyStorinku(knopka.dataset.perejty);
  });
});

znaity("lohotypDodomu").addEventListener("click", function (podiia) {
  podiia.preventDefault();
  pokazatyStorinku("holovna");
});

function namaliuvatyVse() {
  namaliuvatyHolovnu();
  namaliuvatyRozklad();
  namaliuvatyZavdannia();
  namaliuvatyKalendar();
}

//Розклад

function stvorytyUrok(urok, zKnopkamy) {
  const riadok = stvorytyEl("div", "urok");
 
  const teper = new Date();
  const zaraz = nul(teper.getHours()) + ":" + nul(teper.getMinutes());
  const tsejDen = Number(urok.den) === teper.getDay();
  const jdeZaraz = tsejDen && zaraz >= urok.pochatok && zaraz < urok.kinets;
  if (jdeZaraz) riadok.classList.add("zaraz");

  const chas = stvorytyEl("div", "chas-uroku");
  chas.append(stvorytyEl("strong", "", urok.pochatok), stvorytyEl("span", "", urok.kinets));

  const info = stvorytyEl("div", "info-uroku");
  info.append(
    stvorytyEl("h3", "", urok.nazva),
    stvorytyEl("p", "", urok.kabinet ? "Кабінет: " + urok.kabinet : "Кабінет не вказано")
  );

  riadok.append(chas, info);

  if (jdeZaraz) {
    riadok.appendChild(stvorytyEl("span", "znachok-zaraz", "зараз"));
  }

  if (zKnopkamy) {
    const knopky = stvorytyEl("div", "knopky-dij");
    const redahuvaty = stvorytyEl("button", "mala-knopka", "Редагувати");
    redahuvaty.type = "button";
    redahuvaty.addEventListener("click", function () {
      redahuvatyUrok(urok.id);
    });
    const vydalyty = stvorytyEl("button", "mala-knopka chervona", "Видалити");
    vydalyty.type = "button";
    vydalyty.addEventListener("click", function () {
      vydalytyUrok(urok.id);
    });
    knopky.append(redahuvaty, vydalyty);
    riadok.appendChild(knopky);
  }

  return riadok;
}

function urokyDnia(den) {
  return dani.uroky
    .filter(function (u) { return Number(u.den) === den; })
    .sort(function (a, b) { return a.pochatok.localeCompare(b.pochatok); });
}

function namaliuvatyRozklad() {
  const vkladky = znaity("vkladkyDniv");
  vkladky.textContent = "";
  for (let den = 1; den <= 6; den++) {
    const knopka = stvorytyEl("button", "vkladka-dnia" + (den === obranyiDen ? " aktyvna" : ""), DNI[den]);
    knopka.type = "button";
    knopka.addEventListener("click", function () {
      obranyiDen = den;
      namaliuvatyRozklad();
    });
    vkladky.appendChild(knopka);
  }

  znaity("nazvaObranogoDnia").textContent = DNI[obranyiDen];
  znaity("pidkazkaDnia").textContent = "Урок додасться на день: " + DNI[obranyiDen] + "";

  const spysok = znaity("spysokUrokiv");
  spysok.textContent = "";
  const uroky = urokyDnia(obranyiDen);

  if (uroky.length === 0) {
    spysok.appendChild(stvorytyEl("div", "porozhno", "На цей день уроків поки немає."));
    return;
  }
  uroky.forEach(function (urok) {
    spysok.appendChild(stvorytyUrok(urok, true));
  });
}

function skynutyFormuUroku() {
  redahuvannaUrokuId = null;
  znaity("formaUroku").reset();
  znaity("pochatokUroku").value = "08:30";
  znaity("kinetsUroku").value = "09:15";
  znaity("zahalovokFormyUroku").textContent = "Додати урок";
  znaity("knopkaZberehtyUrok").textContent = "Додати до розкладу";
  znaity("knopkaSkasuvatyUrok").classList.add("prykhovano");
}

function redahuvatyUrok(id) {
  const urok = dani.uroky.find(function (u) { return u.id === id; });
  if (!urok) return;

  redahuvannaUrokuId = id;
  obranyiDen = Number(urok.den);
  znaity("nazvaUroku").value = urok.nazva;
  znaity("pochatokUroku").value = urok.pochatok;
  znaity("kinetsUroku").value = urok.kinets;
  znaity("kabinetUroku").value = urok.kabinet || "";
  znaity("zahalovokFormyUroku").textContent = "Редагувати урок";
  znaity("knopkaZberehtyUrok").textContent = "Зберегти зміни";
  znaity("knopkaSkasuvatyUrok").classList.remove("prykhovano");
  namaliuvatyRozklad();
  znaity("nazvaUroku").focus();
}

function vydalytyUrok(id) {
  if (!confirm("Видалити цей урок?")) return;
  dani.uroky = dani.uroky.filter(function (u) { return u.id !== id; });
  if (redahuvannaUrokuId === id) skynutyFormuUroku();
  zberehtyDani();
  namaliuvatyVse();
}

znaity("formaUroku").addEventListener("submit", function (podiia) {
  podiia.preventDefault();

  const nazva = znaity("nazvaUroku").value.trim();
  const pochatok = znaity("pochatokUroku").value;
  const kinets = znaity("kinetsUroku").value;
  const kabinet = znaity("kabinetUroku").value.trim();

  if (!nazva || !pochatok || !kinets) return;

  if (pochatok >= kinets) {
    alert("Час завершення має бути пізніше за час початку.");
    return;
  }

  const perekryttia = dani.uroky.some(function (u) {
    if (Number(u.den) !== obranyiDen) return false;
    if (u.id === redahuvannaUrokuId) return false;
    return pochatok < u.kinets && kinets > u.pochatok;
  });
  if (perekryttia) {
    alert("Цей час перетинається з іншим уроком.");
    return;
  }

  if (redahuvannaUrokuId) {
    const urok = dani.uroky.find(function (u) { return u.id === redahuvannaUrokuId; });
    if (urok) {
      urok.nazva = nazva;
      urok.pochatok = pochatok;
      urok.kinets = kinets;
      urok.kabinet = kabinet;
      urok.den = obranyiDen;
    }
  } else {
    dani.uroky.push({
      id: novyiId(),
      den: obranyiDen,
      nazva: nazva,
      pochatok: pochatok,
      kinets: kinets,
      kabinet: kabinet
    });
  }

  zberehtyDani();
  skynutyFormuUroku();
  namaliuvatyVse();
});

znaity("knopkaSkasuvatyUrok").addEventListener("click", skynutyFormuUroku);


//Головна

function pryvitannia(hodyna) {
  if (hodyna < 5) return "Доброї ночі!";
  if (hodyna < 12) return "Доброго ранку!";
  if (hodyna < 18) return "Доброго дня!";
  return "Доброго вечора!";
}

function namaliuvatyHolovnu() {
  const teper = new Date();
  znaity("vitannia").textContent = pryvitannia(teper.getHours());
  znaity("dataSohodni").textContent = DNI[teper.getDay()] + ", " + teper.getDate() + " " + MISIATSI_RODOVYI[teper.getMonth()];

  // лічильники
  const aktyvni = dani.zavdannia.filter(function (z) { return !z.vykonane; });
  znaity("kilkistUrokiv").textContent = dani.uroky.length;
  znaity("kilkistZavdan").textContent = aktyvni.length;
  znaity("kilkistPodij").textContent = dani.podii.length;

  // прогрес
  const vsioho = dani.zavdannia.length;
  const zrobleno = vsioho - aktyvni.length;
  let vidsotok = 0;
  if (vsioho > 0) vidsotok = Math.round(zrobleno / vsioho * 100);
  znaity("smuzhkaZapovnennia").style.width = vidsotok + "%";

  if (vsioho === 0) {
    znaity("tekstProgresu").textContent = "Завдань поки немає";
  } else if (vidsotok === 100) {
    znaity("tekstProgresu").textContent = "Усі завдання виконано";
  } else {
    znaity("tekstProgresu").textContent = "Виконано " + zrobleno + " з " + vsioho + " (" + vidsotok + "%)";
  }

  namaliuvatyNaiblyzhchuKontrolnu();

  // розклад на сьогодні
  const blok = znaity("rozkladSohodni");
  blok.textContent = "";
  const uroky = urokyDnia(teper.getDay());
  if (uroky.length === 0) {
    const tekst = "На сьогодні уроків немає.";
    blok.appendChild(stvorytyEl("div", "porozhno", tekst));
  } else {
    uroky.forEach(function (urok) {
      blok.appendChild(stvorytyUrok(urok, false));
    });
  }

  // перші 5 активних завдань
  const spysok = znaity("zavdanniaNaHolovnij");
  spysok.textContent = "";
  if (aktyvni.length === 0) {
    spysok.appendChild(stvorytyEl("li", "porozhno", "Активних завдань немає."));
  } else {
    aktyvni.slice(0, 5).forEach(function (zavdannia) {
      spysok.appendChild(stvorytyRiadokZavdannia(zavdannia, false));
    });
  }
}

function namaliuvatyNaiblyzhchuKontrolnu() {
  const blok = znaity("blyzhchaKontrolna");
  blok.textContent = "";

  // шукаємо контрольні, які ще не минули
  const kontrolni = dani.podii
    .filter(function (p) { return p.typ === "kontrolna" && dniDo(p.data) >= 0; })
    .sort(function (a, b) { return a.data.localeCompare(b.data); });

  if (kontrolni.length === 0) {
    blok.textContent = "Контрольних немає";
    return;
  }

    const blyzhchaData = kontrolni[0].data;
  const naTuDatu = kontrolni.filter(function (k) { return k.data === blyzhchaData; });

  const dni = dniDo(blyzhchaData);
  let koly;
  if (dni === 0) koly = "Сьогодні!";
  else if (dni === 1) koly = "Завтра";
  else koly = "Через " + dni + " " + slovoDni(dni);

  naTuDatu.forEach(function (kontrolna) {
    blok.appendChild(stvorytyEl("div", "", kontrolna.nazva));
  });
  blok.appendChild(stvorytyEl("small", "", koly + " · " + formatData(blyzhchaData)));
}


//Завдання

function pidpysTerminu(zavdannia) {
  const dni = dniDo(zavdannia.termin);
  if (zavdannia.vykonane) return { tekst: formatData(zavdannia.termin), klas: "" };
  if (dni < 0) return { tekst: "прострочено · " + formatData(zavdannia.termin), klas: " prostrocheno" };
  if (dni === 0) return { tekst: "сьогодні", klas: " terminovo" };
  if (dni === 1) return { tekst: "завтра", klas: " terminovo" };
  return { tekst: formatData(zavdannia.termin), klas: "" };
}

function stvorytyRiadokZavdannia(zavdannia, zKnopkamy) {
  const li = stvorytyEl("li", "riadok-zavdannia" + (zavdannia.vykonane ? " vykonane" : ""));

  const haluchka = document.createElement("input");
  haluchka.type = "checkbox";
  haluchka.className = "haluchka";
  haluchka.checked = Boolean(zavdannia.vykonane);
  haluchka.addEventListener("change", function () {
    zavdannia.vykonane = haluchka.checked;
    zberehtyDani();
    namaliuvatyVse();
  });

  li.append(haluchka, stvorytyEl("span", "nazva-zavdannia", zavdannia.nazva));

  if (zavdannia.termin) {
    const pidpys = pidpysTerminu(zavdannia);
    li.appendChild(stvorytyEl("small", "termin" + pidpys.klas, pidpys.tekst));
  }

  if (zKnopkamy) {
    const knopky = stvorytyEl("div", "knopky-dij");
    const redahuvaty = stvorytyEl("button", "mala-knopka", "Редагувати");
    redahuvaty.type = "button";
    redahuvaty.addEventListener("click", function () {
      redahuvatyZavdannia(zavdannia.id);
    });
    const vydalyty = stvorytyEl("button", "mala-knopka chervona", "Видалити");
    vydalyty.type = "button";
    vydalyty.addEventListener("click", function () {
      vydalytyZavdannia(zavdannia.id);
    });
    knopky.append(redahuvaty, vydalyty);
    li.appendChild(knopky);
  }

  return li;
}

function namaliuvatyZavdannia() {
  const spysok = znaity("spysokZavdan");
  spysok.textContent = "";

  if (dani.zavdannia.length === 0) {
    spysok.appendChild(stvorytyEl("li", "porozhno", "Завдань поки немає. Додай перше вище."));
    return;
  }

  const nevykonani = dani.zavdannia.filter(function (z) { return !z.vykonane; });
  const vykonani = dani.zavdannia.filter(function (z) { return z.vykonane; });
  nevykonani.concat(vykonani).forEach(function (zavdannia) {
    spysok.appendChild(stvorytyRiadokZavdannia(zavdannia, true));
  });
}

function skynutyFormuZavdannia() {
  redahuvannaZavdanniaId = null;
  znaity("formaZavdannia").reset();
  znaity("zahalovokFormyZavdannia").textContent = "Нове завдання";
  znaity("knopkaZberehtyZavdannia").textContent = "Додати завдання";
  znaity("knopkaSkasuvatyZavdannia").classList.add("prykhovano");
}

function redahuvatyZavdannia(id) {
  const zavdannia = dani.zavdannia.find(function (z) { return z.id === id; });
  if (!zavdannia) return;

  redahuvannaZavdanniaId = id;
  znaity("nazvaZavdannia").value = zavdannia.nazva;
  znaity("terminZavdannia").value = zavdannia.termin || "";
  znaity("zahalovokFormyZavdannia").textContent = "Редагувати завдання";
  znaity("knopkaZberehtyZavdannia").textContent = "Зберегти зміни";
  znaity("knopkaSkasuvatyZavdannia").classList.remove("prykhovano");
  window.scrollTo(0, 0);
  znaity("nazvaZavdannia").focus();
}

function vydalytyZavdannia(id) {
  if (!confirm("Видалити це завдання?")) return;
  dani.zavdannia = dani.zavdannia.filter(function (z) { return z.id !== id; });
  if (redahuvannaZavdanniaId === id) skynutyFormuZavdannia();
  zberehtyDani();
  namaliuvatyVse();
}

znaity("formaZavdannia").addEventListener("submit", function (podiia) {
  podiia.preventDefault();

  const nazva = znaity("nazvaZavdannia").value.trim();
  const termin = znaity("terminZavdannia").value;
  if (!nazva) return;

  if (redahuvannaZavdanniaId) {
    const zavdannia = dani.zavdannia.find(function (z) { return z.id === redahuvannaZavdanniaId; });
    if (zavdannia) {
      zavdannia.nazva = nazva;
      zavdannia.termin = termin;
    }
  } else {
    dani.zavdannia.push({ id: novyiId(), nazva: nazva, termin: termin, vykonane: false });
  }

  zberehtyDani();
  skynutyFormuZavdannia();
  namaliuvatyVse();
});

znaity("knopkaSkasuvatyZavdannia").addEventListener("click", skynutyFormuZavdannia);


//Календар

function namaliuvatyKalendar() {
  const rik = dataKalendaria.getFullYear();
  const misiats = dataKalendaria.getMonth();
  znaity("nazvaMisiatsia").textContent = MISIATSI[misiats] + " " + rik;

  const sitka = znaity("sitkaKalendaria");
  sitka.textContent = "";

  const pershyiDen = new Date(rik, misiats, 1).getDay();
  const zsuv = (pershyiDen + 6) % 7;
  const dniVMisiatsi = new Date(rik, misiats + 1, 0).getDate();

  for (let i = 0; i < zsuv; i++) {
    sitka.appendChild(stvorytyEl("div", "den-kalendaria pustyi"));
  }

  for (let den = 1; den <= dniVMisiatsi; den++) {
    const dataTekst = rik + "-" + nul(misiats + 1) + "-" + nul(den);

    const knopka = stvorytyEl("button", "den-kalendaria", String(den));
    knopka.type = "button";
    if (dataTekst === sohodniRiadok()) knopka.classList.add("sohodni");
    if (dataTekst === obranaData) knopka.classList.add("obranyi");

  
     const ePodiia = dani.podii.some(function (p) { return p.data === dataTekst; });
    const eDedlajn = dani.zavdannia.some(function (z) { return z.termin === dataTekst && !z.vykonane; });
    if (ePodiia || eDedlajn) knopka.classList.add("maie-podii");

    knopka.addEventListener("click", function () {
      obranaData = dataTekst;
      namaliuvatyKalendar();
    });
    sitka.appendChild(knopka);
  }

  namaliuvatyPodiiObranoiDaty();
}

function namaliuvatyPodiiObranoiDaty() {
  znaity("zahalovokObranoiDaty").textContent = "Події на " + formatData(obranaData);
  const blok = znaity("podiiObranoiDaty");
  blok.textContent = "";

  const podii = dani.podii.filter(function (p) { return p.data === obranaData; });
  const dedlajny = dani.zavdannia.filter(function (z) { return z.termin === obranaData && !z.vykonane; });

  if (podii.length === 0 && dedlajny.length === 0) {
    blok.appendChild(stvorytyEl("div", "porozhno", "На цю дату подій немає."));
    return;
  }

  podii.forEach(function (podiia) {
    const kontrolna = podiia.typ === "kontrolna";
    const riadok = stvorytyEl("div", "riadok-podii " + (kontrolna ? "kontrolna" : "zvychajna"));

    const info = stvorytyEl("div");
    info.append(
      stvorytyEl("strong", "", podiia.nazva),
      stvorytyEl("p", "", kontrolna ? "Контрольна / тест" : "Звичайна подія")
    );

    const knopky = stvorytyEl("div", "knopky-dij");
    const redahuvaty = stvorytyEl("button", "mala-knopka", "Редагувати");
    redahuvaty.type = "button";
    redahuvaty.addEventListener("click", function () {
      redahuvatyPodiiu(podiia.id);
    });
    const vydalyty = stvorytyEl("button", "mala-knopka chervona", "Видалити");
    vydalyty.type = "button";
    vydalyty.addEventListener("click", function () {
      vydalytyPodiiu(podiia.id);
    });
    knopky.append(redahuvaty, vydalyty);

    riadok.append(info, knopky);
    blok.appendChild(riadok);
  });

  dedlajny.forEach(function (zavdannia) {
    const riadok = stvorytyEl("div", "riadok-podii dedlajn");
    const info = stvorytyEl("div");
    info.append(
      stvorytyEl("strong", "", zavdannia.nazva),
      stvorytyEl("p", "", "Дедлайн домашнього завдання")
    );
    riadok.appendChild(info);
    blok.appendChild(riadok);
  });
}

znaity("poperednijMisiats").addEventListener("click", function () {
  dataKalendaria = new Date(dataKalendaria.getFullYear(), dataKalendaria.getMonth() - 1, 1);
  namaliuvatyKalendar();
});

znaity("nastupnijMisiats").addEventListener("click", function () {
  dataKalendaria = new Date(dataKalendaria.getFullYear(), dataKalendaria.getMonth() + 1, 1);
  namaliuvatyKalendar();
});

function skynutyFormuPodii() {
  redahuvannaPodiiId = null;
  znaity("formaPodii").reset();
  znaity("dataPodii").value = obranaData;
  znaity("zahalovokFormyPodii").textContent = "Додати подію";
  znaity("knopkaZberehtyPodiiu").textContent = "Додати подію";
  znaity("knopkaSkasuvatyPodiiu").classList.add("prykhovano");
}

function redahuvatyPodiiu(id) {
  const podiia = dani.podii.find(function (p) { return p.id === id; });
  if (!podiia) return;

  redahuvannaPodiiId = id;
  znaity("nazvaPodii").value = podiia.nazva;
  znaity("dataPodii").value = podiia.data;
  znaity("typPodii").value = podiia.typ;
  znaity("zahalovokFormyPodii").textContent = "Редагувати подію";
  znaity("knopkaZberehtyPodiiu").textContent = "Зберегти зміни";
  znaity("knopkaSkasuvatyPodiiu").classList.remove("prykhovano");
  znaity("nazvaPodii").focus();
}

function vydalytyPodiiu(id) {
  if (!confirm("Видалити цю подію?")) return;
  dani.podii = dani.podii.filter(function (p) { return p.id !== id; });
  if (redahuvannaPodiiId === id) skynutyFormuPodii();
  zberehtyDani();
  namaliuvatyVse();
}

znaity("formaPodii").addEventListener("submit", function (podiia) {
  podiia.preventDefault();

  const nazva = znaity("nazvaPodii").value.trim();
  const data = znaity("dataPodii").value;
  const typ = znaity("typPodii").value;
  if (!nazva || !data) return;

  if (redahuvannaPodiiId) {
    const stara = dani.podii.find(function (p) { return p.id === redahuvannaPodiiId; });
    if (stara) {
      stara.nazva = nazva;
      stara.data = data;
      stara.typ = typ;
    }
  } else {
    dani.podii.push({ id: novyiId(), nazva: nazva, data: data, typ: typ });
  }

  // переходимо в календарі на місяць цієї події
  obranaData = data;
  const chastyny = data.split("-");
  dataKalendaria = new Date(Number(chastyny[0]), Number(chastyny[1]) - 1, 1);

  zberehtyDani();
  skynutyFormuPodii();
  namaliuvatyVse();
});

znaity("knopkaSkasuvatyPodiiu").addEventListener("click", skynutyFormuPodii);


//Нотатки

znaity("poleNotatok").value = dani.notatky;

znaity("poleNotatok").addEventListener("input", function () {
  dani.notatky = znaity("poleNotatok").value;
  zberehtyDani();
  const teper = new Date();
  znaity("statusNotatok").textContent = "Збережено о " + nul(teper.getHours()) + ":" + nul(teper.getMinutes());
});

function start() {
  znaity("dataPodii").value = sohodniRiadok();
  namaliuvatyVse();

  // оновлюємо раз на хвилину, щоб підсвічувався урок, який іде зараз
  setInterval(namaliuvatyHolovnu, 60000);
}

start();
