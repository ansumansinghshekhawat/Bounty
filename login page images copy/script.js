const stickers = document.querySelectorAll(".sticker");
const loginForm = document.querySelector(".login-form");
const signupModal = document.querySelector(".signup-modal");
const openSignupBtn = document.querySelector(".open-signup");
const closeSignupBtn = document.querySelector(".modal-close");
const loginShell = document.querySelector(".login-shell");

stickers.forEach((sticker) => {
  const movementRange = Number(sticker.dataset.range || 14);

  sticker.addEventListener("pointermove", (event) => {
    const rect = sticker.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

    sticker.classList.add("is-hovered");
    sticker.style.setProperty("--hover-x", `${offsetX * movementRange}px`);
    sticker.style.setProperty("--hover-y", `${offsetY * movementRange}px`);
  });

  sticker.addEventListener("pointerleave", () => {
    sticker.classList.remove("is-hovered");
    sticker.style.setProperty("--hover-x", "0px");
    sticker.style.setProperty("--hover-y", "0px");
  });
});

if (openSignupBtn && signupModal && loginShell) {
  openSignupBtn.addEventListener("click", () => {
    loginShell.classList.add("is-signup-open");
    signupModal.removeAttribute("hidden");
  });
}

if (closeSignupBtn && signupModal && loginShell) {
  closeSignupBtn.addEventListener("click", () => {
    loginShell.classList.remove("is-signup-open");
    signupModal.setAttribute("hidden", "");
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("Login Form Submitted!");
  });
}

const signupForm = document.querySelector(".signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("Sign Up Attempt Successful (Demo)!");
    loginShell.classList.remove("is-signup-open");
    signupModal.setAttribute("hidden", "");
  });
}

