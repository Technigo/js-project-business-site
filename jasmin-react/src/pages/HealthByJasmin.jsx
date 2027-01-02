import emailjs from "@emailjs/browser";
import { createClient } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";

import "../styles/app.css";

/* ===== 1. INSTÄLLNINGAR ===== */

const supabase = createClient(
  "https://besnxjxiadkapxgmabdz.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlc254anhpYWRrYXB4Z21hYmR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2NzY0OTIsImV4cCI6MjA5NDI1MjQ5Mn0.VEH6QtlFEieEYtQTuWvXPNPVwAB_Lw19wk-NGYz0oNY",
);

const EMAILJS_SERVICE_ID = "service_mjw4cpb";
const EMAILJS_TEMPLATE = "template_8rmxsm9";
const EMAILJS_PUBLIC_KEY = "y7Yu8QbgFj3NM0VeM";
const ADDRESS = "Södermalm, Åsögatan 166 (dusch finns)";
const HERO_IMAGES = ["/assets/ayurveda.jpg", "/assets/ashtanga.jpeg"];

/* ===== 2. BOKNINGSTIDER ===== */

const LENGTH = 55; // behandling, minuter
const BREAK = 15; // paus mellan behandlingar

const toMin = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
const toStr = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const makeSlot = (t) => ({ t, e: toStr(toMin(t) + LENGTH) });

// Onsdagar: start var 15:e minut, slut senast 20:45
const WED_SLOTS = [];
for (let m = toMin("18:00"); m + LENGTH <= toMin("20:45"); m += 15) {
  WED_SLOTS.push(makeSlot(toStr(m)));
}

// Månad 0 = januari
const ENTRIES = [
  ...[6, 13, 20, 27].map((d) => [new Date(2027, 0, d), WED_SLOTS]),
  ...[3, 10, 17, 24].map((d) => [new Date(2027, 1, d), WED_SLOTS]),
].flatMap(([date, slots]) => slots.map((slot) => ({ date, slot })));

// Svenska månader används i databasen och mejlet
const SV_MONTHS = "jan feb mar apr maj jun jul aug sep okt nov dec".split(" ");

/* ===== 3. TEXTER ===== */

