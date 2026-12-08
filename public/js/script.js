(() => {
    'use strict'
  
    const forms = document.querySelectorAll('.needs-validation')
  
    Array.from(forms).forEach(form => {
      form.addEventListener('submit', event => {
        if (!form.checkValidity()) {
          event.preventDefault()
          event.stopPropagation()
        }
  
        form.classList.add('was-validated')
      }, false)
    })

    const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
    const root = document.documentElement;
    if (toggleSwitch) {
        toggleSwitch.checked = root.getAttribute('data-theme') === 'dark';
        toggleSwitch.addEventListener('change', () => {
            const theme = toggleSwitch.checked ? 'dark' : 'light';
            root.setAttribute('data-theme', theme);
            root.setAttribute('data-bs-theme', theme);
            localStorage.setItem('theme', theme);
            // charts and maps need to redraw
            window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
        });
    }

    // escape user text before putting it in popup HTML
    window.escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g,
        c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

    window.toggleWishlist = async function(event, listingId) {
        event.preventDefault();
        event.stopPropagation();
        const btn = event.currentTarget;
        const icon = btn.querySelector('i');
        
        try {
            const response = await fetch(`/wishlist/${listingId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            const data = await response.json();
            if (data.added) {
                icon.classList.remove('fa-regular');
                icon.classList.add('fa-solid');
            } else {
                icon.classList.remove('fa-solid');
                icon.classList.add('fa-regular');
            }
        } catch (err) {
            console.error('Error toggling wishlist:', err);
        }
    }

    const toasts = document.querySelectorAll('.custom-toast');
    toasts.forEach(toast => {
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 500);
        }, 4000);
    });
  })()

// sentences go to AI search, plain place names are searched as typed
document.querySelectorAll("form[data-ai-search]").forEach(search => {
    const input = search.querySelector('input[name="q"]');
    const button = search.querySelector("button");
    const label = button.innerHTML;
    const isDescription = text => {
        const words = text.split(/\s+/).length;
        return words >= 4 || (words > 1 && /\d|\b(under|below|within|with|near|for|cheap|cheapest|budget)\b/i.test(text));
    };

    search.addEventListener("submit", event => {
        const text = input.value.trim();
        if (!isDescription(text)) return;
        event.preventDefault();
        const form = Object.assign(document.createElement("form"), { method: "POST", action: "/listings/ai-search" });
        form.append(Object.assign(document.createElement("input"), { type: "hidden", name: "description", value: text }));
        document.body.append(form);
        button.disabled = true;
        button.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-label="Searching"></span>';
        form.submit();
    });
    window.addEventListener("pageshow", () => {
        button.disabled = false;
        button.innerHTML = label;
    });
});
