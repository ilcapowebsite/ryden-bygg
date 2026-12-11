// =========================================================
// RYDÉN BYGG – FUNKTIONER (samma fil för engelska och svenska sidan)
// 1. Mobilmeny             5. Projektfilter
// 2. Sidhuvud vid scroll   6. Priskalkyl med ROT
// 3. Aktiv menylänk        7. Formulärkontroll
// 4. "Begär offert"-länkar 8. Öppet nu + årtal
// =========================================================

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// Språk: <html lang="sv"> = svenska, annars engelska
const SV = document.documentElement.lang === "sv";
const T = SV ? {
  cur: (n) => n.toLocaleString("sv-SE") + " kr",
  notIncl: "Ej medräknat",
  labelRot: "Ungefärligt pris efter ROT-avdrag",
  label: "Ungefärligt pris",
  req: "Fyll i det här fältet.",
  email: "Ange en giltig e-postadress, till exempel namn@mail.se.",
  tel: "Ange ett telefonnummer så att vi kan ringa upp.",
  msg: "Beskriv projektet med minst 10 tecken.",
  consent: "Kryssa i rutan så att vi får spara dina uppgifter.",
  check: "Kontrollera de markerade fälten.",
  ok: (name) => `Tack${name ? ", " + name : ""}! Vi ringer upp inom en arbetsdag för att boka platsbesök.`,
  demo: " (Demo: inget skickas. På den riktiga sidan går förfrågan till Rydén Bygg, som ringer upp dig.)",
  open: "Öppet nu", closed: "Stängt nu"
} : {
  cur: (n) => n.toLocaleString("en-GB") + " SEK",
  notIncl: "Not included",
  labelRot: "Rough price after ROT deduction",
  label: "Rough price",
  req: "Please fill in this field.",
  email: "Enter a valid email address, for example name@mail.com.",
  tel: "Enter a phone number so we can call you back.",
  msg: "Describe the project in at least 10 characters.",
  consent: "Tick the box so we're allowed to store your details.",
  check: "Please check the highlighted fields.",
  ok: (name) => `Thanks${name ? ", " + name : ""}! We'll call you within one working day to book a site visit.`,
  demo: " (Demo: nothing is sent. On the real site your request goes to Rydén Bygg, who will call you back.)",
  open: "Open now", closed: "Closed now"
};
const DEMO = true; // Sätt till false när formuläret är kopplat till t.ex. Formspree.
const kr = (n) => T.cur(Math.round(n / 1000) * 1000); // avrundat till närmaste tusental

