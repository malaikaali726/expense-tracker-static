// ===================================================
// If already logged in, skip straight to dashboard
// ===================================================
if (localStorage.getItem("token") && window.location.pathname.includes("login")) {
  window.location.href = "dashboard.html";
}

// ===================================================
// LOGIN
// ===================================================
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const errorMsg = document.getElementById("errorMsg");
    errorMsg.textContent = "";

    fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((res) => res.json().then((data) => ({ status: res.status, data })))
      .then(({ status, data }) => {
        if (status !== 200) {
          errorMsg.textContent = data.message || "Invalid email or password";
          return;
        }
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.href = "dashboard.html";
      })
      .catch(() => {
        errorMsg.textContent = "Something went wrong. Please try again.";
      });
  });
}

// ===================================================
// REGISTER
// ===================================================
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const errorMsg = document.getElementById("errorMsg");
    errorMsg.textContent = "";

    fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    })
      .then((res) => res.json().then((data) => ({ status: res.status, data })))
      .then(({ status, data }) => {
        if (status !== 201) {
          errorMsg.textContent = data.message || "Something went wrong";
          return;
        }
        window.location.href = "login.html";
      })
      .catch(() => {
        errorMsg.textContent = "Something went wrong. Please try again.";
      });
  });
}