/* MUSK by Lubna Arif — navigation, booking request and motion */
(() => {
  "use strict";

  // Replace this value with the salon's direct Google review URL when available.
  const GOOGLE_REVIEWS_URL = "";
  const WHATSAPP_NUMBER = "923304374405";
  const WHATSAPP_GREETING = "Hello MUSK by Lubna Arif! I would like to book an appointment. Please share the available timings and details.";

  const header = document.querySelector("#site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#site-menu");
  const form = document.querySelector("#booking-form");
  const feedback = document.querySelector("#form-feedback");
  const dateField = form?.elements.namedItem("date");

  function closeMenu() {
    if (!menuToggle || !menu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    menu.classList.remove("is-open");
    header?.classList.remove("menu-open");
  }

  menuToggle?.addEventListener("click", () => {
    const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    menuToggle.setAttribute("aria-label", willOpen ? "Close navigation menu" : "Open navigation menu");
    menu?.classList.toggle("is-open", willOpen);
    header?.classList.toggle("menu-open", willOpen);
  });

  menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  function updateHeader() {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const directWhatsApp = document.querySelector("#whatsapp-direct");
  if (directWhatsApp) {
    directWhatsApp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_GREETING)}`;
  }

  const reviewLink = document.querySelector("#google-reviews-link");
  if (reviewLink && GOOGLE_REVIEWS_URL.trim()) {
    reviewLink.href = GOOGLE_REVIEWS_URL.trim();
  }

  function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  if (dateField) dateField.min = localDateString();

  function showFormMessage(message, success = false) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.classList.toggle("is-success", success);
  }

  function formatDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Intl.DateTimeFormat("en-PK", { day: "numeric", month: "long", year: "numeric" }).format(new Date(year, month - 1, day));
  }

  function formatTime(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return new Intl.DateTimeFormat("en-PK", { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, hours, minutes));
  }

  form?.addEventListener("input", () => showFormMessage(""));
  form?.addEventListener("change", () => showFormMessage(""));
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    showFormMessage("");

    if (!form.checkValidity()) {
      showFormMessage("Please complete the required fields before continuing.");
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "");
    const date = String(data.get("date") || "");
    const time = String(data.get("time") || "");
    const extraMessage = String(data.get("message") || "").trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (!name) {
      showFormMessage("Please enter your name.");
      form.elements.namedItem("name").focus();
      return;
    }

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      showFormMessage("Enter a valid phone number with 7 to 15 digits.");
      form.elements.namedItem("phone").focus();
      return;
    }

    if (!date || date < localDateString()) {
      showFormMessage("Choose today or a future date for your request.");
      dateField?.focus();
      return;
    }

    const lines = [
      "Hello MUSK by Lubna Arif! I would like to request an appointment.",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Service: ${service}`,
      `Preferred date: ${formatDate(date)}`,
      `Preferred time: ${formatTime(time)}`
    ];
    if (extraMessage) lines.push(`Additional message: ${extraMessage}`);
    lines.push("", "Please let me know if this time is available.");

    const bookingUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    const newWindow = window.open(bookingUrl, "_blank", "noopener,noreferrer");
    if (newWindow) newWindow.opener = null;
    showFormMessage("WhatsApp opened with your request details. Send the message there to share your request with the salon.", true);
  });

  // Motion is enhancement only: all content remains visible if GSAP is unavailable.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!window.gsap || reduceMotion) return;

  const gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  gsap.from(".nav-shell", { y: -18, autoAlpha: 0, duration: 0.85, ease: "power2.out", clearProps: "all" });

  const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTimeline
    .from(".hero-image", { scale: 1.07, duration: 1.7, ease: "power2.out" }, 0)
    .from(".hero-kicker", { y: 18, autoAlpha: 0, duration: 0.75 }, 0.2)
    .from(".hero h1", { y: 30, autoAlpha: 0, duration: 1.05 }, 0.32)
    .from(".hero-copy", { y: 18, autoAlpha: 0, duration: 0.8 }, 0.62)
    .from(".hero-actions > *", { y: 12, autoAlpha: 0, duration: 0.65, stagger: 0.12 }, 0.82)
    .from(".hero-bottom", { autoAlpha: 0, duration: 0.8 }, 1.05);

  if (!window.ScrollTrigger) return;

  gsap.utils.toArray(".about-copy > *, .section-heading > *, .gallery-heading > *, .details-intro > *, .reviews-summary > *, .booking-intro > *, .contact-heading > *, .contact-block").forEach((element) => {
    gsap.from(element, {
      y: 24,
      autoAlpha: 0,
      duration: 0.85,
      ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true }
    });
  });

  gsap.utils.toArray(".reveal-image").forEach((element) => {
    gsap.from(element, {
      clipPath: "inset(0 0 100% 0)",
      y: 20,
      duration: 1.05,
      ease: "power3.out",
      scrollTrigger: { trigger: element, start: "top 86%", once: true }
    });
  });

  gsap.utils.toArray(".reveal-card").forEach((element, index) => {
    gsap.from(element, {
      y: 32,
      autoAlpha: 0,
      duration: 0.9,
      delay: (index % 3) * 0.08,
      ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 87%", once: true }
    });
  });

  gsap.utils.toArray(".detail-row, .review-quote").forEach((element) => {
    gsap.from(element, {
      y: 18,
      autoAlpha: 0,
      duration: 0.75,
      ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 90%", once: true }
    });
  });
})();
