(function () {
    const USERS_KEY = "paper_room_users";
    const SESSION_KEY = "paper_room_session";

    // Generate an ID for each user
    function createUserId() {
        return "user_" + Date.now() + "_" + Math.floor(Math.random() * 1000000);
    }

    // Users Storage
    function getUsers() {
        try {
            const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
            let changed = false;

            // Add IDs to old users that do not have an ID
            users.forEach(function (user) {
                if (!user.id) {
                    user.id = createUserId();
                    changed = true;
                }
            });

            if (changed) {
                saveUsers(users);
            }

            return users;
        } catch {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    // Session Management
    function setSession(session) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    function getSession() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY));
        } catch {
            return null;
        }
    }

    function clearSession() {
        sessionStorage.removeItem(SESSION_KEY);
    }

    // Authentication
    function requireLogin() {
        const session = getSession();

        if (!session) {
            window.location.href = "login.html";
            return null;
        }

        return session;
    }

    function requireRole(role) {
        const session = requireLogin();

        if (!session) return null;

        if (session.role !== role) {
            window.location.href = "books.html";
            return null;
        }

        return session;
    }

    // Validation Helpers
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

        bannerEl.style.background = isSuccess
            ? "var(--olive-soft)"
            : "var(--amber-soft)";

        bannerEl.style.color = isSuccess
            ? "var(--olive-ink)"
            : "var(--oxblood)";

        bannerEl.style.border = `1px solid ${
            isSuccess ? "var(--olive-ink)" : "var(--burgundy)"
        }`;
    }

    // Navigation
    function redirectByRole(role) {
        const target = role === "Admin"
            ? "admin-books.html"
            : "books.html";

        window.location.href = target;
    }

    // Login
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

            const matchedUser = users.find(function (user) {
                return user.email.toLowerCase() === email;
            });

            if (!matchedUser) {
                showBannerMessage(
                    banner,
                    "Account not found. Please sign up first.",
                    false
                );
                return;
            }

            if (matchedUser.password !== password) {
                showBannerMessage(
                    banner,
                    "Incorrect password.",
                    false
                );
                return;
            }

            const role = matchedUser.role;

            setSession({
                id: matchedUser.id,
                fullName: matchedUser.fullName,
                email: matchedUser.email,
                role: role,
                loggedInAt: new Date().toISOString()
            });

            showBannerMessage(
                banner,
                `Logged in as ${role}. Redirecting...`,
                true
            );

            setTimeout(function () {
                redirectByRole(role);
            }, 500);
        });
    }

    // Sign Up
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
                showFieldError(
                    nameError,
                    "Full name must be at least 2 characters."
                );
                valid = false;
            }

            if (!email) {
                showFieldError(emailError, "Email is required.");
                valid = false;
            } else if (!isValidEmail(email)) {
                showFieldError(
                    emailError,
                    "Please enter a valid email address."
                );
                valid = false;
            }

            if (!password) {
                showFieldError(passwordError, "Password is required.");
                valid = false;
            } else if (password.length < 8) {
                showFieldError(
                    passwordError,
                    "Password must be at least 8 characters."
                );
                valid = false;
            }

            if (!confirmPassword) {
                showFieldError(
                    confirmError,
                    "Please confirm your password."
                );
                valid = false;
            } else if (password !== confirmPassword) {
                showFieldError(
                    confirmError,
                    "Passwords do not match."
                );
                valid = false;
            }

            if (!valid) return;

            const users = getUsers();

            const alreadyExists = users.some(function (user) {
                return user.email.toLowerCase() === email;
            });

            if (alreadyExists) {
                showFieldError(
                    emailError,
                    "An account with this email already exists."
                );
                return;
            }

            const newUser = {
                id: createUserId(),
                fullName: fullName,
                email: email,
                password: password,
                role: role
            };

            users.push(newUser);
            saveUsers(users);

            setSession({
                id: newUser.id,
                fullName: newUser.fullName,
                email: newUser.email,
                role: newUser.role,
                loggedInAt: new Date().toISOString()
            });

            showBannerMessage(
                banner,
                "Account created successfully! Redirecting...",
                true
            );

            setTimeout(function () {
                redirectByRole(role);
            }, 600);
        });
    }

    // Export Functions
    window.PaperRoomAuth = {
        getUsers,
        getSession,
        setSession,
        clearSession,
        requireLogin,
        requireRole
    };

    // Temporary compatibility with Janna Hassan's code
    window.auth = window.PaperRoomAuth;

})();
