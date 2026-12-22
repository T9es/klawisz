// Koszyk, wyszukiwarka i formularz w statycznej wersji sklepu.
const KLUCZ = "klawisz-koszyk";
const koszyk = () => JSON.parse(localStorage.getItem(KLUCZ) || "{}");
const zapisz = (dane) => localStorage.setItem(KLUCZ, JSON.stringify(dane));

function licznik() {
  const ile = Object.values(koszyk()).reduce((suma, p) => suma + p.ile, 0);
  document.querySelector(".skroty a:last-child").textContent = `Koszyk (${ile})`;
}

function komunikat(tekst) {
  let p = document.querySelector(".komunikat");
  if (!p) {
    p = document.createElement("p");
    p.className = "komunikat";
    p.setAttribute("role", "status");
    document.querySelector("#tresc").prepend(p);
  }
  p.textContent = tekst;
}

document.querySelectorAll("form.zakup").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const karta = form.closest(".produkt");
    const nazwa = karta.querySelector("h3").textContent;
    const cena = parseInt(form.querySelector("strong").textContent, 10);
    const dane = koszyk();
    dane[nazwa] = { cena, ile: (dane[nazwa]?.ile || 0) + 1 };
    zapisz(dane);
    location.href = form.dataset.koszyk + "?dodano=" + encodeURIComponent(nazwa);
  });
});

const formularz = document.querySelector("#kontakt form");
if (formularz) {
  formularz.addEventListener("submit", (e) => {
    e.preventDefault();
    formularz.reset();
    komunikat("Dziękujemy, wiadomość została przyjęta.");
    document.querySelector(".komunikat").scrollIntoView({ block: "center" });
  });
}

const parametry = new URLSearchParams(location.search);
const fraza = (parametry.get("q") || "").trim();
if (fraza && document.querySelector("#sklep")) {
  document.querySelector("#q").value = fraza;
  document.querySelector("#sklep h2").textContent = `Wyniki dla „${fraza}”`;
  let ile = 0;
  document.querySelectorAll(".produkt").forEach((karta) => {
    const pasuje = (karta.textContent + karta.dataset.kategoria).toLowerCase().includes(fraza.toLowerCase());
    karta.hidden = !pasuje;
    ile += pasuje;
  });
  if (!ile) {
    const p = document.createElement("p");
    p.className = "col-12";
    p.textContent = "Nic nie znaleźliśmy. Wybierz kategorię powyżej.";
    document.querySelector("#sklep .row").append(p);
  }
}

const pelny = document.querySelector("#koszyk-pelny");
if (pelny) {
  const pozycje = Object.entries(koszyk());
  pelny.hidden = !pozycje.length;
  document.querySelector("#koszyk-pusty").hidden = pozycje.length > 0;
  const dodaj = (wiersz, tekst) => (wiersz.insertCell().textContent = tekst);
  let suma = 0;
  pozycje.forEach(([nazwa, p]) => {
    const wiersz = pelny.querySelector("tbody").insertRow();
    [nazwa, p.ile, `${p.cena * p.ile} zł`].forEach((t) => dodaj(wiersz, t));
    suma += p.cena * p.ile;
  });
  pelny.querySelector("#suma").textContent = `${suma} zł`;
  pelny.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    localStorage.removeItem(KLUCZ);
    location.href = location.pathname;
  });
  if (parametry.get("dodano") && pozycje.length) komunikat("Dodano do koszyka: " + parametry.get("dodano"));
}
licznik();
