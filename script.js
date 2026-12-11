// Burgerinitiatief Leyduin — kleine progressieve verbeteringen. De site werkt ook zonder JS.
(function () {
    "use strict";

    // ---------- Aftellen naar de raadsvergadering ----------
    var deadlineAttr = document.body.getAttribute("data-deadline");
    if (deadlineAttr) {
        var parts = deadlineAttr.split("-");
        var deadline = new Date(+parts[0], +parts[1] - 1, +parts[2]);
        var now = new Date();
        var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var days = Math.round((deadline - today) / 86400000);

        if (days < 0) {
            document.querySelectorAll("[data-until-deadline]").forEach(function (el) {
                el.hidden = true;
            });
        } else {
            var long = days > 1 ? "Nog " + days + " dagen." : days === 1 ? "Morgen!" : "Vandaag!";
            var short = days > 1 ? "nog " + days + " dagen" : days === 1 ? "morgen" : "vandaag";
            document.querySelectorAll("[data-countdown]").forEach(function (el) {
                var kind = el.getAttribute("data-countdown");
                if (kind === "long") el.textContent = long;
                else if (kind === "short") el.textContent = " · " + short;
                else if (kind === "short-cap") el.textContent = short.charAt(0).toUpperCase() + short.slice(1);
            });
        }
    }

    // ---------- Mobiel menu ----------
    var toggle = document.querySelector(".nav-toggle");
    var links = document.querySelector(".nav-links");
    if (toggle && links) {
        var close = function () {
            links.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Menu openen");
        };
        toggle.addEventListener("click", function () {
            var open = toggle.getAttribute("aria-expanded") !== "true";
            links.classList.toggle("open", open);
            toggle.setAttribute("aria-expanded", String(open));
            toggle.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
        });
        links.querySelectorAll("a").forEach(function (a) {
            a.addEventListener("click", close);
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && links.classList.contains("open")) {
                close();
                toggle.focus();
            }
        });
    }

    // ---------- Kopiëren naar klembord ----------
    function copyText(text, button) {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(function () {
            var original = button.getAttribute("data-label") || button.textContent;
            button.setAttribute("data-label", original);
            button.textContent = button.getAttribute("data-copied-label") || "Gekopieerd ✓";
            setTimeout(function () {
                button.textContent = original;
            }, 2500);
        });
    }

    if (navigator.clipboard) {
        document.querySelectorAll("[data-copy-target], [data-copy-text]").forEach(function (button) {
            button.hidden = false;
            button.addEventListener("click", function () {
                var targetId = button.getAttribute("data-copy-target");
                var text = targetId
                    ? (document.getElementById(targetId) || {}).textContent
                    : button.getAttribute("data-copy-text");
                if (text) copyText(text.trim(), button);
            });
        });
    }

    // ---------- Web Share API (telefoon) ----------
    if (navigator.share) {
        document.querySelectorAll("[data-native-share]").forEach(function (button) {
            button.hidden = false;
            button.addEventListener("click", function () {
                navigator
                    .share({
                        title: document.title,
                        text: button.getAttribute("data-share-text") || "",
                        url: button.getAttribute("data-share-url") || location.href,
                    })
                    .catch(function () {});
            });
        });
    }

    // ---------- E-mailadres (tegen spam-bots) ----------
    document.querySelectorAll(".email-link").forEach(function (link) {
        var user = link.getAttribute("data-user");
        var domain = link.getAttribute("data-domain");
        if (user && domain) {
            var email = user + "@" + domain;
            link.href = "mailto:" + email;
            // Breek een lang adres netjes af vóór de @ in smalle kaarten
            link.textContent = user;
            link.appendChild(document.createElement("wbr"));
            link.appendChild(document.createTextNode("@" + domain));
        }
    });
})();
