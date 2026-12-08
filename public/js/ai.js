(() => {
    "use strict";

    async function post(url, body) {
        const response = await fetch(url, { method: "POST", body });
        const data = await response.json().catch(() => null);
        if (response.ok && data) return data;
        if (response.status === 429) throw new Error("Too many requests. Please try again later.");
        throw new Error(data?.error || "Something went wrong. Please try again.");
    }

    async function run(button, status, working, action) {
        button.disabled = true;
        status.textContent = working;
        try {
            await action();
        } catch (err) {
            status.textContent = err.message;
        } finally {
            button.disabled = false;
        }
    }

    document.querySelectorAll("[data-ai-describe]").forEach(button => {
        const form = button.closest("form");
        const status = button.parentElement.querySelector("[data-ai-status]");
        button.addEventListener("click", () => run(button, status, "Writing…", async () => {
            const fields = new URLSearchParams();
            for (const [name, value] of new FormData(form)) {
                if (typeof value === "string" && name.startsWith("listing[")) fields.append(name, value);
            }
            const { description } = await post("/ai/description", fields);
            const box = form.querySelector('[name="listing[description]"]');
            box.value = description;
            box.focus();
            status.textContent = "Draft added. Check every detail before saving.";
        }));
    });

    document.querySelectorAll("[data-ai-photos]").forEach(button => {
        const form = button.closest("form");
        const status = button.parentElement.querySelector("[data-ai-status]");
        button.addEventListener("click", () => run(button, status, "Looking at your photos…", async () => {
            const { amenities, problems } = await post(button.dataset.aiPhotos);
            const ticked = [];
            for (const box of form.querySelectorAll('[name="listing[amenities][]"]')) {
                if (!box.checked && amenities.includes(box.value)) {
                    box.checked = true;
                    ticked.push(box.value);
                }
            }
            const found = ticked.length ? `Ticked ${ticked.join(", ")}. Check them before saving.` : "No new amenities were visible.";
            status.textContent = [found, ...problems].join(" ");
        }));
    });

    const ask = document.querySelector("[data-ai-ask]");
    if (ask) {
        const input = ask.querySelector("input");
        const status = ask.parentElement.querySelector("[data-ai-status]");
        ask.addEventListener("submit", event => {
            event.preventDefault();
            run(ask.querySelector("button"), status, "Checking the listing…", async () => {
                const result = await post(ask.dataset.aiAsk, new URLSearchParams({ question: input.value }));
                status.textContent = result.answered
                    ? result.answer
                    : "The listing does not say. You can ask the host using the message box on this page.";
            });
        });
    }

    const summary = document.querySelector("[data-ai-summary]");
    if (summary) {
        post(summary.dataset.aiSummary)
            .then(result => {
                for (const key of ["liked", "disliked"]) {
                    const items = summary.querySelector(`[data-${key}]`);
                    items.replaceChildren(...result[key].map(point => Object.assign(document.createElement("li"), { textContent: point })));
                    items.parentElement.hidden = !result[key].length;
                }
                summary.hidden = !result.liked.length && !result.disliked.length;
            })
            .catch(() => summary.remove());
    }
})();