/* 1. MOBILMENY */
const header = $("header.site");
const tg = $(".tg");
const menu = $("#menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  tg.setAttribute("aria-expanded", open);
}
tg.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); tg.focus(); }
});
document.addEventListener("click", (e) => {
  if (menu.classList.contains("open") && !header.contains(e.target)) setMenu(false);
});
// Stäng menyn om skärmen blir bred (1100px = samma brytpunkt som i style.css)
window.matchMedia("(min-width: 1100px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

/* 2. SIDHUVUD VID SCROLL: skugga när man scrollat ner */
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* 3. AKTIV MENYLÄNK: markerar avsnittet som syns (Krug: "var är jag?") */
const navLinks = $$("#menu a");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = entry.target.id ? "#" + entry.target.id : null;
    navLinks.forEach((link) => {
      const on = link.getAttribute("href") === target;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section").forEach((s) => observer.observe(s));

/* 4. "BEGÄR OFFERT"-LÄNKAR: väljer rätt projekttyp i formuläret */
const serviceSelect = $("#service");
$$("[data-service]").forEach((link) => {
  link.addEventListener("click", () => { serviceSelect.value = link.dataset.service; });
});

/* 5. PROJEKTFILTER */
$("#pf").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#pf button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  $$("#pg figure").forEach((f) => { f.hidden = b.dataset.f !== "alla" && f.dataset.c !== b.dataset.f; });
});

/* 6. PRISKALKYL MED ROT
   Varje projekttyp har: pris per m² (lågt, högt) och hur stor del som är arbete.
   ROT = 30 % av arbetskostnaden, max 50 000 kr per person och år.
   Kontrollera aktuella regler hos Skatteverket innan sidan används på riktigt. */
const ROT_RATE = 0.30;
const ROT_MAX_PER_PERSON = 50000;
const ty = $("#ty"), m2 = $("#m2"), rot = $("#rot");

function priceFor(perM2, area, std, labourShare, persons) {
  const total = perM2 * area * std;
  const deduction = Math.min(total * labourShare * ROT_RATE, ROT_MAX_PER_PERSON * persons);
  return { total, deduction, toPay: total - deduction };
}

function estimate() {
  const [lo, hi, share] = ty.value.split(",").map(Number);
  const area = +m2.value;
  const std = +$("input[name=std]:checked").value;
  const persons = +rot.value;
  $("#mv").textContent = area;

  const a = priceFor(lo, area, std, share, persons);
  const b = priceFor(hi, area, std, share, persons);
  $("#er").textContent = kr(a.toPay) + " – " + kr(b.toPay);
  $("#er-before").textContent = kr(a.total) + " – " + kr(b.total);
  $("#er-rot").textContent = persons ? "− " + kr(a.deduction) + " – " + kr(b.deduction) : T.notIncl;
  $(".result-label").textContent = persons ? T.labelRot : T.label;
}
$("#calc").addEventListener("input", estimate);
$("#calc").addEventListener("submit", (e) => e.preventDefault()); // Enter ska inte ladda om sidan
estimate();

// "Få ett fast pris" fyller i projekttypen i formuläret (data-svc på alternativen, samma på båda språken)
$("#calc-cta").addEventListener("click", () => {
  serviceSelect.value = ty.options[ty.selectedIndex].dataset.svc || "";
});

/* 7. FORMULÄRKONTROLL (fungerar för alla formulär med data-form) */
const rules = {
  req: (e) => e.value.trim() ? "" : T.req,
  email: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value.trim()) ? "" : T.email,
  tel: (e) => e.value.replace(/\D/g, "").length >= 7 ? "" : T.tel,
  msg: (e) => e.value.trim().length >= 10 ? "" : T.msg,
  consent: (e) => e.checked ? "" : T.consent
};

$$("form[data-form]").forEach((f) => {
  const fields = [...f.querySelectorAll("[data-v]")];
  const check = (el) => {
    const msg = rules[el.dataset.v](el);
    const err = el.closest(".f")?.querySelector(".err");
    if (err) err.textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  };
  f.addEventListener("focusout", (e) => { if (e.target.dataset?.v) check(e.target); });
  f.addEventListener("input", (e) => { if (e.target.getAttribute?.("aria-invalid") === "true") check(e.target); });
  f.addEventListener("change", (e) => { if (e.target.getAttribute?.("aria-invalid") === "true") check(e.target); });

  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const status = f.querySelector(".st");
    const hp = f.querySelector(".hp input");
    let first = null;
    fields.forEach((el) => { if (!check(el) && !first) first = el; });
    if (first) {
      status.className = "st bad";
      status.textContent = T.check;
      first.focus();
      return;
    }
    // Honeypot ifyllt = robot. Låtsas att allt gick bra men skicka inget.
    // (Här skulle det riktiga formuläret skickas, t.ex. med fetch till Formspree, om !hp.value.)
    const name = (f.querySelector("[autocomplete=name]")?.value || "").trim().split(/\s+/)[0];
    status.className = "st good";
    status.textContent = T.ok(name) + (DEMO && !(hp && hp.value) ? T.demo : "");
    f.reset();
    fields.forEach((el) => el.removeAttribute("aria-invalid"));
  });
});

/* 8. ÖPPET NU + ÅRTAL */
const HOURS = { 1: [7, 16], 2: [7, 16], 3: [7, 16], 4: [7, 16], 5: [7, 16] }; // måndag = 1, söndag = 0
(function showOpen() {
  const now = new Date(), h = HOURS[now.getDay()], t = now.getHours() + now.getMinutes() / 60;
  const open = !!h && t >= h[0] && t < h[1];
  $$("[data-open]").forEach((el) => {
    el.classList.toggle("on", open);
    el.textContent = open ? T.open : T.closed;
  });
})();
$$(".y").forEach((e) => (e.textContent = new Date().getFullYear()));