const TRANSLATIONS = {
  sv: {
    nav: {
      aboutMe: "Om mig",
      yoga: "Yoga",
      ayurveda: "Ayurveda",
      book: "Boka",
    },
    buttons: { book: "Boka", interest: "Intresseanmälan" },
    home: {
      treatLabel: "Boka",
      treatTitle: "Behandlingar",
      treatLink: "Boka →",
    },
    hero: {
      eyebrow: "Yoga & Ayurveda · Stockholm · 2015",
      sub: "Massage, rådgivning och yogaklasser i Stockholm.",
      scrollLabel: "Scrolla ned",
    },
    about: {
      label: "Om mig",
      p1: "Det är jag som är Jasmin, personen bakom Health by Jasmin, ett företag baserat i Stockholm, Sverige. Jag har praktiserat Ayurveda och Yoga sedan 2011. Det som först drog mig till praktikerna var strukturen, rytmen och sättet som de båda sätter saker i fokus, ibland mjukt, ibland med kraft.",
      p2: "Jag förälskade mig i deras holistiska förhållningssätt och hur de utmanar dig att se på dig själv och dina vanor. År 2015 startade jag Health by Jasmin för att kunna dela det som resonerat hos mig under åren.",
      p3: "Det här gör jag i små doser genom yogaklasser, ayurvediska behandlingar och rådgivning. Välkommen!",
    },
    ayurveda: {
      label: "Hälsa & välmående",
      p1: "Ayurveda ger oss kunskap och verktyg för att stärka och läka oss själva, både fysiskt och mentalt. Det är ett holistiskt förhållningssätt till hälsa med rötter i Indien och har över 6000 år av historik och tradition bakom sig.",
      p2: "Den kanske mest kända delen inom Ayurveda är tri-dosha teorin som beskriver tre energier, fysiska och mentala, så kallade doshor: Vata, Pitta och Kapha. Man tror att allting består av dessa tre energier och att de påverkar oss, våra relationer, vår omgivning och mycket mer.",
      massageTitle: "Ayurvedisk massage",
      massageP1:
        "En av de finaste delarna i Ayurveda är behandlingarna. De är värmande och djupt lugnande och utförs med varm sesamolja eller eteriska oljor, beroende på val av behandling.",
      massageP2:
        "Vi masserar huvud, ansikte, fram- och baksida av kroppen inklusive fötter.",
      radgivningTitle: "Ayurvedisk rådgivning",
      radgivningP1:
        "En individuell rådgivning där vi läser din puls och egenskaper som tillhör vata, pitta och kapha. Utifrån pulsen samtalar vi om ditt välmående och din livsstil. Rådgivningen avslutas med att du får råd och tips, baserade på både puls och samtal, som stödjer dig. Det kan handla om andningsövning, sömn, dygnsrytm och mat.",
    },
    yoga: { label: "Klasser", intro: "Yogaklasser kommer snart." },
    treatments: [
      {
        id: "abhyanga",
        name: "Abhyanga",
        price: "750 kr",
        description:
          "Klassisk helkroppsmassage med varm sesamolja i långa, mjuka drag, från huvud till fötter. Ger återhämtning, grundning och ro, och mjukar upp muskler och leder.",
      },
      {
        id: "vishesh",
        name: "Vishesh",
        price: "750 kr",
        description:
          "Som Abhyanga, men med fastare tryck och lite högre tempo. Når djupare spänningar, ökar cirkulationen och ger lätthet i kropp och sinne.",
      },
      {
        id: "marma",
        name: "Marma",
        price: "750 kr",
        description:
          "Börjar med samtal och pulsläsning. Sedan en subtil beröring över marmapunkter, valda efter din dosha, med fokus på huvud, hjärta, mage, knän och fötter. Balanserar doshan och ger ofta djup återhämtning.",
      },
      {
        id: "halsradgivning",
        name: "Ayurvedisk hälsorådgivning",
        price: "695 kr",
        description:
          "Enskilt samtal där jag läser din puls och din konstitution. Du får enkla, personliga råd om kost, sömn och rutiner.",
      },
    ],
    bookPage: {
      label: "Boka",
      title: "Boka din tid",
      colLabel: "Välj vad du vill boka",
      openLabel: "Boka",
      closeLabel: "Stäng",
      rows: [
        {
          id: "massage",
          type: "Ayurvedisk massage",
          loc: "(Södermalm, Åsögatan 166 · dusch finns)",
          time: "55 min",
        },
        {
          id: "radgivning",
          type: "Ayurvedisk hälsorådgivning",
          loc: "(Södermalm, Åsögatan 166)",
          time: "55 min",
        },
        {
          id: "kurs",
          type: "Yoga",
          loc: "",
          time: "Kommer snart",
        },
      ],
      courseText:
        "Yogaklasser kommer snart. Skicka en intresseanmälan så hör jag av mig.",
      courseMailLabel: "Skicka intresseanmälan",
      courseMailSubject: "Intresseanmälan Yoga",
    },
    booking: {
      andra: "Ändra",
      tillbaka: "Tillbaka",
      bekrafta: "Bekräfta bokning",
      skickar: "Skickar...",
      name: "Namn",
      namePh: "För- och efternamn",
      email: "E-post",
      emailPh: "din@email.se",
      phone: "Telefon",
      phonePh: "07X XXX XX XX",
      betalning: "Betalning",
      betalningTitle: "Swish eller faktura",
      betalningDesc:
        "Betalning sker via Swish eller faktura. Faktura finns för dig som vill använda friskvårdsbidrag.",
      fullbooked: "Bokad",
      confirmTitle: "Bokning bekräftad",
      confirmSub: (name) => `Tack ${name}! Din bokning är registrerad.`,
      confirmEmailNote:
        "Du har fått ett bekräftelsemejl till den e-postadress du angav i bokningen.",
      confirmTreatment: "Behandling",
      confirmDate: "Datum",
      confirmTime: "Tid",
      confirmAddress: "Adress",
      errorMsg: "Något gick fel. Kontakta healthbyjasmin@gmail.com",
      slotTakenMsg:
        "Den här tiden bokades precis av någon annan. Välj en annan tid.",
      behandlingHint: "Välj en behandling ovan för att gå vidare.",
      stepTreatmentTime: "Behandling & tid",
      stepDetails: "Uppgifter",
      nextSlotsLabel: "Nästa lediga tider",
      showAllDates: "Visa alla datum ↓",
      hideAllDates: "Dölj alla datum ↑",
      noSlotsMsg:
        "Inga lediga tider just nu – hör av dig på Instagram eller mail.",
    },
    months: SV_MONTHS,
    days: ["Sön", "Mån", "Tis", "Ons", "Tor", "Fre", "Lör"],
    footer: {
      location: "Stockholm",
      tagline: "Yoga & Ayurveda · Stockholm",
      copyright: "© 2015 Health by Jasmin",
      instagramHandle: "@healthbyjasmin",
    },
  },

  en: {
    nav: {
      aboutMe: "About me",
      yoga: "Yoga",
      ayurveda: "Ayurveda",
      book: "Book",
    },
    buttons: { book: "Book", interest: "Register interest" },
    home: { treatLabel: "Book", treatTitle: "Treatments", treatLink: "Book →" },
    hero: {
      eyebrow: "Yoga & Ayurveda · Stockholm · 2015",
      sub: "Massage, consultation and yoga classes in Stockholm.",
      scrollLabel: "Scroll down",
    },
    about: {
      label: "About me",
      p1: "I am Jasmin, the person behind Health by Jasmin, a business based in Stockholm, Sweden. I have practised Ayurveda and Yoga since 2011. What first drew me to both practices was the structure, the rhythm and the way they both bring things into focus, sometimes gently, sometimes with force.",
      p2: "I fell in love with their holistic approach and how they challenge you to look at yourself and your habits. In 2015 I started Health by Jasmin to share what has resonated with me over the years.",
      p3: "I do this in small doses through yoga classes, ayurvedic treatments and consultations. Welcome!",
    },
    ayurveda: {
      label: "Health & wellbeing",
      p1: "Ayurveda gives us knowledge and tools to strengthen and heal ourselves, both physically and mentally. It is a holistic approach to health with roots in India and more than 6,000 years of history and tradition behind it.",
      p2: "Perhaps the best-known part of Ayurveda is the tri-dosha theory, which describes three energies, both physical and mental, called the doshas: Vata, Pitta and Kapha. It is believed that everything is made up of these three energies and that they affect us, our relationships, our surroundings and much more.",
      massageTitle: "Ayurvedic massage",
      massageP1:
        "One of the most beautiful parts of Ayurveda is the treatments. They are warming and deeply soothing and are performed with warm sesame oil or essential oils, depending on the treatment you choose.",
      massageP2:
        "We massage the head, face, front and back of the body, including the feet.",
      radgivningTitle: "Ayurvedic consultation",
      radgivningP1:
        "An individual consultation where we read your pulse and the qualities belonging to vata, pitta and kapha. Based on the pulse, we talk about your wellbeing and your lifestyle. The consultation ends with advice and tips, based on both the pulse and the conversation, to support you. It can be about breathing exercises, sleep, daily rhythm and food.",
    },
    yoga: { label: "Classes", intro: "Yoga classes are coming soon." },
    treatments: [
      {
        id: "abhyanga",
        name: "Abhyanga",
        price: "750 kr",
        description:
          "Classic full-body massage with warm sesame oil in long, soft strokes, from head to feet. Brings recovery, grounding and calm, and softens muscles and joints.",
      },
      {
        id: "vishesh",
        name: "Vishesh",
        price: "750 kr",
        description:
          "Like Abhyanga, but with firmer pressure and a slightly faster pace. Reaches deeper tension, boosts circulation and brings lightness to body and mind.",
      },
      {
        id: "marma",
        name: "Marma",
        price: "750 kr",
        description:
          "Begins with a conversation and pulse reading. Then a subtle touch over marma points, chosen for your dosha, focusing on the head, heart, stomach, knees and feet. Balances the dosha and often brings deep recovery.",
      },
      {
        id: "halsradgivning",
        name: "Ayurvedic health consultation",
        price: "695 kr",
        description:
          "Individual session where I read your pulse and constitution. You get simple, personal advice on food, sleep and routines.",
      },
    ],
    bookPage: {
      label: "Book",
      title: "Book your time",
      colLabel: "Choose what you want to book",
      openLabel: "Book",
      closeLabel: "Close",
      rows: [
        {
          id: "massage",
          type: "Ayurvedic massage",
          loc: "(Södermalm, Åsögatan 166 · shower available)",
          time: "55 min",
        },
        {
          id: "radgivning",
          type: "Ayurvedic health consultation",
          loc: "(Södermalm, Åsögatan 166)",
          time: "55 min",
        },
        {
          id: "kurs",
          type: "Yoga",
          loc: "",
          time: "Coming soon",
        },
      ],
      courseText:
        "Yoga classes are coming soon. Register your interest and I will get back to you.",
      courseMailLabel: "Send expression of interest",
      courseMailSubject: "Interest in Yoga",
    },
    booking: {
      andra: "Change",
      tillbaka: "Back",
      bekrafta: "Confirm booking",
      skickar: "Sending...",
      name: "Name",
      namePh: "First and last name",
      email: "Email",
      emailPh: "your@email.com",
      phone: "Phone",
      phonePh: "07X XXX XX XX",
      betalning: "Payment",
      betalningTitle: "Swish or invoice",
      betalningDesc:
        "Payment via Swish or invoice. Invoice is available for those who want to use their wellness benefit (friskvårdsbidrag).",
      fullbooked: "Booked",
      confirmTitle: "Booking confirmed",
      confirmSub: (name) => `Thank you ${name}! Your booking is registered.`,
      confirmEmailNote:
        "A confirmation email has been sent to the email address you provided.",
      confirmTreatment: "Treatment",
      confirmDate: "Date",
      confirmTime: "Time",
      confirmAddress: "Address",
      errorMsg: "Something went wrong. Contact healthbyjasmin@gmail.com",
      slotTakenMsg:
        "This time was just booked by someone else. Please choose another time.",
      behandlingHint: "Choose a treatment above to continue.",
      stepTreatmentTime: "Treatment & time",
      stepDetails: "Your details",
      nextSlotsLabel: "Next available times",
      showAllDates: "Show all dates ↓",
      hideAllDates: "Hide all dates ↑",
      noSlotsMsg:
        "No available times right now – reach out on Instagram or email.",
    },
    months: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    footer: {
      location: "Stockholm",
      tagline: "Yoga & Ayurveda · Stockholm",
      copyright: "© 2015 Health by Jasmin",
      instagramHandle: "@healthbyjasmin",
    },
  },
};
/* ===== 4. MENY ===== */

