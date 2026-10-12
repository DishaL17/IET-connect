// Pre-warm the backend immediately on page load to reduce cold-start delay
(function prewarmServer() {
  if (window.API_BASE_URL) {
    fetch(`${window.API_BASE_URL}/`, { method: "GET", cache: "no-store" })
      .catch(() => { /* silent pre-warm */ });
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  const eye = document.getElementById("eye");
  const passwordInput = document.getElementById("password");

  if (eye && passwordInput) {
    eye.addEventListener("click", () => {
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        eye.className = "fa-solid fa-eye-slash";
      } else {
        passwordInput.type = "password";
        eye.className = "fa-solid fa-eye";
      }
    });
  }
});

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginbtn = document.getElementById("loginbtn");
const btnSpinner = document.getElementById("btnSpinner");
const btnText = document.getElementById("btnText");
const loginStatus = document.getElementById("loginStatus");
const statusMainText = document.getElementById("statusMainText");
const statusSubText = document.getElementById("statusSubText");
const statusBarContainer = document.getElementById("statusBarContainer");

let statusTimers = [];

function clearStatusTimers() {
  statusTimers.forEach(t => clearTimeout(t));
  statusTimers = [];
}

function updateStatus(type, mainText, subText = "", showProgressBar = false) {
  if (!loginStatus) return;
  loginStatus.style.display = "block";
  loginStatus.className = `login-status-box ${type}`;
  if (statusMainText) statusMainText.textContent = mainText;
  if (statusSubText) {
    statusSubText.textContent = subText;
    statusSubText.style.display = subText ? "block" : "none";
  }
  if (statusBarContainer) {
    statusBarContainer.style.display = showProgressBar ? "block" : "none";
  }
}

function setLoadingState(isLoading) {
  if (loginbtn) {
    loginbtn.disabled = isLoading;
  }
  if (emailInput) emailInput.disabled = isLoading;
  if (passwordInput) passwordInput.disabled = isLoading;

  if (btnSpinner) {
    btnSpinner.style.display = isLoading ? "inline-block" : "none";
  }
  if (btnText) {
    btnText.textContent = isLoading ? "Logging in..." : "Login";
  }
}

async function handleLogin(e) {
  if (e) e.preventDefault();

  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";

  if (!email || !password) {
    updateStatus("warning", "Missing Credentials", "Please enter both your email and password.");
    return;
  }

  clearStatusTimers();
  setLoadingState(true);

  // Initial feedback: immediately tell the user we're working
  updateStatus("info", "Authenticating...", "Connecting to server...", true);

  // Progressive real-time logging for cold starts & slow connections
  statusTimers.push(
    setTimeout(() => {
      updateStatus(
        "warning",
        "Waking up server...",
        "The Render free server is waking up from idle sleep (~20-40s). Please hold on...",
        true
      );
    }, 3000)
  );

  statusTimers.push(
    setTimeout(() => {
      updateStatus(
        "warning",
        "Initializing database...",
        "Container loaded. Connecting to database and verifying credentials...",
        true
      );
    }, 12000)
  );

  statusTimers.push(
    setTimeout(() => {
      updateStatus(
        "info",
        "Almost there...",
        "Finalizing secure session token. Thank you for your patience!",
        true
      );
    }, 25000)
  );

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 65000);

  try {
    const response = await fetch(`${window.API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    clearStatusTimers();

    const data = await response.json();
    console.log("LOGIN RESPONSE:", data);

    if (!response.ok || !data.success) {
      setLoadingState(false);
      updateStatus(
        "error",
        "Login Failed",
        data.message || "Invalid email or password. Please try again."
      );
      return;
    }

    // Login successful
    localStorage.setItem("token", data.token);
    if (data.user) {
      localStorage.setItem("userId", data.user._id);
      localStorage.setItem("username", data.user.name);
      localStorage.setItem("role", data.user.role);
    }

    if (btnText) btnText.textContent = "Success!";
    if (btnSpinner) btnSpinner.style.display = "none";
    updateStatus("success", "Login Successful!", "Redirecting to your dashboard...");

    setTimeout(() => {
      window.location.href = "home/home.html";
    }, 600);

  } catch (err) {
    clearTimeout(timeoutId);
    clearStatusTimers();
    setLoadingState(false);
    console.error("Login error:", err);

    if (err.name === "AbortError") {
      updateStatus(
        "error",
        "Connection Timed Out",
        "The server took too long to respond. The free hosting server may still be spinning up. Please click Login once more."
      );
    } else {
      updateStatus(
        "error",
        "Connection Error",
        "Unable to reach the server. Please check your internet connection or verify the backend is online."
      );
    }
  }
}

if (loginForm) {
  loginForm.addEventListener("submit", handleLogin);
} else if (loginbtn) {
  loginbtn.addEventListener("click", handleLogin);
}