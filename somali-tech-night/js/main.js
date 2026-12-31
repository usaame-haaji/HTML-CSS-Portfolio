// There is no server behind this page. Without this, the browser would reload it
// and put the visitor's name and email in the address bar.
const form = document.getElementById("register-form");
const status = document.getElementById("register-status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  status.textContent =
    "This is a demo page, so your registration was not sent or saved.";
});
