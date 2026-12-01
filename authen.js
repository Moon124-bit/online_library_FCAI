(function () {
  const USERS_KEY = "paper_room_users";
  const SESSION_KEY = "paper_room_session";

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function setSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function showFieldError(errorEl, message) {
    if (!errorEl) return;
    errorEl.textContent = message;
    errorEl.style.color = "var(--burgundy)";
    errorEl.hidden = false;
  }

  function clearFieldError(errorEl) {
    if (!errorEl) return;
    errorEl.textContent = "";
    errorEl.style.color = "";
    errorEl.hidden = true;
  }

  function showBannerMessage(bannerEl, message, isSuccess) {
    if (!bannerEl) return;
    bannerEl.textContent = message;
    bannerEl.hidden = false;
    bannerEl.style.padding = "0.75rem 1rem";
    bannerEl.style.borderRadius = "6px";
    bannerEl.style.marginBottom = "1rem";
    bannerEl.style.fontWeight = "600";
    bannerEl.style.background = isSuccess ? "var(--olive-soft)" : "var(--amber-soft)";
    bannerEl.style.color = isSuccess ? "var(--olive-ink)" : "var(--oxblood)";
    bannerEl.style.border = `1px solid ${isSuccess ? "var(--olive-ink)" : "var(--burgundy)"}`;
  }

  function redirectByRole(role) {
    const target = role === "Admin" ? "admin-books.html" : "books.html";
    window.location.href = target;
  }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    const banner = document.getElementById("auth-message");
    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");
    const emailError = document.getElementById("login-email-error");
    const passwordError = document.getElementById("login-password-error");

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFieldError(emailError);
      clearFieldError(passwordError);
      if (banner) banner.hidden = true;

      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;
      const selectedRole =
        loginForm.querySelector('input[name="role"]:checked')?.value || "User";

      let valid = true;

      if (!email) {
        showFieldError(emailError, "Email is required.");
        valid = false;
      } else if (!isValidEmail(email)) {
        showFieldError(emailError, "Please enter a valid email address.");
        valid = false;
      }

      if (!password) {
        showFieldError(passwordError, "Password is required.");
        valid = false;
      }

      if (!valid) return;

      const users = getUsers();
      const matchedUser = users.find((u) => u.email === email);

      if (matchedUser) {
        if (matchedUser.password !== password) {
          showBannerMessage(banner, "Incorrect password for this account.", false);
          return;
        }
        setSession({
          fullName: matchedUser.fullName,
          email: matchedUser.email,
          role: selectedRole,
          loggedInAt: new Date().toISOString(),
        });
      } else {
        setSession({
          fullName: email.split("@")[0],
          email,
          role: selectedRole,
          loggedInAt: new Date().toISOString(),
        });
      }

      showBannerMessage(banner, `Logged in as ${selectedRole}. Redirecting...`, true);
      setTimeout(() => redirectByRole(selectedRole), 500);
    });
  }

  const signupForm = document.getElementById("signup-form");
  if (signupForm) {
    const banner = document.getElementById("auth-message");
    const nameInput = document.getElementById("signup-name");
    const emailInput = document.getElementById("signup-email");
    const passwordInput = document.getElementById("signup-password");
    const confirmInput = document.getElementById("signup-confirm");

    const nameError = document.getElementById("signup-name-error");
    const emailError = document.getElementById("signup-email-error");
    const passwordError = document.getElementById("signup-password-error");
    const confirmError = document.getElementById("signup-confirm-error");

    signupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFieldError(nameError);
      clearFieldError(emailError);
      clearFieldError(passwordError);
      clearFieldError(confirmError);
      if (banner) banner.hidden = true;

      const fullName = nameInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;
      const confirmPassword = confirmInput.value;
      const role =
        signupForm.querySelector('input[name="role"]:checked')?.value || "User";

      let valid = true;

      if (!fullName) {
        showFieldError(nameError, "Full name is required.");
        valid = false;
      } else if (fullName.length < 2) {
        showFieldError(nameError, "Full name must be at least 2 characters.");
        valid = false;
      }

      if (!email) {
        showFieldError(emailError, "Email is required.");
        valid = false;
      } else if (!isValidEmail(email)) {
        showFieldError(emailError, "Please enter a valid email address.");
        valid = false;
      }

      if (!password) {
        showFieldError(passwordError, "Password is required.");
        valid = false;
      } else if (password.length < 8) {
        showFieldError(passwordError, "Password must be at least 8 characters.");
        valid = false;
      }

      if (!confirmPassword) {
        showFieldError(confirmError, "Please confirm your password.");
        valid = false;
      } else if (password !== confirmPassword) {
        showFieldError(confirmError, "Passwords do not match.");
        valid = false;
      }

      if (!valid) return;

      const users = getUsers();
      const alreadyExists = users.some((u) => u.email === email);
      if (alreadyExists) {
        showFieldError(emailError, "An account with this email already exists.");
        return;
      }

      const newUser = { fullName, email, password, role };
      users.push(newUser);
      saveUsers(users);

      setSession({
        fullName,
        email,
        role,
        loggedInAt: new Date().toISOString(),
      });

      showBannerMessage(banner, "Account created successfully! Redirecting...", true);
      setTimeout(() => redirectByRole(role), 600);
    });
  }
})();