function Navbar({ t, lang, setLang }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <a href="#top" className="nav-logo-link" onClick={close}>
        <img
          src="/assets/lightlogo.png"
          alt="Health by Jasmin logotyp"
          className="logo"
        />
      </a>

      <button
        className={`hamburger${menuOpen ? " toggle" : ""}`}
        onClick={() => setMenuOpen((o) => !o)}
        aria-label={t.nav.aboutMe}
      >
        <span />
        <span />
        <span />
      </button>

      <ul className={`nav-links${menuOpen ? " nav-active" : ""}`}>
        <li>
          <a href="#om-mig" onClick={close}>
            {t.nav.aboutMe}
          </a>
        </li>
        <li>
          <a href="#ayurveda" onClick={close}>
            {t.nav.ayurveda}
          </a>
        </li>
        <li>
          <a href="#yoga" onClick={close}>
            {t.nav.yoga}
          </a>
        </li>
        <li className="nav-book-mobile">
          <a
            href="#boka"
            onClick={close}
            className="nav-book-btn"
            style={{ display: "inline-flex" }}
          >
            {t.nav.book}
          </a>
        </li>
      </ul>

      <a href="#boka" className="nav-book-btn nav-book-desktop" onClick={close}>
        {t.nav.book}
      </a>

      <button
        className="lang-toggle"
        onClick={() => {
          setLang(lang === "sv" ? "en" : "sv");
          close();
        }}
        aria-label="Switch language"
      >
        {lang === "sv" ? "EN" : "SV"}
      </button>
    </nav>
  );
}

