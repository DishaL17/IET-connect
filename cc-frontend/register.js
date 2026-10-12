// Pre-warm the backend immediately on page load to reduce cold-start delay
(function prewarmServer() {
  if (window.API_BASE_URL) {
    fetch(`${window.API_BASE_URL}/`, { method: "GET", cache: "no-store" })
      .catch(() => { /* silent pre-warm */ });
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  function setupEyeToggle(eyeId, inputId) {
    const eye = document.getElementById(eyeId);
    const input = document.getElementById(inputId);
    if (eye && input) {
      eye.addEventListener("click", () => {
        if (input.type === "password") {
          input.type = "text";
          eye.className = "fa-solid fa-eye-slash";
        } else {
          input.type = "password";
          eye.className = "fa-solid fa-eye";
        }
      });
    }
  }

  setupEyeToggle("eye1", "password");
  setupEyeToggle("eye2", "Confirmpassword");
});

const registerForm = document.getElementById("registerform");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("Confirmpassword");
const registerbtn = document.getElementById("registerbtn");
const btnSpinner = document.getElementById("btnSpinner");
const btnText = document.getElementById("btnText");
const registerStatus = document.getElementById("registerStatus");
const statusMainText = document.getElementById("statusMainText");
const statusSubText = document.getElementById("statusSubText");
const statusBarContainer = document.getElementById("statusBarContainer");

let statusTimers = [];

function clearStatusTimers() {
  statusTimers.forEach(t => clearTimeout(t));
  statusTimers = [];
}

function updateStatus(type, mainText, subText = "", showProgressBar = false) {
  if (!registerStatus) return;
  registerStatus.style.display = "block";
  registerStatus.className = `login-status-box ${type}`;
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
  if (registerbtn) registerbtn.disabled = isLoading;
  if (nameInput) nameInput.disabled = isLoading;
  if (emailInput) emailInput.disabled = isLoading;
  if (passwordInput) passwordInput.disabled = isLoading;
  if (confirmPasswordInput) confirmPasswordInput.disabled = isLoading;

  if (btnSpinner) btnSpinner.style.display = isLoading ? "inline-block" : "none";
  if (btnText) btnText.textContent = isLoading ? "Registering..." : "Register";
}

async function handleRegister(e) {
  if (e) e.preventDefault();

  const name = nameInput ? nameInput.value.trim() : "";
  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";
  const confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : "";

  if (!name || !email || !password || !confirmPassword) {
    updateStatus("warning", "Missing Fields", "Please fill in all the required fields.");
    return;
  }

  if (password !== confirmPassword) {
    updateStatus("error", "Password Mismatch", "Passwords do not match. Please verify.");
    return;
  }

  if (password.length < 6) {
    updateStatus("warning", "Weak Password", "Password should be at least 6 characters long.");
    return;
  }

  clearStatusTimers();
  setLoadingState(true);

  // Initial feedback
  updateStatus("info", "Creating Account...", "Sending registration details to server...", true);

  // Progressive real-time logging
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
        "Checking database...",
        "Validating username & email availability...",
        true
      );
    }, 12000)
  );

  statusTimers.push(
    setTimeout(() => {
      updateStatus(
        "info",
        "Almost done...",
        "Encrypting password and creating your account profile...",
        true
      );
    }, 25000)
  );

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 65000);

  try {
    const userData = { name, email, password };
    const response = await fetch(`${window.API_BASE_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(userData),
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    clearStatusTimers();

    const data = await response.json();
    console.log("REGISTER RESPONSE:", data);

    if (response.ok && data.success) {
      if (btnText) btnText.textContent = "Registered!";
      if (btnSpinner) btnSpinner.style.display = "none";
      updateStatus(
        "success",
        "Registration Successful!",
        "Account created successfully. Redirecting to login page..."
      );

      setTimeout(() => {
        window.location.href = "loginpage.html";
      }, 1200);
    } else {
      setLoadingState(false);
      updateStatus(
        "error",
        "Registration Failed",
        data.message || "Failed to create account. Please try again."
      );
    }

  } catch (err) {
    clearTimeout(timeoutId);
    clearStatusTimers();
    setLoadingState(false);
    console.error("Register error:", err);

    if (err.name === "AbortError") {
      updateStatus(
        "error",
        "Connection Timed Out",
        "The server took too long to respond. Please try registering again."
      );
    } else {
      updateStatus(
        "error",
        "Connection Error",
        "Unable to reach the server. Please check your internet connection."
      );
    }
  }
}

if (registerForm) {
  registerForm.addEventListener("submit", handleRegister);
} else if (registerbtn) {
  registerbtn.addEventListener("click", handleRegister);
}