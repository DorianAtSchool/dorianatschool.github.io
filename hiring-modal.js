(() => {
    const confettiColors = ["#1a1a1a", "#d4c4a8", "#e8dcc8", "#f5f0e8", "#666666"];

    const getRandom = (min, max) => Math.random() * (max - min) + min;

    const fleeRadius = 110;

    const distanceToRect = (x, y, rect) => {
        const dx = Math.max(rect.left - x, 0, x - rect.right);
        const dy = Math.max(rect.top - y, 0, y - rect.bottom);
        return Math.hypot(dx, dy);
    };

    const rectsOverlap = (a, b, margin) =>
        a.left < b.right + margin && a.right > b.left - margin &&
        a.top < b.bottom + margin && a.bottom > b.top - margin;

    const moveRunawayButton = (button, container, pointer, obstacles = []) => {
        if (!button || !container) {
            return;
        }

        if (!button.dataset.runawayPlaceholder) {
            const placeholder = button.cloneNode(true);
            placeholder.classList.add("hiring-placeholder");
            placeholder.removeAttribute("data-hiring-no-final");
            placeholder.setAttribute("aria-hidden", "true");
            placeholder.tabIndex = -1;
            placeholder.disabled = true;
            button.parentNode.insertBefore(placeholder, button);
            button.dataset.runawayPlaceholder = "true";
        }

        // Roam the whole container, not just the button row
        if (button.parentNode !== container) {
            const start = button.getBoundingClientRect();
            const origin = container.getBoundingClientRect();
            container.appendChild(button);
            button.style.position = "absolute";
            button.style.right = "auto";
            button.style.left = `${start.left - origin.left}px`;
            button.style.top = `${start.top - origin.top}px`;
            button.style.transition = "left 0.12s ease-out, top 0.12s ease-out";
            button.style.zIndex = "2";
        }

        const containerRect = container.getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();
        const maxLeft = Math.max(8, containerRect.width - buttonRect.width - 8);
        const maxTop = Math.max(8, containerRect.height - buttonRect.height - 8);
        const obstacleRects = obstacles.filter(Boolean).map((el) => el.getBoundingClientRect());
        const px = pointer ? pointer.x : buttonRect.left + buttonRect.width / 2;
        const py = pointer ? pointer.y : buttonRect.top + buttonRect.height / 2;

        // Sample spots and jump to the one farthest from the pointer
        let best = null;
        for (let i = 0; i < 30; i += 1) {
            const left = getRandom(8, maxLeft);
            const top = getRandom(8, maxTop);
            const rect = {
                left: containerRect.left + left,
                top: containerRect.top + top,
                right: containerRect.left + left + buttonRect.width,
                bottom: containerRect.top + top + buttonRect.height,
            };
            if (obstacleRects.some((o) => rectsOverlap(rect, o, 10))) {
                continue;
            }
            const score = distanceToRect(px, py, rect);
            if (!best || score > best.score) {
                best = { left, top, score };
            }
        }
        if (!best) {
            return;
        }

        button.style.left = `${Math.floor(best.left)}px`;
        button.style.top = `${Math.floor(best.top)}px`;
    };

    const launchConfetti = () => {
        const existing = document.querySelector(".confetti");
        if (existing) {
            existing.remove();
        }

        const confetti = document.createElement("div");
        confetti.className = "confetti";

        for (let i = 0; i < 80; i += 1) {
            const piece = document.createElement("span");
            piece.className = "confetti-piece";
            piece.style.left = `${getRandom(0, 100)}%`;
            piece.style.width = `${getRandom(6, 12)}px`;
            piece.style.height = `${getRandom(10, 18)}px`;
            piece.style.animationDuration = `${getRandom(2, 3.6)}s`;
            piece.style.animationDelay = `${getRandom(0, 0.6)}s`;
            piece.style.backgroundColor = confettiColors[i % confettiColors.length];
            piece.style.setProperty("--spin", `${getRandom(0, 360)}deg`);
            confetti.appendChild(piece);
        }

        document.body.appendChild(confetti);

        window.setTimeout(() => {
            confetti.remove();
        }, 4200);
    };

    const setupHiringModal = () => {
        const openTrigger = document.querySelector("[data-hiring-open]");
        const modal = document.querySelector("[data-hiring-modal]");

        if (!openTrigger || !modal) {
            return;
        }

        const closeTriggers = modal.querySelectorAll("[data-hiring-close]");
        const question = modal.querySelector("[data-hiring-question]");
        const finalActions = modal.querySelector("[data-hiring-final]");
        const contact = modal.querySelector("[data-hiring-contact]");
        const yesFinal = modal.querySelector("[data-hiring-yes-final]");
        const noFinal = modal.querySelector("[data-hiring-no-final]");
        const runawayArea = modal.querySelector("[data-hiring-runaway-area]");

        const resetModal = () => {
            if (question) {
                question.textContent = "Hire me??";
            }
            if (contact) {
                contact.classList.add("is-hidden");
            }
            if (finalActions) {
                finalActions.classList.remove("is-hidden");
            }
            if (noFinal) {
                noFinal.style.left = "";
                noFinal.style.top = "";
                noFinal.style.right = "";
                noFinal.style.bottom = "";
                noFinal.style.position = "relative";
                noFinal.style.transition = "";
                noFinal.style.zIndex = "";
                noFinal.style.display = "";
                delete noFinal.dataset.runawayPlaceholder;
                if (finalActions && noFinal.parentNode !== finalActions) {
                    finalActions.appendChild(noFinal);
                }
            }
            const placeholders = modal.querySelectorAll(".hiring-placeholder");
            placeholders.forEach((placeholder) => placeholder.remove());
        };

        const openModal = () => {
            resetModal();
            modal.classList.remove("is-hidden");
            modal.setAttribute("aria-hidden", "false");
        };

        const closeModal = () => {
            modal.classList.add("is-hidden");
            modal.setAttribute("aria-hidden", "true");
        };

        openTrigger.addEventListener("click", openModal);
        closeTriggers.forEach((button) => {
            button.addEventListener("click", closeModal);
        });

        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });

        if (yesFinal) {
            yesFinal.addEventListener("click", () => {
                if (finalActions) {
                    finalActions.classList.add("is-hidden");
                }
                if (noFinal) {
                    noFinal.style.display = "none";
                }
                if (contact) {
                    contact.classList.remove("is-hidden");
                }
                launchConfetti();
            });
        }

        if (noFinal) {
            const closeButton = modal.querySelector(".hiring-close");
            const move = (pointer) =>
                moveRunawayButton(noFinal, runawayArea || finalActions, pointer, [yesFinal, closeButton]);

            // Flee as soon as the cursor gets close, not only on contact
            modal.addEventListener("mousemove", (event) => {
                if (finalActions && finalActions.classList.contains("is-hidden")) {
                    return;
                }
                const rect = noFinal.getBoundingClientRect();
                if (distanceToRect(event.clientX, event.clientY, rect) < fleeRadius) {
                    move({ x: event.clientX, y: event.clientY });
                }
            });
            noFinal.addEventListener("mouseenter", (event) => move({ x: event.clientX, y: event.clientY }));
            noFinal.addEventListener("focus", () => move());
            noFinal.addEventListener("touchstart", (event) => {
                event.preventDefault();
                const touch = event.touches[0];
                move(touch ? { x: touch.clientX, y: touch.clientY } : undefined);
            }, { passive: false });
            noFinal.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                move({ x: event.clientX, y: event.clientY });
            });
        }
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", setupHiringModal);
    } else {
        setupHiringModal();
    }
})();
