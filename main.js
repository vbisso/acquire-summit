import "./style.css";

// ── UTM Attribution ──────────────────────────────────────────
(function () {
  const p = new URLSearchParams(window.location.search);
  ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach((k) => {
    const el = document.getElementById(k);
    if (el) el.value = p.get(k) || "";
  });
  const ref = document.getElementById("referral_channel");
  if (ref) ref.value = p.get("utm_source") || "direct";
})();

// ── countdown to october 16 2026 09:00 ─────────────────────
const eventDate = new Date("2026-10-16T09:00:00");

function tick() {
  const diff = eventDate - new Date();
  if (diff <= 0) return;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById("cd-days").textContent = d;
  document.getElementById("cd-hours").textContent = String(h).padStart(2, "0");
  document.getElementById("cd-mins").textContent = String(m).padStart(2, "0");
  document.getElementById("cd-secs").textContent = String(s).padStart(2, "0");
}

tick();
setInterval(tick, 1000);

// ── form Submit ───────────────────────────────────────────────
window.handleSubmit = async function (e) {
  e.preventDefault();

  const fn = document.getElementById("first-name").value.trim();
  const em = document.getElementById("email").value.trim();
  const sp = document.getElementById("specialty").value;

  if (!fn || !em || !sp) {
    alert("Please complete all required fields.");
    return;
  }

  const payload = {
    first_name: fn,
    last_name: document.getElementById("last-name").value.trim(),
    email: em,
    practice_name: document.getElementById("practice").value.trim(),
    specialty: sp,
    annual_revenue: document.getElementById("revenue").value,
    phone: document.getElementById("phone").value.trim(),
    utm_source: document.getElementById("utm_source").value,
    utm_medium: document.getElementById("utm_medium").value,
    utm_campaign: document.getElementById("utm_campaign").value,
    utm_content: document.getElementById("utm_content").value,
    referral_channel:
      document.getElementById("referral_channel").value || "direct",
  };

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/api/leads/submit`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) throw new Error("Submission failed");

    document.getElementById("form-body").style.display = "none";
    document.getElementById("form-success").classList.remove("hidden");
  } catch (err) {
    alert("Something went wrong. Please try again.");
    console.error(err);
  }
};

// ── page load animations (hero) ─────────
const heroElements = [
  { selector: "nav", delay: 0 },
  { selector: ".hero-tag", delay: 100 },
  { selector: "h1", delay: 200 },
  { selector: ".hero-sub", delay: 350 },
  { selector: ".countdown", delay: 500 },
  { selector: ".hero-cta", delay: 620 },
  { selector: ".seats-note", delay: 720 },
];

heroElements.forEach(({ selector, delay }) => {
  const el = document.querySelector(selector);
  if (!el) return;
  el.style.opacity = "0";
  el.style.transform = "translateY(18px)";
  el.style.transition = "opacity 0.7s ease, transform 0.7s ease";
  setTimeout(() => {
    el.style.opacity = "1";
    el.style.transform = "translateY(0)";
  }, delay);
});

// ── scroll animations (everything below hero) ──────────────
const scrollEls = document.querySelectorAll(`
  .stats-bar > div,
  .value-card,
  .section-tag,
  .section-title,
  .section-sub,
  .qualifier-pill,
  .form-inner > div,
  .tech-card,
  footer
`);

scrollEls.forEach((el) => {
  el.style.opacity = "0";
  el.style.transform = "translateY(24px)";
  el.style.transition = "opacity 0.65s ease, transform 0.65s ease";
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

scrollEls.forEach((el) => observer.observe(el));