/* ===== 5. BOKNINGSFORMULÄR ===== */

const fmtDate = (d) =>
  `${d.getDate()} ${SV_MONTHS[d.getMonth()]} ${d.getFullYear()}`;

// Krockar tiden med en bokning (inklusive paus)?
const clashes = (bookings, date, slot) =>
  bookings.some(
    (r) =>
      r.date === date &&
      r.time &&
      Math.abs(toMin(slot.t) - toMin(r.time)) < LENGTH + BREAK,
  );

// Mindre än 24 timmar kvar?
const isTooSoon = (date, time) =>
  new Date(date).setHours(0, toMin(time), 0, 0) - Date.now() <
  24 * 60 * 60 * 1000;

function Booking({ t, slotPrefix, treatmentIds, onDone }) {
  const b = t.booking;
  const treatments = t.treatments.filter((tr) => treatmentIds.includes(tr.id));

  const [dateIdx, setDateIdx] = useState(null);
  const [treatment, setTreatment] = useState(
    treatments.length === 1 ? treatments[0].id : null,
  );
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [bookings, setBookings] = useState([]);
  const [step, setStep] = useState("select"); // "select" | "form" | "done"
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [slotTaken, setSlotTaken] = useState(false);
  const [showAllDates, setShowAllDates] = useState(false);

  const formRef = useRef(null);
  const datesRef = useRef(null);
  const confirmRef = useRef(null);
  const prevStep = useRef(null);

  // Scrolla till rätt ställe när steget ändras
  useEffect(() => {
    const smooth = { behavior: "smooth", block: "start" };
    if (step === "form") formRef.current?.scrollIntoView(smooth);
    if (step === "select" && prevStep.current === "form")
      datesRef.current?.scrollIntoView(smooth);
    if (step === "done")
      confirmRef.current?.scrollIntoView({ ...smooth, block: "center" });
    prevStep.current = step;
  }, [step]);

  // Stäng 10 sek efter bekräftelsen
  useEffect(() => {
    if (step !== "done") return;
    const timer = setTimeout(onDone, 10000);
    return () => clearTimeout(timer);
  }, [step]);

  // Hämta redan bokade tider
  useEffect(() => {
    supabase
      .from("bookings")
      .select("date, time")
      .then(({ data }) => data && setBookings(data));
  }, []);

  const isUnavailable = ({ date, slot }) =>
    isTooSoon(date, slot.t) || clashes(bookings, fmtDate(date), slot);

  const nextAvailable = ENTRIES.map((entry, i) => ({ ...entry, i }))
    .filter((entry) => !isUnavailable(entry))
    .slice(0, 8);

  const selected = ENTRIES[dateIdx];
  const selectedDate = selected?.date;
  const slot = selected?.slot;
  const selectedTreatment = treatments.find((tr) => tr.id === treatment);
  const currentStep = step === "form" ? 2 : 1;
  const formValid =
    form.name.trim().length > 1 &&
    form.email.includes("@") &&
    form.phone.trim().length >= 8 &&
    selectedTreatment;

  function handleDate(i) {
    setDateIdx(i);
    setSlotTaken(false);
    setStep("form");
  }

  function selectTreatment(id) {
    setTreatment(id);
    if (selected) setStep("form");
  }

  const handleField = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  async function submit() {
    setSending(true);
    setSendError(false);
    setSlotTaken(false);

    const dateStr = fmtDate(selectedDate);
    const timeStr = `${slot.t}–${slot.e}`;
    const fullName = form.name.trim();

    try {
      // Kolla en sista gång att tiden är ledig
      const { data: sameDay, error: readError } = await supabase
        .from("bookings")
        .select("date, time")
        .eq("date", dateStr);
      if (readError) throw readError;
      if (clashes(sameDay, dateStr, slot)) {
        setBookings((prev) => [...prev, ...sameDay]);
        setSlotTaken(true);
        return;
      }

      const { data: ins, error } = await supabase
        .from("bookings")
        .insert({
          slot_key: `${slotPrefix}-${selectedDate.toLocaleDateString("sv-SE")}-${slot.t}`,
          customer_email: form.email,
          customer_name: fullName,
          treatment: selectedTreatment.name,
          date: dateStr,
          time: timeStr,
        })
        .select("booking_id")
        .single();
      if (error) throw error;

      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE,
        {
          customer_name: fullName,
          customer_email: form.email,
          customer_phone: form.phone,
          treatment: `${selectedTreatment.name} (55 min)`,
          date: dateStr,
          time: timeStr,
          address: ADDRESS,
          booking_id: ins.booking_id,
        },
        EMAILJS_PUBLIC_KEY,
      );

      setBookings((prev) => [...prev, { date: dateStr, time: timeStr }]);
      setStep("done");
    } catch (err) {
      console.error(err);
      setSendError(true);
    } finally {
      setSending(false);
    }
  }

  if (step === "done") {
    const rows = [
      [b.confirmTreatment, selectedTreatment.name],
      [
        b.confirmDate,
        `${selectedDate.getDate()} ${t.months[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`,
      ],
      [b.confirmTime, `${slot.t}–${slot.e}`],
      [b.confirmAddress, ADDRESS],
    ];
    return (
      <div className="booking-wrap">
        <div className="booking-confirm" ref={confirmRef}>
          <p className="booking-confirm-title">{b.confirmTitle}</p>
          <p className="booking-confirm-sub">
            {b.confirmSub(form.name.trim().split(" ")[0])}
          </p>
          <div className="booking-confirm-details">
            {rows.map(([label, value]) => (
              <div key={label} className="bcd-row">
                <span className="bcd-label">{label}</span>
                <span className="bcd-value">{value}</span>
              </div>
            ))}
          </div>
          <p className="booking-confirm-email-note">{b.confirmEmailNote}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-wrap">
      <div className="booking-stepper">
        <div
          className={`bks-step bks-active${currentStep > 1 ? " bks-done" : ""}`}
        >
          <span className="bks-num">{currentStep > 1 ? "✓" : "1"}</span>
          <span className="bks-label">{b.stepTreatmentTime}</span>
        </div>
        <div className="bks-line" />
        <div className={`bks-step${currentStep === 2 ? " bks-active" : ""}`}>
          <span className="bks-num">2</span>
          <span className="bks-label">{b.stepDetails}</span>
        </div>
      </div>

      {step === "select" && (
        <>
          {treatments.length > 1 && (
            <div className="booking-treatments">
              <div className="treatment-pick-grid">
                {treatments.map((tr) => (
                  <button
                    key={tr.id}
                    className={`treatment-pick-card${treatment === tr.id ? " selected" : ""}`}
                    onClick={() => selectTreatment(tr.id)}
                  >
                    <div className="tpc-top">
                      <span className="treatment-pick-name">{tr.name}</span>
                      <span className="treatment-pick-price">{tr.price}</span>
                    </div>
                    <span className="treatment-pick-desc">
                      {tr.description}
                    </span>
                  </button>
                ))}
              </div>
              {!treatment && (
                <p className="booking-treatment-hint">{b.behandlingHint}</p>
              )}
            </div>
          )}

          <div className="booking-next-slots" ref={datesRef}>
            <p className="booking-row-label">{b.nextSlotsLabel}</p>
            {nextAvailable.length === 0 ? (
              <p className="booking-no-slots">{b.noSlotsMsg}</p>
            ) : (
              <div className="next-slot-row">
                {nextAvailable.map(({ i, date, slot }) => (
                  <button
                    key={i}
                    className={`next-slot-btn${dateIdx === i ? " selected" : ""}`}
                    disabled={!treatment}
                    onClick={() => handleDate(i)}
                  >
                    <span className="nsb-day">{t.days[date.getDay()]}</span>
                    <span className="nsb-date">
                      {date.getDate()} {t.months[date.getMonth()]}
                    </span>
                    <span className="nsb-time">{slot.t}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              className="booking-show-all"
              onClick={() => setShowAllDates((p) => !p)}
            >
              {showAllDates ? b.hideAllDates : b.showAllDates}
            </button>

            {showAllDates && (
              <div className="dates-grid" style={{ marginTop: "1rem" }}>
                {[...new Set(ENTRIES.map((e) => e.date))].map((date) => (
                  <div
                    key={date.getTime()}
                    className="dates-grid-row"
                    style={{ display: "flex", flexWrap: "wrap", gap: 8 }}
                  >
                    <div className="dates-grid-label">
                      <span className="dgr-wd">{t.days[date.getDay()]}</span>
                      <span className="dgr-dd">{date.getDate()}</span>
                      <span className="dgr-mo">
                        {t.months[date.getMonth()]}
                      </span>
                    </div>
                    {ENTRIES.map((entry, i) => {
                      if (entry.date !== date) return null;
                      const taken = isUnavailable(entry);
                      const off = taken || !treatment;
                      return (
                        <button
                          key={i}
                          className={`dgr-slot${off ? " disabled" : ""}${dateIdx === i ? " selected" : ""}`}
                          disabled={off}
                          onClick={() => handleDate(i)}
                        >
                          <span className="dgr-time">
                            {taken ? b.fullbooked : entry.slot.t}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {step === "form" && (
        <div className="booking-form-wrap" ref={formRef}>
          <div className="booking-form-summary">
            <div>
              <span className="booking-form-summary-label">
                {selectedTreatment?.name} &middot; 55 min
              </span>
              <span className="booking-form-summary-value">
                {selectedDate.getDate()} {t.months[selectedDate.getMonth()]}{" "}
                &middot; {slot.t}
              </span>
            </div>
            <button
              className="booking-change-btn"
              onClick={() => setStep("select")}
            >
              {b.andra}
            </button>
          </div>

          <div className="massage-form">
            <label className="full-row">
              {b.name}
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleField}
                placeholder={b.namePh}
              />
            </label>
            <label>
              {b.email}
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleField}
                placeholder={b.emailPh}
              />
            </label>
            <label>
              {b.phone}
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleField}
                placeholder={b.phonePh}
              />
            </label>

            <div className="payment-section-label">{b.betalning}</div>
            <div className="payment-opt">
              <input type="radio" name="pay" defaultChecked readOnly />
              <div>
                <div className="payment-opt-title">{b.betalningTitle}</div>
                <div className="payment-opt-sub">{b.betalningDesc}</div>
              </div>
            </div>
          </div>

          <div className="booking-btn-row" style={{ marginTop: "1.25rem" }}>
            <button
              className="booking-btn-back"
              onClick={() => setStep("select")}
            >
              {b.tillbaka}
            </button>
            <button
              className="booking-btn-next"
              disabled={!formValid || sending}
              onClick={submit}
            >
              {sending ? b.skickar : b.bekrafta}
            </button>
          </div>

          {slotTaken && <p className="send-error">{b.slotTakenMsg}</p>}
          {sendError && <p className="send-error">{b.errorMsg}</p>}
        </div>
      )}
    </div>
  );
}

/* ===== 6. STARTSIDAN ===== */

function HomePage({ t, lang }) {
  const [heroImg, setHeroImg] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setHeroImg((i) => (i + 1) % HERO_IMAGES.length),
      5000,
    );
    return () => clearInterval(id);
  }, []);

  // Tona in element med klassen "fade-up"
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    document.querySelectorAll(".fade-up").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [lang]);

  return (
    <>
      <section id="top" className="page-hero">
        {HERO_IMAGES.map((src, i) => (
          <div
            key={src}
            className={`hero-slide${heroImg === i ? " hero-slide-active" : ""}`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
        <div className="page-hero-inner">
          <span className="hero-eyebrow">{t.hero.eyebrow}</span>
          <h1 className="hero-title">Health by Jasmin</h1>
          <p className="hero-sub">{t.hero.sub}</p>
          <a
            href="#om-mig"
            className="hero-scroll-arrow"
            aria-label={t.hero.scrollLabel}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </a>
        </div>
      </section>
      <section id="om-mig" className="content-section about-bg">
        <div className="section-inner">
          <div className="about-split fade-up">
            <div className="about-split-head">
              <span className="section-label">{t.about.label}</span>
              <h2>
                Jasmin
                <br />
                Hedlund
              </h2>
            </div>
            <div className="about-split-body">
              <p>{t.about.p1}</p>
              <p>{t.about.p2}</p>
              <p>{t.about.p3}</p>
            </div>
          </div>
        </div>
      </section>
      <section id="behandlingar" className="content-section">
        <div className="section-inner">
          <span className="section-label">{t.home.treatLabel}</span>
          <h2>{t.home.treatTitle}</h2>
          <div className="treat-grid fade-up">
            {t.treatments.map((tr) => (
              <a key={tr.id} href="#boka" className="treat-card">
                <div className="treat-card-top">
                  <h3>{tr.name}</h3>
                  <span className="treat-card-price">{tr.price}</span>
                </div>
                <p>{tr.description}</p>
                <span className="treat-card-link">{t.home.treatLink}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="checkerboard-section" id="ayurveda">
        <div className="cb-cell cb-img">
          <img
            src="/assets/ayurveda.jpg"
            alt="Ayurvediska örter och oljor"
            className="cb-img-fill"
          />
        </div>
        <div className="cb-cell cb-text fade-up">
          <span className="section-label">{t.ayurveda.label}</span>
          <h2>Ayurveda</h2>
          <p>{t.ayurveda.p1}</p>
          <p>{t.ayurveda.p2}</p>
          <h3>{t.ayurveda.massageTitle}</h3>
          <p>{t.ayurveda.massageP1}</p>
          <p>{t.ayurveda.massageP2}</p>
          <h3>{t.ayurveda.radgivningTitle}</h3>
          <p>{t.ayurveda.radgivningP1}</p>
          <a href="#boka" className="section-book-btn">
            {t.buttons.book}
          </a>
        </div>
        <div className="cb-cell cb-text cb-text-alt fade-up" id="yoga">
          <span className="section-label">{t.yoga.label}</span>
          <h2>Yoga</h2>
          <p>{t.yoga.intro}</p>
          <a href="#boka" className="section-book-btn">
            {t.buttons.interest}
          </a>
        </div>
        <div className="cb-cell cb-img">
          <img src="/assets/ashtanga.jpeg" alt="Yoga" className="cb-img-fill" />
        </div>
      </section>{" "}
    </>
  );
}

/* ===== 7. BOKA-SIDAN ===== */

function BookingPage({ t }) {
  const [open, setOpen] = useState(null); // "massage" | "radgivning" | "kurs"
  const p = t.bookPage;
  const close = () => setOpen(null);

  return (
    <section className="week-schedule-section booking-page">
      <div className="section-inner">
        <span className="section-label">{p.label}</span>
        <h2 className="week-schedule-title">{p.title}</h2>

        <div className="wsr-columns wsr-columns-single">
          <div className="wsr-col">
            <p className="wsr-col-label">{p.colLabel}</p>
            <div className="week-schedule-rows">
              {p.rows.map((row) => (
                <button
                  key={row.id}
                  className={`week-schedule-row${open === row.id ? " wsr-active" : ""}`}
                  onClick={() => setOpen(open === row.id ? null : row.id)}
                >
                  <span className="wsr-info">
                    <span className="wsr-type">{row.type}</span>
                    {row.loc && <span className="wsr-type-loc">{row.loc}</span>}
                    <span className="wsr-time-inline">{row.time}</span>
                  </span>
                  <span className="wsr-btn">
                    {open === row.id ? p.closeLabel : p.openLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {open === "massage" && (
          <div className="week-schedule-booking">
            <Booking
              key="massage"
              t={t}
              slotPrefix="birka-massage"
              treatmentIds={["abhyanga", "vishesh", "marma"]}
              onDone={close}
            />
          </div>
        )}

        {open === "radgivning" && (
          <div className="week-schedule-booking">
            <Booking
              key="radgivning"
              t={t}
              slotPrefix="birka-radgivning"
              treatmentIds={["halsradgivning"]}
              onDone={close}
            />
          </div>
        )}

        {open === "kurs" && (
          <div className="week-schedule-booking booking-course-box">
            <p>{p.courseText}</p>
            <a
              className="section-book-btn"
              href={`mailto:healthbyjasmin@gmail.com?subject=${encodeURIComponent(p.courseMailSubject)}`}
            >
              {p.courseMailLabel}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

/* ===== 8. SIDFOT ===== */

function Footer({ t }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img
            src="/assets/lightlogo.png"
            alt="Health by Jasmin"
            className="footer-logo"
          />
          <p className="footer-tagline">{t.footer.tagline}</p>
        </div>
        <div className="footer-contact">
          <span className="footer-loc">{t.footer.location}</span>
          <a href="mailto:healthbyjasmin@gmail.com" className="footer-email">
            healthbyjasmin@gmail.com
          </a>
          <a
            href="https://www.instagram.com/healthbyjasmin/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-ig"
            aria-label="Instagram"
          >
            <i className="fab fa-instagram" />
            <span>{t.footer.instagramHandle}</span>
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>{t.footer.copyright}</span>
      </div>
    </footer>
  );
}

/* ===== 9. APP (#boka = bokningssidan, annars startsidan) ===== */

export default function HealthByJasmin() {
  const [lang, setLang] = useState("sv");
  const [hash, setHash] = useState(window.location.hash);
  const t = TRANSLATIONS[lang];
  const page = hash === "#boka" ? "boka" : "home";

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (page === "boka") {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash.slice(1);
    if (!id) return;
    const scrollToSection = () =>
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    requestAnimationFrame(() => requestAnimationFrame(scrollToSection));
    window.addEventListener("load", scrollToSection);
    return () => window.removeEventListener("load", scrollToSection);
  }, [page, hash]);

  return (
    <>
      <header className="site-header">
        <Navbar t={t} lang={lang} setLang={setLang} />
      </header>
      <main className="main-sections">
        {page === "boka" ? (
          <BookingPage t={t} />
        ) : (
          <HomePage t={t} lang={lang} />
        )}
      </main>
      <Footer t={t} />
    </>
  );
}
