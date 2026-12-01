(function () {
  const SESSION_KEY = "paper_room_session";

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
  }

  function getCurrentPage() {
    const path = window.location.pathname.split("/").pop();
    return path || "index.html";
  }

  function enforceRouteAccess(session) {
    const page = getCurrentPage().toLowerCase();
    const role = session ? session.role : "Guest";

    const adminPages = ["admin-books.html", "book-form.html"];
    const userPages = ["my-books.html"];
    const guestOnlyPages = ["login.html", "signup.html"];

    if (adminPages.includes(page) && role !== "Admin") {
      window.location.href = session ? "books.html" : "login.html";
      return false;
    }

    if (userPages.includes(page) && role !== "User") {
      window.location.href = role === "Admin" ? "admin-books.html" : "login.html";
      return false;
    }

    if (guestOnlyPages.includes(page) && session) {
      window.location.href = role === "Admin" ? "admin-books.html" : "books.html";
      return false;
    }

    return true;
  }

  function renderNavbar(session) {
    const navList = document.querySelector(".site-nav ul");
    if (!navList) return;

    const currentPage = getCurrentPage().toLowerCase();
    const role = session ? session.role : "Guest";

    let links = [];

    if (role === "Admin") {
      links = [
        { href: "index.html", label: "Home" },
        { href: "admin-books.html", label: "Admin Dashboard" },
        { href: "book-form.html", label: "Add Book" },
      ];
    } else if (role === "User") {
      links = [
        { href: "index.html", label: "Home" },
        { href: "books.html", label: "Catalogue" },
        { href: "my-books.html", label: "My Borrowed Books" },
      ];
    } else {
      links = [
        { href: "index.html", label: "Home" },
        { href: "books.html", label: "Catalogue" },
        { href: "signup.html", label: "Sign Up" },
        { href: "login.html", label: "Log in", isCta: true },
      ];
    }

    navList.innerHTML = "";

    links.forEach((item) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = item.href;
      a.textContent = item.label;
      if (item.isCta) {
        a.className = "nav-cta";
      }
      if (currentPage === item.href.toLowerCase()) {
        a.setAttribute("aria-current", "page");
      }
      li.appendChild(a);
      navList.appendChild(li);
    });

    const roleLi = document.createElement("li");
    const roleSpan = document.createElement("span");
    roleSpan.className = "role-tag";
    roleSpan.textContent = session
      ? `${session.fullName} (${session.role} view)`
      : "Guest view";
    roleLi.appendChild(roleSpan);
    navList.appendChild(roleLi);

    if (session) {
      const logoutLi = document.createElement("li");
      const logoutBtn = document.createElement("button");
      logoutBtn.type = "button";
      logoutBtn.className = "btn btn-sm btn-ghost";
      logoutBtn.textContent = "Log out";
      logoutBtn.addEventListener("click", logout);
      logoutLi.appendChild(logoutBtn);
      navList.appendChild(logoutLi);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const session = getSession();
    if (!enforceRouteAccess(session)) return;
    renderNavbar(session);
  });

  window.NavigationManager = {
    getSession,
    logout,
    renderNavbar,
    enforceRouteAccess,
  };
})();
