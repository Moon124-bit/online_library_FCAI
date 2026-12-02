
        
        // auth.js
// Login session (sessionStorage) and page guards.
// The session keeps id, username and role only. The password is never kept.

const SESSION_KEY = "paperRoom_session";

function setSession(user) {
    const session = { id: user.id, username: user.username, role: user.role };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function getSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch (error) {
        return null;
    }
}

function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
}

// The home page of each role
function homeFor(role) {
    return role === "admin" ? "admin-books.html" : "books.html";
}

// Page guard for any logged-in user. Guests go to the login page.
// Returns true when the page may show.
function requireLogin() {
    if (getSession()) return true;
    window.location.replace("login.html");
    return false;
}

// Page guard for one role. Guests go to login, other roles to the access denied page.
function requireRole(role) {
    const session = getSession();
    if (!session) {
        window.location.replace("login.html");
        return false;
    }
    if (session.role !== role) {
        window.location.replace("access-denied.html");
        return false;
    }
    return true;
}

// Turn a password into a SHA-256 hash (hex text) with the Web Crypto API
async function hashPassword(password) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map(function (b) {
        return b.toString(16).padStart(2, "0");
    }).join("");
}