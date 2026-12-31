const roles = [
  "Aspiring Software Developer",
  "Web Developer",
  "Law Student",
  "LegalTech Enthusiast",
  "Legal Researcher",
];

const rotatingText = document.getElementById("rotating-text");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

let roleIndex = 0;

function changeRole() {
  rotatingText.classList.add("fade-out");

  setTimeout(() => {
    roleIndex = (roleIndex + 1) % roles.length;

    rotatingText.textContent = roles[roleIndex];

    rotatingText.classList.remove("fade-out");
    rotatingText.classList.add("fade-in");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        rotatingText.classList.remove("fade-in");
      });
    });
  }, 300);
}

// Change text every 2 seconds
if (!reducedMotion) {
  setInterval(changeRole, 2000);
}

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");
const menuIcon = menuToggle.querySelector("i");

function closeMenu() {
  navigation.classList.remove("open");

  menuIcon.classList.remove("fa-xmark");
  menuIcon.classList.add("fa-bars");

  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");

  menuIcon.classList.toggle("fa-bars", !isOpen);
  menuIcon.classList.toggle("fa-xmark", isOpen);

  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll("nav a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

const revealElements = document.querySelectorAll(".reveal");

if (!reducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("pending");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
    },
  );

  revealElements.forEach((element) => {
    element.classList.add("pending");
    revealObserver.observe(element);
  });
}

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll("nav a");
const backToTop = document.getElementById("back-to-top");
const header = document.querySelector("header");

function updateScroll() {
  let currentSection = "home";

  const scrollPosition = window.scrollY + header.offsetHeight + 100;

  sections.forEach((section) => {
    if (scrollPosition >= section.offsetTop) {
      currentSection = section.id;
    }
  });

  const pageBottom =
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 5;

  if (pageBottom && window.scrollY > 0) {
    currentSection = "contact";
  }

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${currentSection}`;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  backToTop.classList.toggle("show", window.scrollY > 400);
}

window.addEventListener("scroll", updateScroll, {
  passive: true,
});

updateScroll();

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: reducedMotion ? "auto" : "smooth",
  });
});

// ========================================
// 5. Contact Form
// ========================================

const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !email || !message) {
    formStatus.textContent = "Please complete all fields.";
    return;
  }

  const subject = encodeURIComponent(`Portfolio Contact - ${name}`);

  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
  );

  const mailtoLink = `mailto:Usaamehaji10@gmail.com?subject=${subject}&body=${body}`;

  formStatus.textContent =
    "Opening your email application. Please send your message there.";

  window.location.href = mailtoLink;
});

document.getElementById("year").textContent = new Date().getFullYear();
