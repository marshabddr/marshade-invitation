document.addEventListener("DOMContentLoaded", function () {
    const navigation = document.querySelector(".shortcut-nav");
    if (!navigation) return;

    const links = Array.from(navigation.querySelectorAll("[data-shortcut-target]"));
    const destinations = links.map(function (link) {
        return {
            link: link,
            target: document.getElementById(link.dataset.shortcutTarget)
        };
    }).filter(function (item) {
        return Boolean(item.target);
    });

    if (!destinations.length) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameRequested = false;

    const setActiveLink = function (activeLink) {
        destinations.forEach(function (item) {
            const isActive = item.link === activeLink;
            item.link.classList.toggle("is-active", isActive);
            if (isActive) {
                item.link.setAttribute("aria-current", "location");
            } else {
                item.link.removeAttribute("aria-current");
            }
        });
    };

    const updateActiveLink = function () {
        frameRequested = false;
        const viewportFocus = window.innerHeight * .5;
        let bestMatch = destinations[0];
        let bestDistance = Number.POSITIVE_INFINITY;

        destinations.forEach(function (item) {
            if (item.target.hidden || item.target.getClientRects().length === 0) return;

            const rect = item.target.getBoundingClientRect();
            const distance = viewportFocus < rect.top
                ? rect.top - viewportFocus
                : viewportFocus > rect.bottom
                    ? viewportFocus - rect.bottom
                    : 0;

            if (distance < bestDistance) {
                bestDistance = distance;
                bestMatch = item;
            }
        });

        setActiveLink(bestMatch.link);
    };

    const requestActiveUpdate = function () {
        if (frameRequested) return;
        frameRequested = true;
        window.requestAnimationFrame(updateActiveLink);
    };

    destinations.forEach(function (item) {
        item.link.addEventListener("click", function (event) {
            event.preventDefault();
            if (document.body.classList.contains("invitation-locked")) return;

            setActiveLink(item.link);
            item.target.scrollIntoView({
                behavior: motionPreference.matches ? "auto" : "smooth",
                block: item.target.id === "welcome" ? "start" : "center",
                inline: "nearest"
            });
        });
    });

    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver(requestActiveUpdate, {
            rootMargin: "-30% 0px -30% 0px",
            threshold: [0, .01, .25, .5, .75]
        });

        destinations.forEach(function (item) {
            sectionObserver.observe(item.target);
        });
    }

    window.addEventListener("scroll", requestActiveUpdate, { passive: true });
    window.addEventListener("resize", requestActiveUpdate);
    motionPreference.addEventListener("change", requestActiveUpdate);
    requestActiveUpdate();
});
