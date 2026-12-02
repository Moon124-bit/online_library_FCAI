
        // nav.js
// One navbar for every page, built from the session role.
// Guests: Home, Login, Sign up. User: Home, Catalogue, My Borrowed Books.
// Admin: Home, Manage Books, Add Book. Logged-in people also see their username and Logout.

(function () {
    const header = document.getElementById("site-header");
    if (!header) return;
    const session = getSession();

    const links = [["index.html", "Home"]];
    if (!session) {
        links.push(["login.html", "Log in"], ["signup.html", "Sign up"]);
    } else if (session.role === "admin") {
        links.push(["admin-books.html", "Manage books"], ["book-form.html", "Add book"]);
    } else {
        links.push(["books.html", "Catalogue"], ["my-books.html", "My borrowed books"]);
    }

    const page = window.location.pathname.split("/").pop() || "index.html";

    const wrap = makeEl("div", "wrap header-inner");

    // logo and name
    const brand = makeEl("a", "brand");
    brand.href = "index.html";
    const logo = makeEl("img");
    logo.src = "images/logo.jpg";
    logo.alt = "";
    logo.width = 56;
    logo.height = 56;
    const brandText = makeEl("span", "brand-text");
    brandText.appendChild(makeEl("span", "brand-name", "PAPER ROOM"));
    brandText.appendChild(makeEl("span", "brand-tag", "Online Library"));
    brand.appendChild(logo);
    brand.appendChild(brandText);
    wrap.appendChild(brand);

    // links
    const nav = makeEl("nav", "site-nav");
    nav.setAttribute("aria-label", "Main navigation");
    const list = document.createElement("ul");
    links.forEach(function (item) {
        const li = document.createElement("li");
        const a = makeEl("a", "", item[1]);
        a.href = item[0];
        if (item[0] === page) a.setAttribute("aria-current", "page");
        li.appendChild(a);
        list.appendChild(li);
    });
    if (session) {
        const li = document.createElement("li");
        const logout = makeEl("a", "nav-cta", "Logout");
        logout.href = "login.html";
        logout.addEventListener("click", clearSession); // clear the session, then go to login
        li.appendChild(logout);
        list.appendChild(li);
    }
    nav.appendChild(list);
    wrap.appendChild(nav);

    // who is logged in
    let tag = "Guest view";
    if (session) tag = session.username + " (" + (session.role === "admin" ? "Admin" : "User") + ")";
    wrap.appendChild(makeEl("span", "role-tag", tag));

    header.appendChild(wrap);
})();
```[cite: 1]