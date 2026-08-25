// Non-Intrusive Bottom Toast Notification System
window.showToast = function(message, type = 'success', duration = 3500) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = 'position:fixed; bottom:24px; right:24px; z-index:999999; display:flex; flex-direction:column; gap:10px; pointer-events:none; font-family:system-ui, -apple-system, sans-serif;';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const isError = type === 'error';
    const isInfo = type === 'info';
    
    toast.style.cssText = `
        pointer-events:auto;
        display:flex;
        align-items:center;
        gap:12px;
        background:${isError ? '#2b0f1a' : (isInfo ? '#1a2736' : '#1e2d24')};
        color:#ffffff;
        border-left:5px solid ${isError ? '#ff4d4d' : (isInfo ? '#3399ff' : '#28a745')};
        padding:14px 20px;
        border-radius:12px;
        box-shadow:0 10px 30px rgba(0,0,0,0.25);
        font-size:0.92rem;
        font-weight:600;
        min-width:280px;
        max-width:450px;
        opacity:0;
        transform:translateY(20px) scale(0.95);
        transition:all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    const icon = isError ? '⚠️' : (isInfo ? 'ℹ️' : '✅');
    toast.innerHTML = `
        <span style="font-size:1.2rem;">${icon}</span>
        <span style="flex:1; line-height:1.4;">${message}</span>
        <button onclick="this.parentElement.remove()" style="background:none; border:none; color:rgba(255,255,255,0.6); cursor:pointer; font-size:1.1rem; padding:0 4px; line-height:1;" title="Dismiss">✕</button>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0) scale(1)';
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px) scale(0.95)';
        setTimeout(() => toast.remove(), 400);
    }, duration);
};

// Global non-blocking alert override
window.alert = function(msg) {
    if (!msg) return;
    const isError = /error|failed|please|must|cannot|select|invalid/i.test(msg);
    window.showToast(msg, isError ? 'error' : 'success');
};

// Global Site Content Form Saver
window.saveSiteContentForm = function() {
    const form = document.getElementById('site-content-form');
    if (!form) return;

    const formData = new FormData(form);
    const msgEl = document.getElementById('content-status-msg');

    fetch('/dashboard/content', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Accept': 'application/json'
        },
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            if (msgEl) {
                msgEl.style.display = 'block';
                msgEl.innerHTML = `${data.message} <a href="/" target="_blank" style="color:#065f46; font-weight:700; text-decoration:underline; margin-left:8px;">View Live Site ↗</a>`;
                setTimeout(() => { msgEl.style.display = 'none'; }, 4000);
            }
            window.showToast('Site copy & content saved successfully!', 'success');
        } else {
            window.showToast(data.message || 'Failed to save site content.', 'error');
        }
    })
    .catch(err => {
        window.showToast('Error saving content: ' + err.message, 'error');
    });
};

// Global Section Manager Reorder & Visibility Handler
window.toggleSectionAccordion = function(headerEl) {
    const row = headerEl.closest('.section-manager-row');
    if (!row) return;
    const body = row.querySelector('.section-accordion-body');
    const arrow = row.querySelector('.accordion-arrow');

    if (body) {
        const isHidden = body.style.display === 'none' || !body.style.display;
        body.style.display = isHidden ? 'block' : 'none';
        if (arrow) {
            arrow.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
        }
    }
};

window.addAccordionReviewItem = function() {
    const list = document.getElementById('accordion-reviews-list');
    if (!list) return;
    const idx = list.querySelectorAll('.accordion-review-item').length;
    const div = document.createElement('div');
    div.className = 'accordion-review-item';
    div.style.cssText = 'padding:12px; border-radius:10px; border:1px solid #eee; display:flex; flex-direction:column; gap:8px;';
    div.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <input type="text" name="reviews[${idx}][name]" value="" placeholder="Customer Name (e.g. Sarah Jenkins)" style="width:240px; padding:6px 10px; border-radius:6px; border:1px solid #ccc; font-weight:700;">
            <button type="button" class="btn btn-sm btn-outline" onclick="this.closest('.accordion-review-item').remove()" style="color:#dc2626; border-color:#fca5a5; padding:2px 8px; font-size:0.78rem;">Delete</button>
        </div>
        <textarea name="reviews[${idx}][quote]" rows="2" placeholder="Customer Quote / Testimonial..." style="width:100%; padding:6px 10px; border-radius:6px; border:1px solid #ccc; font-size:0.85rem; font-family:inherit;"></textarea>
    `;
    list.appendChild(div);
};

window.addAccordionFaqItem = function() {
    const list = document.getElementById('accordion-faqs-list');
    if (!list) return;
    const idx = list.querySelectorAll('.accordion-faq-item').length;
    const div = document.createElement('div');
    div.className = 'accordion-faq-item';
    div.style.cssText = 'padding:12px; border-radius:10px; border:1px solid #eee; display:flex; flex-direction:column; gap:8px;';
    div.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <input type="text" name="faqs[${idx}][q]" value="" placeholder="Question (e.g. Do you offer vegan cakes?)" style="flex:1; padding:6px 10px; border-radius:6px; border:1px solid #ccc; font-weight:700;">
            <button type="button" class="btn btn-sm btn-outline" onclick="this.closest('.accordion-faq-item').remove()" style="color:#dc2626; border-color:#fca5a5; padding:2px 8px; font-size:0.78rem;">Delete</button>
        </div>
        <textarea name="faqs[${idx}][a]" rows="2" placeholder="Answer / Bakery Policy..." style="width:100%; padding:6px 10px; border-radius:6px; border:1px solid #ccc; font-size:0.85rem; font-family:inherit;"></textarea>
    `;
    list.appendChild(div);
};

// Media Upload Handler for Section Backgrounds
window.uploadSectionMedia = function(fileInput, targetInputId) {
    if (!fileInput.files || !fileInput.files[0]) return;
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    window.showToast('Uploading background media...', 'info');

    fetch('/dashboard/upload-media', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            const target = document.getElementById(targetInputId);
            if (target) {
                target.value = data.url;
            }
            window.showToast('Media uploaded & linked successfully!', 'success');
        } else {
            window.showToast(data.message || 'Upload failed.', 'error');
        }
    })
    .catch(err => {
        window.showToast('Upload error: ' + err.message, 'error');
    });
};

// Trust Highlight Icon Picker Modal
window.activeIconTargetInput = null;
window.openIconPicker = function(inputEl) {
    window.activeIconTargetInput = inputEl;
    let modal = document.getElementById('icon-picker-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'icon-picker-modal';
        modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:99999; display:flex; justify-content:center; align-items:center;';
        modal.innerHTML = `
            <div style="background:white; padding:24px; border-radius:16px; max-width:400px; width:90%; box-shadow:0 10px 30px rgba(0,0,0,0.2); text-align:center;">
                <h4 style="margin:0 0 14px 0; color:#4c1d95;">🎨 Select Bakery Highlight Icon</h4>
                <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:10px; font-size:1.6rem; margin-bottom:18px;">
                    ${['🎂', '🚚', '📦', '💖', '🍰', '🧁', '📜', '🚗', '⭐', '🍪', '🏆', '👩‍🍳', '🥖', '🍓', '🎁', '📍', '⏰', '💳', '🛡️', '🎈', '💐', '🥂', '🎉', '🥐'].map(icon => `
                        <button type="button" onclick="selectPickedIcon('${icon}')" style="background:#f5f3ff; border:1px solid #ddd6fe; border-radius:10px; padding:8px; cursor:pointer; font-size:1.5rem; transition:transform 0.1s ease;" onmouseover="this.style.transform='scale(1.15)'" onmouseout="this.style.transform='scale(1)'">${icon}</button>
                    `).join('')}
                </div>
                <button type="button" onclick="document.getElementById('icon-picker-modal').style.display='none'" class="btn btn-outline btn-sm">Cancel</button>
            </div>
        `;
        document.body.appendChild(modal);
    } else {
        modal.style.display = 'flex';
    }
};

window.selectPickedIcon = function(icon) {
    if (window.activeIconTargetInput) {
        window.activeIconTargetInput.value = icon;
    }
    const modal = document.getElementById('icon-picker-modal');
    if (modal) modal.style.display = 'none';
};

window.moveSectionUp = function(btn) {
    const row = btn.closest('.section-manager-row');
    if (row && row.previousElementSibling) {
        row.parentNode.insertBefore(row, row.previousElementSibling);
        updateSectionOrderInputs();
    }
};

window.moveSectionDown = function(btn) {
    const row = btn.closest('.section-manager-row');
    if (row && row.nextElementSibling) {
        row.parentNode.insertBefore(row.nextElementSibling, row);
        updateSectionOrderInputs();
    }
};

function updateSectionOrderInputs() {
    const rows = document.querySelectorAll('#section-manager-list .section-manager-row');
    rows.forEach((row, idx) => {
        const orderInput = row.querySelector('.section-order-input');
        if (orderInput) {
            orderInput.value = idx + 1;
        }
    });
}

window.refreshPageBuilderPreview = function() {
    const frame = document.getElementById('page-builder-preview-iframe');
    if (!frame) return;
    // Drops any in-progress draft (srcdoc, set by the live-typing preview) and
    // goes back to the real saved page -- srcdoc otherwise takes rendering
    // precedence over src even after src is reassigned.
    frame.removeAttribute('srcdoc');
    // Re-assigning src (rather than frame.contentWindow.location.reload()) sidesteps
    // any cross-origin restriction when the tenant is on a custom domain, and forces
    // a fresh fetch instead of a cached document.
    const base = frame.src.split('?')[0];
    frame.src = base + '?_preview=' + Date.now();
};

// Both modes render the iframe at a fixed target width and scale it down
// with a CSS transform to fit the preview box, rather than letting either
// mode fall back to the container's natural width -- on a wide screen the
// preview column can easily exceed 768px on its own, which made "mobile"
// (previously just width:100%) render exactly as wide as desktop and look
// like the toggle did nothing. Forcing a real phone-width viewport for
// mobile guarantees the two modes always actually differ.
window.PAGE_BUILDER_MOBILE_PREVIEW_WIDTH = 390;
window.PAGE_BUILDER_DESKTOP_PREVIEW_WIDTH = 820;
window.pageBuilderPreviewDevice = 'mobile';

window.setPreviewDevice = function(mode, btnEl) {
    window.pageBuilderPreviewDevice = mode;
    // Scoped to this toggle's own container -- the Order Form Builder tab has
    // an identical-looking .preview-device-toggle, and both tabs' markup is
    // present in the DOM at once (just hidden), so a global clear here would
    // also blank out the *other* tab's active state.
    const toggle = btnEl ? btnEl.closest('.preview-device-toggle') : null;
    if (toggle) toggle.querySelectorAll('.preview-device-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    window.applyPageBuilderPreviewDevice();
};

window.applyPageBuilderPreviewDevice = function() {
    const wrapper = document.getElementById('page-builder-preview-wrapper');
    const box = document.getElementById('page-builder-preview-scale-box');
    const iframe = document.getElementById('page-builder-preview-iframe');
    if (!box || !iframe) return;

    // Toggled before reading box.clientWidth/clientHeight below -- the
    // phone-bezel CSS (narrower max-width, shorter scale-box) has to already
    // be applied for the scale math to measure the right container size.
    if (wrapper) {
        wrapper.classList.toggle('mobile-mode', window.pageBuilderPreviewDevice !== 'desktop');
    }

    const containerWidth = box.clientWidth;
    // 0 while the Page Builder tab's ancestor is display:none -- bail rather
    // than divide by a zero-derived scale, which would set an "Infinitypx"
    // height and a scale(0) transform that collapses the iframe to nothing.
    if (containerWidth === 0) return;

    const previewWidth = window.pageBuilderPreviewDevice === 'desktop'
        ? window.PAGE_BUILDER_DESKTOP_PREVIEW_WIDTH
        : window.PAGE_BUILDER_MOBILE_PREVIEW_WIDTH;
    const scale = Math.min(1, containerWidth / previewWidth);
    iframe.style.width = previewWidth + 'px';
    iframe.style.height = (box.clientHeight / scale) + 'px';
    iframe.style.transform = 'scale(' + scale + ')';
};

window.addEventListener('resize', function() {
    window.applyPageBuilderPreviewDevice();
});

// Page Builder's page-switcher (Home/About/Menu/Gallery/Policy tabs above the
// editor sidebar). Swaps which accordion panel is visible and re-renders the
// preview for that page, carrying forward whatever's currently typed in the
// form (an unsaved edit shouldn't look discarded just from switching tabs).
window.switchPageBuilderPage = function(page, btnEl) {
    document.querySelectorAll('.pagebuilder-page-tab').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    document.querySelectorAll('.pagebuilder-page-panel').forEach(p => { p.style.display = 'none'; });
    const panel = document.getElementById('pagebuilder-page-panel-' + page) ||
        document.querySelector('.pagebuilder-page-panel[data-page="' + page + '"]');
    if (panel) panel.style.display = 'flex';

    const pageInput = document.getElementById('page-builder-active-page');
    if (pageInput) pageInput.value = page;

    const urls = window.PAGE_BUILDER_PAGE_URLS || {};
    const liveUrl = urls[page];
    if (liveUrl) {
        const frame = document.getElementById('page-builder-preview-iframe');
        // Reset to this page's real published URL first -- this is the
        // fallback refreshPageBuilderPreview() ("Show Live") reloads from,
        // and it's immediately overlaid below by the fresh draft render
        // (srcdoc always wins over src once both are present).
        if (frame) {
            frame.removeAttribute('srcdoc');
            frame.src = liveUrl;
        }
        const openLink = document.getElementById('page-builder-open-live-link');
        if (openLink) openLink.href = liveUrl;
    }

    if (window.renderPageBuilderDraftPreview) {
        window.renderPageBuilderDraftPreview();
    }
};

// Order Form Builder preview device toggle. Unlike the Page Builder preview,
// this mockup is plain DOM (populated by renderLivePreview() from
// window._customFields), not an iframe -- so switching devices is just a
// container resize/class toggle, no scale transform needed.
window.setOrderFormPreviewDevice = function(mode, btnEl) {
    const frame = document.getElementById('order-form-preview-frame');
    const toggle = btnEl ? btnEl.closest('.preview-device-toggle') : null;
    if (toggle) {
        toggle.querySelectorAll('.preview-device-btn').forEach(b => b.classList.remove('active'));
        if (btnEl) btnEl.classList.add('active');
    }
    if (frame) frame.classList.toggle('desktop-mode', mode === 'desktop');
};

window.saveSectionManagerForm = function() {
    updateSectionOrderInputs();
    const form = document.getElementById('section-manager-form');
    if (!form) return;

    const formData = new FormData(form);
    const msgEl = document.getElementById('section-manager-msg');

    fetch('/dashboard/sections', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Accept': 'application/json'
        },
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            if (window.markOnboardingStepDone) window.markOnboardingStepDone('page_builder');
            if (msgEl) {
                msgEl.style.display = 'block';
                msgEl.innerHTML = `${data.message} <a href="/" target="_blank" style="color:#4c1d95; font-weight:700; text-decoration:underline; margin-left:8px;">View Live Site ↗</a>`;
                setTimeout(() => { msgEl.style.display = 'none'; }, 4000);
            }
            window.showToast('Section order & visibility saved successfully!', 'success');
            window.refreshPageBuilderPreview();
        } else {
            window.showToast(data.message || 'Failed to save section settings.', 'error');
        }
    })
    .catch(err => {
        window.showToast('Error saving sections: ' + err.message, 'error');
    });
};

window.saveBusinessInfoForm = function() {
    const form = document.getElementById('business-info-form');
    if (!form) return;

    const formData = new FormData(form);
    const msgEl = document.getElementById('business-info-msg');

    fetch('/dashboard/settings/business', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Accept': 'application/json'
        },
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            if (msgEl) {
                msgEl.style.display = 'block';
                msgEl.textContent = data.message;
                setTimeout(() => { msgEl.style.display = 'none'; }, 4000);
            }
            window.showToast('Business info & SEO saved!', 'success');
        } else {
            window.showToast(data.message || 'Failed to save business info.', 'error');
        }
    })
    .catch(err => {
        window.showToast('Error saving business info: ' + err.message, 'error');
    });
};

// Per-section color pickers (Page Builder accordion). Unlike the old
// tenant-wide Brand Colors card, these inputs live inside #section-manager-
// form itself, so unchecking one and clicking "Save All Changes" is enough
// to clear it -- a disabled color input is simply omitted from FormData,
// and the backend rebuilds section_colors from scratch on every save rather
// than merging, so nothing needs to explicitly signal "clear this."
window.toggleSectionColorInput = function(checkboxEl) {
    const targetId = checkboxEl.getAttribute('data-target');
    const input = document.getElementById(targetId);
    if (!input) return;

    if (checkboxEl.checked) {
        input.disabled = false;
    } else {
        input.value = input.getAttribute('data-default') || input.value;
        input.disabled = true;
    }

    // Section color changes should reflect in the live preview same as any
    // other Page Builder field -- toggling a checkbox isn't an 'input'/
    // 'change' event on the color input itself, so nothing would otherwise
    // trigger a re-render.
    if (window.renderPageBuilderDraftPreview) {
        window.renderPageBuilderDraftPreview();
    }
};

// Global Mobile Sidebar Drawer Toggle
window.toggleAdminMobileSidebar = function toggleAdminMobileSidebar() {
    const sidebar = document.getElementById('admin-sidebar-drawer');
    const overlay = document.getElementById('admin-sidebar-overlay');
    if (sidebar) sidebar.classList.toggle('open');
    if (overlay) overlay.classList.toggle('active');
};

document.addEventListener('DOMContentLoaded', () => {
    init12StepOrderForm();
    initAdminPortal();
    renderInteractiveCalendar();
    initOrderModalTrigger();
    initGalleryFiltering();
    handleHashNavigation();
    initEntranceAnimations();
    initPageBuilderLivePreview();
});

// Debounced "preview my unsaved edits" for the Page Builder tab. Never saves
// anything -- posts the current (in-progress) form state to a preview-only
// endpoint that renders the real storefront template without persisting, and
// drops the returned HTML into the preview iframe via srcdoc. Explicit Save
// is still required to actually publish; this only lets the baker see what
// their edits would look like first.
function initPageBuilderLivePreview() {
    const form = document.getElementById('section-manager-form');
    if (!form) return;

    let debounceTimer = null;
    let abortController = null;

    form.addEventListener('input', schedulePageBuilderPreview);
    form.addEventListener('change', schedulePageBuilderPreview);

    // Exposed so switchPageBuilderPage() can force an immediate re-render when
    // the baker changes page tabs -- a tab click isn't a form input/change
    // event, so without this the preview would keep showing whichever page
    // was last edited instead of the newly selected one.
    window.renderPageBuilderDraftPreview = renderDraftPreview;

    function schedulePageBuilderPreview() {
        const statusEl = document.getElementById('page-builder-preview-status');
        if (statusEl) { statusEl.textContent = 'Updating preview…'; statusEl.style.display = 'inline'; }
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(renderDraftPreview, 900);
    }

    function renderDraftPreview() {
        const iframe = document.getElementById('page-builder-preview-iframe');
        const statusEl = document.getElementById('page-builder-preview-status');
        if (!iframe) return;

        if (window.updateSectionOrderInputs) window.updateSectionOrderInputs();

        // Strip file inputs -- this fires on every keystroke and must never
        // upload/write files to disk. Already-uploaded media is represented
        // by a text/hidden input holding the resulting URL, which IS sent.
        const formData = new FormData(form);
        form.querySelectorAll('input[type="file"]').forEach(el => {
            if (el.name) formData.delete(el.name);
        });

        if (abortController) abortController.abort();
        abortController = new AbortController();

        fetch('/dashboard/sections/preview', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            },
            body: formData,
            signal: abortController.signal
        })
        .then(res => res.text())
        .then(html => {
            // Deliberately NOT touching the src attribute -- srcdoc already
            // takes rendering precedence over src whenever both are present,
            // and "Show Live" (refreshPageBuilderPreview) depends on src
            // still holding the real public URL to reload later.
            iframe.srcdoc = html;
            if (statusEl) statusEl.style.display = 'none';
        })
        .catch(err => {
            if (err.name === 'AbortError') return;
            console.error('Page builder preview error:', err);
            if (statusEl) statusEl.textContent = 'Preview update failed';
        });
    }
}

// Scroll-triggered entrance animations, theme-agnostic (works on every storefront theme
// since they all share this markup/CSS). Progressive enhancement: sections are only
// hidden once JS has confirmed it can reveal them, so content never gets stuck invisible.
function initEntranceAnimations() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const revealGroups = [
        '#storefront-view > section',
        '.about-hero-section, .meet-founder-section, .ingredients-section, .about-specialties-section',
        '.gallery-page-section',
        '.menu-hero-section, .menu-text-section, .image-menu-wrapper',
        '.policy-hero-section',
        '.highlights-bar .highlight-item',
        '.categories-grid-exact .category-card-exact',
        '.reviews-grid .cloud-review-card',
        '.gallery-masonry-grid .gallery-card',
        '.ingredients-grid-6 .ingredient-card',
        '.rustic-shelf-row .rustic-shelf-card',
        '.rustic-steps-list .rustic-step-row',
        '.rustic-ingredients-list .rustic-ingredient-row',
        '.rustic-recipe-list .rustic-recipe-row'
    ];

    const seen = new Set();
    const targets = [];
    revealGroups.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            if (seen.has(el) || el.classList.contains('hero-section')) return;
            seen.add(el);
            targets.push(el);
        });
    });

    if (targets.length === 0) return;

    // Stagger items that share a parent (e.g. cards in a grid) instead of the whole page.
    // will-change is set now (while idle, well before scroll) so the browser promotes each
    // element to its own compositor layer ahead of time — without this, that promotion cost
    // gets paid synchronously the moment the reveal fires, which is what caused scrolling to
    // hitch right as each section animated in.
    const staggerIndex = new Map();
    targets.forEach(el => {
        const parent = el.parentElement;
        const i = staggerIndex.get(parent) || 0;
        el.style.setProperty('--reveal-i', Math.min(i, 6));
        staggerIndex.set(parent, i + 1);
        el.classList.add('js-reveal');
        el.style.willChange = 'opacity, transform';
    });

    // Positive bottom rootMargin fires the reveal ~200px before an element actually reaches
    // the viewport, so the fade/slide finishes ahead of the user's scroll position instead of
    // racing it — nothing should still be animating by the time it's actually on screen.
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.classList.add('is-visible');
                el.addEventListener('transitionend', () => {
                    el.style.willChange = 'auto';
                }, { once: true });
                observer.unobserve(el);
            }
        });
    }, { threshold: 0, rootMargin: '0px 0px 200px 0px' });

    targets.forEach(el => observer.observe(el));
}

// Window Hash Listener for SPA Routing (#gallery, #admin, #home)
window.addEventListener('hashchange', () => {
    handleHashNavigation();
});

function handleHashNavigation() {
    const hash = window.location.hash;
    if (hash === '#gallery') {
        toggleView('gallery');
    } else if (hash === '#about') {
        toggleView('about');
    } else if (hash === '#admin' || hash === '#admin-portal-view') {
        toggleView('admin');
    } else if (hash === '#home') {
        if (document.getElementById('storefront-view')) {
            toggleView('storefront');
        }
        if (history.replaceState) {
            history.replaceState(null, null, window.location.pathname + window.location.search);
        }
    }
}

// Global View Navigation Switcher
window.toggleView = function(view) {
    const storefront = document.getElementById('storefront-view');
    const aboutPage = document.getElementById('about-page-view');
    const galleryPage = document.getElementById('gallery-page-view');
    const adminPortal = document.getElementById('admin-portal-view');

    if (storefront) storefront.style.display = 'none';
    if (aboutPage) aboutPage.style.display = 'none';
    if (galleryPage) galleryPage.style.display = 'none';
    if (adminPortal) adminPortal.style.display = 'none';

    if (view === 'admin') {
        if (adminPortal) adminPortal.style.display = 'block';
        window.location.hash = 'admin';
    } else if (view === 'gallery') {
        if (galleryPage) galleryPage.style.display = 'block';
        window.location.hash = 'gallery';
    } else if (view === 'about') {
        if (aboutPage) aboutPage.style.display = 'block';
        window.location.hash = 'about';
    } else {
        if (storefront) storefront.style.display = 'block';
        if (window.location.hash && history.replaceState) {
            history.replaceState(null, null, window.location.pathname + window.location.search);
        }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// State Store
const state = {
    currentStep: 1,
    selectedProducts: [],
    selectedDate: null,
    selectedFlavors: [],
    selectedFrosting: [],
    selectedFillings: [],
    fulfillment: 'pickup',
    shippingFee: 0,
    discounts: 0,
    subtotal: 0,
    total: 0,
    deposit: 0,
    uploadedFiles: []
};

function updateFulfillmentWrappers() {
    const addrWrap = document.getElementById('address-wrapper');
    const shipWrap = document.getElementById('shipping-wrapper');
    const timeSlotWrap = document.getElementById('time-slot-wrapper');
    if (addrWrap) addrWrap.style.display = state.fulfillment === 'delivery' ? 'block' : 'none';
    if (shipWrap) shipWrap.style.display = state.fulfillment === 'shipping' ? 'block' : 'none';
    // Shipping has no pickup/delivery time frame to pick, so hide it entirely
    // when shipping is selected — a shipped order doesn't need a time slot.
    if (timeSlotWrap) timeSlotWrap.style.display = state.fulfillment === 'shipping' ? 'none' : 'block';

    // Pickup and Delivery each have their own configured time slot list
    // (Tenant::normalizedFulfillmentSettings()) — rebuild the radio grid to
    // match whichever method is currently selected, instead of always
    // showing the list the page happened to render with on first paint.
    const timeGrid = document.getElementById('time-radio-grid');
    if (timeGrid && state.fulfillment !== 'shipping') {
        const fs = window._fulfillmentSettings || {};
        const fallback = ['8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM'];
        const times = (state.fulfillment === 'delivery' ? fs.delivery_times : fs.pickup_times) || [];
        const slots = times.length ? times : fallback;
        const previouslyChecked = timeGrid.querySelector('input[name="order-time"]:checked')?.value;
        const keepIndex = previouslyChecked && slots.includes(previouslyChecked) ? slots.indexOf(previouslyChecked) : Math.min(2, slots.length - 1);

        timeGrid.innerHTML = slots.map((slot, idx) => `
            <label class="time-radio-card" style="background:#fff; border:1px solid #ddd; padding:8px 16px; border-radius:8px; cursor:pointer;">
                <input type="radio" name="order-time" value="${slot}" ${idx === keepIndex ? 'checked' : ''}> ${slot}
            </label>
        `).join('');
    }
}

// Modal Order Form Triggers
function initOrderModalTrigger() {
    document.querySelectorAll('.trigger-order-modal, .nav-order-btn, .about-cta-btn, [data-trigger="order"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openOrderModal();
        });
    });

    const modal = document.getElementById('order-modal-popup');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeOrderModal();
            }
        });
    }
}

window.openOrderModal = function() {
    const modal = document.getElementById('order-modal-popup');
    if (modal) modal.style.display = 'flex';
};

window.closeOrderModal = function() {
    const modal = document.getElementById('order-modal-popup');
    if (modal) modal.style.display = 'none';
};

// Complete 12-Step Form Navigation Logic
function init12StepOrderForm() {
    // Step 1: Product Selection
    const productGrid = document.getElementById('product-grid');
    if (productGrid) {
        productGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.product');
            if (!card) return;

            const name = card.dataset.name || card.innerText.split('\n')[0];
            const price = parseFloat(card.dataset.price || 0);

            card.classList.toggle('selected');

            if (card.classList.contains('selected')) {
                state.selectedProducts.push({ name, price });
            } else {
                state.selectedProducts = state.selectedProducts.filter(p => p.name !== name);
            }

            // Which flavor step applies can change every time the product
            // selection changes (a different linked step, or none at all) —
            // clear any flavor picks so a choice from a step that's about to
            // become hidden can't silently ride along into the submitted
            // order. A hidden step's chips stay in the DOM (just CSS-hidden),
            // so without this a stale .selected class would still be picked
            // up by the flavors collector at submit time.
            state.selectedFlavors.length = 0;
            document.querySelectorAll('[data-flavor-list] .product.selected').forEach(el => el.classList.remove('selected'));

            updateCartSummary();
        });
    }

    // Step Next / Back Button Binding — direction-aware so goToStep() can
    // skip forward or backward over any flavor step that isn't relevant to
    // the product(s) currently selected (see shouldShowStep()).
    document.querySelectorAll('.next-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextStepId = btn.id.replace('to-step-', '');
            if (nextStepId) goToStep(parseInt(nextStepId), 1);
        });
    });

    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const prevStepId = btn.id.replace('back-step-', '');
            if (prevStepId) goToStep(parseInt(prevStepId), -1);
        });
    });

    // A tenant can now have more than one flavors-type step (each linked to
    // different products — see Product::flavor_step_key), so each gets its
    // own container id (flavor-list-N) instead of the single shared
    // 'flavor-list' frosting/fillings still use. All of them still push
    // into the same state.selectedFlavors, since shouldShowStep() below
    // guarantees only one flavor step is ever visible/interactive for a
    // given product selection at a time.
    document.querySelectorAll('[data-flavor-list]').forEach(grid => {
        setupMultiSelectGrid(grid.id, state.selectedFlavors);
    });
    setupMultiSelectGrid('frosting-list', state.selectedFrosting);
    setupMultiSelectGrid('filling-list', state.selectedFillings);

    // Step 7: Fulfillment Option Toggle (Pickup / Delivery / Shipping)
    const fulfillmentGrid = document.getElementById('fulfillment-grid');
    if (fulfillmentGrid) {
        // Sync state.fulfillment to whichever chip actually rendered as
        // active server-side (the first enabled option), rather than
        // trusting a hardcoded default that could be disabled by the baker.
        const activeChip = fulfillmentGrid.querySelector('.token-option.active');
        if (activeChip) state.fulfillment = activeChip.dataset.value;
        updateFulfillmentWrappers();

        fulfillmentGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.token-option');
            if (!card) return;
            document.querySelectorAll('.token-option').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            state.fulfillment = card.dataset.value;
            updateFulfillmentWrappers();
            updateCartSummary();
        });
    }

    const shippingStateSelect = document.getElementById('shipping-state');
    if (shippingStateSelect) {
        shippingStateSelect.addEventListener('change', updateCartSummary);
    }

    // Step 9: Social Media Discounts
    const socialGrid = document.getElementById('social-grid');
    if (socialGrid) {
        socialGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.product');
            if (!card) return;
            card.classList.toggle('selected');
            calculateDiscounts();
        });
    }

    // Step 10: Drag & Drop + File Upload for Inspiration Photos
    const fileInput = document.getElementById('inspiration-upload');
    const dropzone = document.getElementById('upload-container');
    const previewGallery = document.getElementById('preview-gallery');

    if (fileInput && previewGallery) {
        fileInput.addEventListener('change', (e) => {
            handleFileUploads(e.target.files, previewGallery);
        });
    }

    if (dropzone) {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            }, false);
        });

        dropzone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files && previewGallery) {
                handleFileUploads(files, previewGallery);
            }
        });
    }

    // Terms Checkbox Enablement — the Accept button's id is
    // `to-step-{{ $nextStepNum }}` (order_modal.blade.php), a number
    // derived from this tenant's own custom form_schema step order, not a
    // fixed value. A hardcoded 'to-step-12' here only happened to work for
    // a tenant whose terms step landed at exactly step 11; for any other
    // step order (e.g. blushedcrumbsbakehouse's) the button was never
    // found, so the checkbox never enabled it. Scoping the lookup to the
    // checkbox's own step container finds the right button regardless of
    // its number.
    const termsCheck = document.getElementById('terms-agree-checkbox');
    const termsNextBtn = termsCheck?.closest('.step')?.querySelector('.next-btn');
    if (termsCheck && termsNextBtn) {
        termsCheck.addEventListener('change', () => {
            termsNextBtn.disabled = !termsCheck.checked;
        });
    }

    // Step 12: Order Submission with Server AJAX & SMTP Email
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const clientName = document.getElementById('contact-name').value.trim();
            const clientEmail = document.getElementById('contact-email').value.trim();
            const clientPhone = document.getElementById('contact-phone').value.trim();
            const submitBtn = document.getElementById('submit-form-btn');
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || document.querySelector('input[name="_token"]')?.value || '';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerText = '⏳ Submitting & Sending Email...';
            }

            // Collect notes and allergies
            const notesVal = document.getElementById('order-notes')?.value || '';
            const allergiesVal = document.getElementById('order-allergies')?.value || '';

            // Selected Flavors, Frosting, Fillings
            const selectedFlavors = Array.from(document.querySelectorAll('[data-flavor-list] .product.selected')).map(el => el.innerText.trim());
            const selectedFrosting = Array.from(document.querySelectorAll('#frosting-list .product.selected')).map(el => el.innerText.trim());
            const selectedFillings = Array.from(document.querySelectorAll('#filling-list .product.selected')).map(el => el.innerText.trim());
            const selectedSocials = Array.from(document.querySelectorAll('#social-grid .product.selected')).map(el => el.innerText.trim());

            // Selected Time slot radio
            const selectedTimeSlot = document.querySelector('input[name="order-time"]:checked')?.value || '9:30 AM';
            const deliveryAddressVal = document.getElementById('delivery-address')?.value || '';
            const shippingAddressVal = document.getElementById('shipping-address')?.value || '';
            const shippingStateVal = document.getElementById('shipping-state')?.value || '';

            const formData = new FormData();
            formData.append('client_name', clientName);
            formData.append('client_email', clientEmail);
            formData.append('client_phone', clientPhone);
            formData.append('due_date', state.selectedDate || '');
            formData.append('time_slot', selectedTimeSlot);
            formData.append('fulfillment_type', state.fulfillment || 'pickup');
            formData.append('delivery_address', deliveryAddressVal);
            formData.append('shipping_address', shippingAddressVal);
            formData.append('shipping_state', shippingStateVal);
            formData.append('shipping_fee', state.shippingFee || 0);
            formData.append('delivery_fee', state.deliveryFee || 0);
            formData.append('special_notes', notesVal);
            formData.append('allergies', allergiesVal);
            formData.append('total_price', state.total || 0);

            formData.append('items', JSON.stringify(state.selectedProducts || []));
            formData.append('flavors', JSON.stringify(selectedFlavors || []));
            formData.append('frosting', JSON.stringify(selectedFrosting || []));
            formData.append('fillings', JSON.stringify(selectedFillings || []));
            formData.append('social_follows', JSON.stringify(selectedSocials || []));

            if (state.uploadedFiles && state.uploadedFiles.length > 0) {
                state.uploadedFiles.forEach((file) => {
                    formData.append('inspiration_files[]', file);
                });
            }

            fetch('/order', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    document.getElementById('form-container-toggle').style.display = 'none';
                    document.getElementById('thank-you-container').style.display = 'block';

                    const newOrderObj = data.order || {
                        order_number: data.order_number,
                        client_name: clientName,
                        client_email: clientEmail,
                        client_phone: clientPhone,
                        due_date: state.selectedDate || '2026-07-28',
                        time_slot: selectedTimeSlot,
                        fulfillment_type: state.fulfillment,
                        items: state.selectedProducts,
                        total_price: state.total,
                        deposit_amount: state.deposit,
                        status: 'new'
                    };
                    appendOrderToAdminQueue(newOrderObj);
                } else {
                    alert('Error submitting order: ' + (data.message || 'Validation failed.'));
                }
            })
            .catch(err => {
                console.error('Order Submit Error:', err);
                alert('An error occurred while submitting your order.');
            })
            .finally(() => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerText = 'Submit Order';
                }
            });
        });
    }
}

function handleFileUploads(files, previewGallery) {
    const statusEl = document.getElementById('upload-count-status');
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imgWrap = document.createElement('div');
                imgWrap.style.cssText = 'position:relative; width:100px; height:100px; border-radius:12px; overflow:hidden; border:2px solid #e67399; box-shadow:0 4px 12px rgba(0,0,0,0.1); background:white;';
                imgWrap.innerHTML = `
                    <img src="${e.target.result}" style="width:100%; height:100%; object-fit:cover;">
                    <span style="position:absolute; bottom:4px; left:4px; background:rgba(40,167,69,0.9); color:white; font-size:10px; font-weight:700; padding:2px 6px; border-radius:8px;">✅ Uploaded</span>
                    <span style="position:absolute; top:4px; right:4px; background:rgba(92,29,55,0.85); color:white; border-radius:50%; width:22px; height:22px; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; cursor:pointer;" onclick="this.parentElement.remove(); updateUploadCountStatus();">✕</span>
                `;
                previewGallery.appendChild(imgWrap);
                state.uploadedFiles.push(file);
                updateUploadCountStatus();
            };
            reader.readAsDataURL(file);
        }
    });
}

function updateUploadCountStatus() {
    const statusEl = document.getElementById('upload-count-status');
    const previewGallery = document.getElementById('preview-gallery');
    if (statusEl && previewGallery) {
        const count = previewGallery.children.length;
        if (count > 0) {
            statusEl.style.display = 'block';
            statusEl.innerText = `✅ ${count} Inspiration photo(s) uploaded successfully!`;
        } else {
            statusEl.style.display = 'none';
        }
    }
}


// A flavors-type step is conditional: if no product claims it (its
// step-key doesn't appear on any product's data-flavor-step-key —
// window._claimedFlavorStepKeys, computed server-side), it's the
// default/global case and always shows, exactly like every tenant's
// behavior before per-product flavor lists existed. If it IS claimed by
// at least one product, it only shows when one of the currently selected
// products claims it specifically. Every other step type is unconditional.
function shouldShowStep(stepNum) {
    const el = document.getElementById('step-' + stepNum);
    if (!el || el.dataset.stepType !== 'flavors') return true;

    const stepKey = el.dataset.stepKey;
    const claimed = window._claimedFlavorStepKeys || [];
    if (!stepKey || !claimed.includes(stepKey)) return true;

    const selectedKeys = Array.from(document.querySelectorAll('#product-grid .product.selected'))
        .map(p => p.dataset.flavorStepKey)
        .filter(Boolean);

    return selectedKeys.includes(stepKey);
}

function goToStep(requestedStepNum, direction = 1) {
    const totalSteps = document.querySelectorAll('.step').length;
    let stepNum = requestedStepNum;
    while (stepNum >= 1 && stepNum <= totalSteps && !shouldShowStep(stepNum)) {
        stepNum += direction;
    }
    // Ran off either end without finding a visible step (shouldn't happen
    // in practice — contact_info and products are never conditional) —
    // fall back to whatever the caller originally asked for rather than
    // showing nothing.
    if (stepNum < 1 || stepNum > totalSteps) {
        stepNum = Math.min(Math.max(requestedStepNum, 1), totalSteps);
    }

    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    const targetStep = document.getElementById(`step-${stepNum}`);
    if (targetStep) targetStep.classList.add('active');
    state.currentStep = stepNum;
}

function updateCartSummary() {
    state.subtotal = state.selectedProducts.reduce((sum, item) => sum + item.price, 0);

    // Calculate option add-on prices across selected chips
    let optionAddons = 0;
    document.querySelectorAll('.product.selected[data-addon-price]').forEach(el => {
        const addon = parseFloat(el.dataset.addonPrice || 0);
        if (!isNaN(addon) && addon > 0) {
            optionAddons += addon;
        }
    });

    // Calculate option add-on prices across selects
    document.querySelectorAll('select.custom-step-select').forEach(sel => {
        const selectedOpt = sel.options[sel.selectedIndex];
        if (selectedOpt && selectedOpt.dataset && selectedOpt.dataset.addonPrice) {
            const addon = parseFloat(selectedOpt.dataset.addonPrice || 0);
            if (!isNaN(addon) && addon > 0) {
                optionAddons += addon;
            }
        }
    });

    // Shipping fee, if the customer currently has Shipping selected and the
    // baker charges a flat rate (TBD-mode shipping adds nothing here — the
    // baker follows up with a quote after the order comes in).
    const fSettings = window._fulfillmentSettings || {};
    state.shippingFee = (state.fulfillment === 'shipping' && fSettings.shipping_rate_mode === 'flat')
        ? parseFloat(fSettings.shipping_flat_rate || 0)
        : 0;

    // Delivery fee, same idea — only applies when Delivery is the currently
    // selected method.
    state.deliveryFee = state.fulfillment === 'delivery'
        ? parseFloat(fSettings.delivery_fee || 0)
        : 0;

    state.total = Math.max(0, state.subtotal + optionAddons - state.discounts + state.shippingFee + state.deliveryFee);
    state.deposit = state.total * 0.5;

    const itemsSummaryText = state.selectedProducts.length > 0
        ? state.selectedProducts.map(p => p.name).join(', ')
        : 'No items selected';

    const listEl = document.getElementById('cart-items-list');
    const summaryEl = document.getElementById('cart-summary');
    const globalItemsEl = document.getElementById('global-cart-items-summary');
    const globalTotalEl = document.getElementById('global-cart-total-estimate');
    const step1Next = document.getElementById('to-step-2');

    if (listEl) listEl.innerHTML = itemsSummaryText;
    if (globalItemsEl) globalItemsEl.innerText = itemsSummaryText;

    if (summaryEl) {
        summaryEl.innerHTML = window._showOrderTotal === false
            ? `Items: ${state.selectedProducts.length}`
            : `Items: ${state.selectedProducts.length} <br> <strong>Total: $${state.total.toFixed(2)}</strong>`;
    }

    if (globalTotalEl) {
        globalTotalEl.innerText = `$${state.total.toFixed(2)}`;
    }

    if (step1Next) {
        step1Next.disabled = state.selectedProducts.length === 0;
    }
}

function calculateDiscounts() {
    const selectedSocials = document.querySelectorAll('#social-grid .product.selected');
    state.discounts = selectedSocials.length * 5;
    updateCartSummary();
}

function setupMultiSelectGrid(elementId, targetArray) {
    const grid = document.getElementById(elementId);
    if (!grid) return;

    grid.addEventListener('click', (e) => {
        const card = e.target.closest('.product, .option-chip');
        if (!card) return;
        card.classList.toggle('selected');
        const name = card.dataset.cleanName || card.dataset.name || card.innerText.trim();
        
        if (targetArray) {
            if (card.classList.contains('selected')) {
                if (!targetArray.includes(name)) targetArray.push(name);
            } else {
                const idx = targetArray.indexOf(name);
                if (idx > -1) targetArray.splice(idx, 1);
            }
        }

        updateCartSummary();
    });
}

// Universal Chip & Option Click Delegation for Custom Steps
document.addEventListener('click', (e) => {
    const card = e.target.closest('.option-chip, .option-chip-grid .product, [id*="custom-chip-list"] .product');
    if (!card) return;

    // Skip grids with custom click handlers
    if (card.closest('#product-grid, #fulfillment-grid, #social-grid, [data-flavor-list], #frosting-list, #filling-list')) return;

    card.classList.toggle('selected');
    updateCartSummary();
});

let currentCalYear = new Date().getFullYear();
let currentCalMonth = new Date().getMonth();

function renderInteractiveCalendar() {
    const calGrid = document.getElementById('interactive-calendar-grid');
    if (!calGrid) return;

    calGrid.innerHTML = '';
    
    // Create Header for Month Navigation if it doesn't exist
    let calHeader = document.getElementById('interactive-calendar-header');
    if (!calHeader) {
        calHeader = document.createElement('div');
        calHeader.id = 'interactive-calendar-header';
        calHeader.style.cssText = 'display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; font-weight:600;';
        calGrid.parentNode.insertBefore(calHeader, calGrid);
    }
    
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    calHeader.innerHTML = `
        <button class="btn btn-outline btn-sm" id="prev-month-btn" style="padding:4px 10px; border-radius:6px;">&larr;</button>
        <span style="font-size:1.1rem; color:var(--dark-text);">${monthNames[currentCalMonth]} ${currentCalYear}</span>
        <button class="btn btn-outline btn-sm" id="next-month-btn" style="padding:4px 10px; border-radius:6px;">&rarr;</button>
    `;
    
    document.getElementById('prev-month-btn').addEventListener('click', (e) => {
        e.preventDefault();
        currentCalMonth--;
        if (currentCalMonth < 0) { currentCalMonth = 11; currentCalYear--; }
        renderInteractiveCalendar();
    });
    
    document.getElementById('next-month-btn').addEventListener('click', (e) => {
        e.preventDefault();
        currentCalMonth++;
        if (currentCalMonth > 11) { currentCalMonth = 0; currentCalYear++; }
        renderInteractiveCalendar();
    });

    const daysInMonth = new Date(currentCalYear, currentCalMonth + 1, 0).getDate();
    const firstDayIndex = new Date(currentCalYear, currentCalMonth, 1).getDay(); // 0 = Sunday

    const bSettings = window._serverBookingSettings || {};
    const leadTimeEnabled = bSettings.lead_time_enabled ?? (localStorage.getItem('lead_time_enabled') !== '0');
    const leadTimeDays = parseInt(bSettings.lead_time_days ?? (localStorage.getItem('lead_time_days') || 3));

    const customBlocked = window.adminCalState?.blockedDates
        ? Array.from(window.adminCalState.blockedDates)
        : (bSettings.blocked_dates || []);

    const recurringClosed = window.adminCalState?.recurringClosedDays || bSettings.recurring_closed_days || [0, 1];

    const today = new Date();
    today.setHours(0,0,0,0);
    const leadCutoff = new Date(today);
    
    // Toggle ON (leadTimeEnabled = true) means standard 3 days. 
    // Toggle OFF means custom number of days.
    const actualLeadDays = leadTimeEnabled ? 3 : leadTimeDays;
    leadCutoff.setDate(today.getDate() + actualLeadDays);

    // Add empty slots for days before the 1st of the month
    for (let i = 0; i < firstDayIndex; i++) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'cal-day empty';
        emptyEl.style.visibility = 'hidden';
        calGrid.appendChild(emptyEl);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(currentCalYear, currentCalMonth, day);
        const dayOfWeek = dateObj.getDay();
        const dateStr = `${currentCalYear}-${String(currentCalMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        const isCustomBlocked = customBlocked.includes(dateStr);
        const isRecurringClosed = recurringClosed.includes(dayOfWeek);
        
        let isLeadTimeBlocked = false;
        if (dateObj < leadCutoff && dateObj >= today) {
            isLeadTimeBlocked = true;
        }
        
        // Also block days in the past
        let isPast = false;
        if (dateObj < today) {
            isPast = true;
        }

        const isBooked = isCustomBlocked || isRecurringClosed || isLeadTimeBlocked || isPast;

        const dayEl = document.createElement('div');
        dayEl.className = `cal-day ${isBooked ? 'booked' : ''}`;
        
        if (isPast) dayEl.title = 'Past Date';
        else if (isLeadTimeBlocked) dayEl.title = `Unavailable (${actualLeadDays}-day lead time required)`;
        else if (isRecurringClosed && !isCustomBlocked) dayEl.title = 'Closed (Weekly)';
        else if (isCustomBlocked) dayEl.title = 'Blocked Date';
        
        dayEl.innerText = day;
        
        // If this date was previously selected, mark it
        if (state.selectedDate === dateStr) {
            dayEl.classList.add('selected');
        }

        if (!isBooked) {
            dayEl.addEventListener('click', () => {
                document.querySelectorAll('#interactive-calendar-grid .cal-day').forEach(d => d.classList.remove('selected'));
                dayEl.classList.add('selected');
                state.selectedDate = dateStr;
                const selDateEl = document.getElementById('selected-date');
                if (selDateEl) selDateEl.innerText = state.selectedDate;
                
                const stepSec = dayEl.closest('.step');
                if (stepSec) {
                    const nextBtn = stepSec.querySelector('.next-btn');
                    if (nextBtn) nextBtn.disabled = false;
                }
            });
        }

        calGrid.appendChild(dayEl);
    }
}


// Dedicated Gallery Filtering & Lightbox
function initGalleryFiltering() {
    const filterBtns = document.querySelectorAll('.gallery-filter-bar .filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.filter;
            const galleryCards = document.querySelectorAll('.gallery-masonry-grid .gallery-card');

            galleryCards.forEach(card => {
                if (category === 'all' || card.dataset.category === category) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

window.openLightbox = function(imageSrc, caption) {
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');

    if (modal && img) {
        img.src = imageSrc;
        img.alt = caption || 'Gallery Preview';
        if (cap) cap.innerText = caption || '';
        modal.style.display = 'flex';
    }
};

window.closeLightbox = function() {
    const modal = document.getElementById('lightbox-modal');
    if (modal) modal.style.display = 'none';
};

// Baker Admin Portal Controller & Sidebar Switcher
function initAdminPortal() {
    const mobileBtn = document.getElementById('mobile-hamburger-trigger');
    if (mobileBtn) {
        mobileBtn.onclick = function(e) {
            e.preventDefault();
            window.toggleAdminMobileSidebar();
        };
    }
    // Sidebar & Tab Buttons Switcher
    const adminNavBtns = document.querySelectorAll('.admin-sidebar-nav .admin-nav-item, .admin-tabs .tab-btn');
    adminNavBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.admin-nav-item, .tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));

            btn.classList.add('active');
            const targetTab = document.getElementById(btn.dataset.tab);
            if (targetTab) targetTab.classList.add('active');

            if (btn.dataset.tab === 'tab-calendar' && window.initAdminCalendarUI) {
                window.initAdminCalendarUI();
            }

            // The preview iframe's scale-to-fit math reads box.clientWidth,
            // which is 0 while this tab's ancestor is display:none -- has to
            // be re-applied once the tab is actually visible, not just on
            // page load (when Page Builder usually isn't the active tab yet).
            if (btn.dataset.tab === 'tab-page-builder' && window.applyPageBuilderPreviewDevice) {
                window.applyPageBuilderPreviewDevice();
            }

            // Auto-close mobile drawer when a tab is selected
            const sidebar = document.getElementById('admin-sidebar-drawer');
            const overlay = document.getElementById('admin-sidebar-overlay');
            if (sidebar && sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            }
            if (overlay && overlay.classList.contains('active')) {
                overlay.classList.remove('active');
            }
        });
    });

    // Device Gallery File Preview Handler
    // Device Gallery File Preview & Drag-and-Drop Handler
    const galFileInput = document.getElementById('gal-image-file');
    const galDropzone = document.getElementById('gal-device-dropzone');
    const galPreviewWrap = document.getElementById('gal-upload-preview');
    const galPreviewGrid = document.getElementById('gal-preview-grid');
    const galPreviewStatus = document.getElementById('gal-preview-status');
    const galDropText = document.getElementById('gal-dropzone-text');

    if (galFileInput && galPreviewGrid) {
        const updatePreview = (fileList) => {
            const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
            if (files.length === 0) return;

            galPreviewGrid.innerHTML = '';
            files.forEach(file => {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const img = document.createElement('img');
                    img.src = ev.target.result;
                    img.style.cssText = 'width:110px; height:90px; object-fit:cover; border-radius:12px; border:2px solid var(--primary); box-shadow:0 4px 15px rgba(0,0,0,0.1);';
                    galPreviewGrid.appendChild(img);
                };
                reader.readAsDataURL(file);
            });

            if (galPreviewWrap) galPreviewWrap.style.display = 'block';
            if (galPreviewStatus) galPreviewStatus.textContent = files.length > 1 ? `${files.length} photos ready for publish` : 'Photo ready for publish';
            if (galDropText) galDropText.innerHTML = files.length > 1 ? `Selected <strong>${files.length}</strong> photos` : `Selected: <strong>${files[0].name}</strong>`;
        };

        galFileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length) {
                updatePreview(e.target.files);
            }
        });

        if (galDropzone) {
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                galDropzone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }, false);
            });

            galDropzone.addEventListener('dragover', () => {
                galDropzone.style.borderColor = '#5c1d37';
                galDropzone.style.background = '#fcebf1';
            });

            ['dragleave', 'drop'].forEach(eventName => {
                galDropzone.addEventListener(eventName, () => {
                    galDropzone.style.borderColor = '#e67399';
                    galDropzone.style.background = '#fff7fa';
                });
            });

            galDropzone.addEventListener('drop', (e) => {
                const dt = e.dataTransfer;
                if (dt.files && dt.files.length) {
                    galFileInput.files = dt.files;
                    updatePreview(dt.files);
                }
            });
        }
    }

    // Accepted Payment Methods: checkbox toggles a handle input, one save button
    // persists all of them at once via /dashboard/settings/payment-methods.
    window.togglePaymentMethodInput = function(key) {
        const checkbox = document.getElementById('pm-toggle-' + key);
        const wrap = document.getElementById('pm-handle-wrap-' + key);
        const row = document.getElementById('pm-row-' + key);
        if (!checkbox || !wrap) return;
        wrap.style.display = checkbox.checked ? '' : 'none';
        if (row) row.classList.toggle('pm-checked', checkbox.checked);
        if (checkbox.checked) {
            const input = document.getElementById('pm-handle-' + key);
            if (input) input.focus();
        }
    };

    const paymentMethodsForm = document.getElementById('payment-methods-form');
    if (paymentMethodsForm) {
        paymentMethodsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
            const methods = {};
            let hasError = false;

            paymentMethodsForm.querySelectorAll('.pm-toggle').forEach(checkbox => {
                const key = checkbox.dataset.key;
                const input = document.getElementById('pm-handle-' + key);
                const value = checkbox.checked ? (input ? input.value.trim() : '') : '';
                if (checkbox.checked && value === '') {
                    hasError = true;
                    if (input) input.style.borderColor = '#d9534f';
                }
                methods[key] = value;
            });

            if (hasError) {
                alert('Please enter a handle/username/email for each checked payment method (or uncheck it).');
                return;
            }

            fetch('/dashboard/settings/payment-methods', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ methods })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    window.tenantHasPaymentMethods = (data.methods || []).length > 0;
                    if (window.showToast) {
                        window.showToast('Payment methods saved!', 'success');
                    } else {
                        alert('Payment methods saved!');
                    }
                } else {
                    alert('Error saving payment methods: ' + (data.message || 'Unknown error'));
                }
            })
            .catch(err => {
                console.error('Save Payment Methods Error:', err);
                alert('Failed to save payment methods.');
            });
        });
    }

    // Email Routing Form Handler
    const emailForm = document.getElementById('email-routing-form');
    if (emailForm) {
        emailForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('admin-routing-email');
            const statusEl = document.getElementById('email-save-status');
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

            if (emailInput && emailInput.value.trim()) {
                const routingEmail = emailInput.value.trim();

                fetch('/dashboard/settings/email', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({ email: routingEmail })
                })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        if (statusEl) {
                            statusEl.style.display = 'block';
                            statusEl.innerText = `Order notification email saved: ${routingEmail}. Future form entries route here.`;
                        }
                        alert(`Success: Order notification routing email updated to ${routingEmail}!`);
                    } else {
                        alert('Error saving routing email: ' + (data.message || 'Validation failed.'));
                    }
                })
                .catch(err => {
                    console.error('Save Email Error:', err);
                    alert('An error occurred while saving order routing email.');
                });
            }
        });
    }

    // Dynamic Admin Option Builder Functions
    // Shared by two callers: the "Add Step or Field" panel's option list
    // (container 'option-rows-container', stepIndex null — nothing to save
    // to yet, just fills the form's hidden #field-options input) and each
    // already-added flavors/frosting/fillings/etc. card's inline editor
    // (its own 'existing-option-rows-N' container, stepIndex N — commits
    // straight through updateField(), which auto-saves on blur same as
    // every other editable field on a step card). One parsing/serializing
    // implementation for both, so they can't drift out of sync.
    window.addAdminOptionRow = function(name = '', price = '', containerId = 'option-rows-container', stepIndex = null, showPrice = true, autoSave = true, namePlaceholder = 'e.g. Chocolate') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const row = document.createElement('div');
        row.className = 'admin-option-item-row';
        row.style.cssText = 'display:flex; gap:10px; align-items:center; background:#fff; padding:8px 12px; border-radius:12px; border:1px solid #f0e4ea; box-shadow:0 2px 6px rgba(0,0,0,0.03);';

        const formattedPrice = (price !== '' && !isNaN(price)) ? parseFloat(price).toFixed(2) : '';

        // Fulfillment's Pickup/Delivery time lists and social-discount
        // options aren't priced add-ons — a per-option "Extra Charge" field
        // there was either meaningless or actively confusing, so those
        // render name-only rows.
        const priceFieldHtml = showPrice ? `
            <div style="flex:1; min-width:96px; display:flex; flex-direction:column;">
                <span style="font-size:0.75rem; font-weight:700; color:#e67399; margin-bottom:2px;">Extra Charge ($)</span>
                <div class="admin-opt-price-wrap" style="display:flex; align-items:center; background:#fff7fa; border:1.5px solid #f0a8c2; border-radius:10px; padding:0 10px; height:42px;">
                    <span style="color:#c23764; font-weight:800; margin-right:4px; flex-shrink:0;">+$</span>
                    <input type="number" step="0.50" min="0" class="admin-opt-price" value="${formattedPrice}" placeholder="0.00" style="border:none; background:transparent; width:100%; min-width:0; outline:none; font-weight:800; color:#2b0f1c; font-size:1rem; -moz-appearance:textfield;">
                </div>
            </div>
        ` : '';

        row.innerHTML = `
            <div style="flex:${showPrice ? '1.6' : '1'}; min-width:0; display:flex; flex-direction:column;">
                <span style="font-size:0.75rem; font-weight:700; color:#5c1d37; margin-bottom:2px;">Option Name</span>
                <input type="text" class="admin-opt-name" value="${(name || '').replace(/"/g, '&quot;')}" placeholder="${namePlaceholder}" style="padding:10px 12px; border-radius:10px; border:1px solid #ddd; font-size:0.92rem;">
            </div>
            ${priceFieldHtml}
            <button type="button" class="btn btn-outline btn-sm admin-opt-remove" style="color:#dc3545; border-color:#f8c6d7; padding:8px 12px; border-radius:10px; align-self:flex-end; height:42px; flex-shrink:0;" title="Remove Option">✕</button>
        `;
        container.appendChild(row);

        // autoSave=false is for rows that live inside a form with its own
        // dedicated Save button (fulfillment's pickup/delivery time lists —
        // see saveShippingOptions, which reads the rows straight off the DOM
        // at save time) rather than committing on every blur.
        const commit = autoSave ? () => {
            const str = window.serializeOptionRowsFrom(containerId);
            if (stepIndex !== null) {
                window.updateField(stepIndex, 'options', str);
            } else {
                const hiddenOptionsInput = document.getElementById('field-options');
                if (hiddenOptionsInput) hiddenOptionsInput.value = str;
            }
        } : () => {};

        row.querySelector('.admin-opt-name').addEventListener('blur', commit);
        row.querySelector('.admin-opt-price')?.addEventListener('blur', commit);
        row.querySelector('.admin-opt-remove').addEventListener('click', () => {
            row.remove();
            commit();
        });
    };

    window.serializeOptionRowsFrom = function(containerId) {
        const rows = document.querySelectorAll('#' + containerId + ' .admin-option-item-row');
        const optionsArray = [];

        rows.forEach(row => {
            const nameInput = row.querySelector('.admin-opt-name');
            const priceInput = row.querySelector('.admin-opt-price');
            if (!nameInput) return;

            let name = nameInput.value.trim();
            if (!name) return;

            const price = parseFloat(priceInput?.value || 0);
            name = name.replace(/\(\+\$?([0-9]+(?:\.[0-9]{1,2})?)\)/gi, '').trim();

            if (!isNaN(price) && price > 0) {
                optionsArray.push(`${name} (+$${price.toFixed(2)})`);
            } else {
                optionsArray.push(name);
            }
        });

        return optionsArray.join(', ');
    };

    window.serializeAdminOptions = function() {
        const optionsStr = window.serializeOptionRowsFrom('option-rows-container');
        const hiddenOptionsInput = document.getElementById('field-options');
        if (hiddenOptionsInput) {
            hiddenOptionsInput.value = optionsStr;
        }
        return optionsStr;
    };

    window.populateAdminOptionRows = function(optionsStr = '', containerId = 'option-rows-container', stepIndex = null, showPrice = true, autoSave = true, namePlaceholder = 'e.g. Chocolate') {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';

        const items = (optionsStr || '').split(',').map(s => s.trim()).filter(Boolean);

        if (items.length === 0) {
            // The "add new step" panel starts with two blank rows to invite
            // typing; anything else pre-populates just one.
            const isNewStepPanel = stepIndex === null && autoSave;
            window.addAdminOptionRow('', '', containerId, stepIndex, showPrice, autoSave, namePlaceholder);
            if (isNewStepPanel) window.addAdminOptionRow('', '', containerId, stepIndex, showPrice, autoSave, namePlaceholder);
            return;
        }

        items.forEach(item => {
            let name = item;
            let price = '';

            if (showPrice) {
                const pregMatch = item.match(/\(\+\$?([0-9]+(?:\.[0-9]{1,2})?)\)/i);
                if (pregMatch) {
                    price = pregMatch[1];
                    name = item.replace(/\(\+\$?([0-9]+(?:\.[0-9]{1,2})?)\)/gi, '').trim();
                }
            }

            window.addAdminOptionRow(name, price, containerId, stepIndex, showPrice, autoSave, namePlaceholder);
        });
    };

    // Form Studio Schema & Field Builder Handler
    window.toggleOptionsRow = function(val) {
        const optRow = document.getElementById('field-options-row');
        if (optRow) {
            const needsOptions = ['select', 'flavors', 'frosting', 'fillings', 'social_discount'].includes(val);
            optRow.style.display = needsOptions ? 'block' : 'none';
            if (needsOptions) {
                const container = document.getElementById('option-rows-container');
                if (container && container.children.length === 0) {
                    window.populateAdminOptionRows('', 'option-rows-container', null, val !== 'social_discount');
                }
            }
        }

        // Adding a second flavors-type step is what unlocks the per-product
        // "Flavor List:" dropdown in Products & Menu — a baker has no way
        // to know that unless we tell them right when they're about to
        // create the step that triggers it.
        const flavorHint = document.getElementById('flavor-multi-list-hint');
        if (flavorHint) {
            const existingFlavorSteps = (window._customFields || []).filter(f => f.type === 'flavors').length;
            flavorHint.style.display = (val === 'flavors' && existingFlavorSteps >= 1) ? 'block' : 'none';
        }
    };
    setTimeout(() => toggleOptionsRow(document.getElementById('field-type')?.value || 'products'), 100);

    // Initialize Schema from Server Data (Blank by default for new tenants)
    if (window._serverFormSchema && Array.isArray(window._serverFormSchema)) {
        window._customFields = window._serverFormSchema;
    } else {
        window._customFields = [];
    }

    let hasLoadedFirstTime = false;

    // Render Form Studio Fields Visual Cards (Baker UI Optimizations)
    // Ensure Products at Spot 1 (Index 0) and Contact Info at the End
    function ensureCoreStepsExist() {
        if (!window._customFields) window._customFields = [];

        // 1. Ensure 'products' step exists and is at index 0
        let prodIdx = window._customFields.findIndex(f => f.type === 'products');
        if (prodIdx !== 0) {
            if (prodIdx > 0) {
                const [prod] = window._customFields.splice(prodIdx, 1);
                window._customFields.unshift(prod);
            } else {
                window._customFields.unshift({
                    id: 'step_products_default',
                    title: 'Select Products',
                    subtext: 'Choose from our menu of fresh baked goods below.',
                    type: 'products',
                    options: '',
                    description: ''
                });
            }
        }

        // 2. Ensure 'contact_info' step exists and is at the very end
        let contactIdx = window._customFields.findIndex(f => f.type === 'contact_info');
        if (contactIdx !== window._customFields.length - 1) {
            if (contactIdx >= 0) {
                const [contact] = window._customFields.splice(contactIdx, 1);
                window._customFields.push(contact);
            } else {
                window._customFields.push({
                    id: 'step_contact_default',
                    title: 'Contact Details',
                    subtext: 'Provide your name, email, and phone number to submit order request.',
                    type: 'contact_info',
                    options: '',
                    description: ''
                });
            }
        }
    }

    // Inline "Allow Shipping" toggle + states/rate config, shown inside the
    // fulfillment step's own card so shipping setup lives right where the
    // baker is already editing that step — see AdminController::
    // saveFulfillmentSettings() for why this posts a partial payload safely.
    function renderFulfillmentShippingBlock(i) {
        const fs = window._fulfillmentSettings || {};
        const states = window._usStateAbbrs || [];
        const shippingChecked = !!fs.shipping_enabled;
        const rateMode = fs.shipping_rate_mode || 'flat';
        const flatRate = fs.shipping_flat_rate || 0;
        const selectedStates = fs.shipping_states || [];

        const pickupChecked = fs.pickup_enabled !== false;
        const deliveryChecked = fs.delivery_enabled !== false;
        const deliveryFee = fs.delivery_fee || 0;
        const pickupTimes = (fs.pickup_times || []).join(', ');
        const deliveryTimes = (fs.delivery_times || []).join(', ');

        // Reuses the same add/remove option-row editor as flavors/fillings
        // (showPrice=false — these rows are just times, not priced add-ons)
        // rather than inventing a second list-editing pattern for what's
        // conceptually the same interaction: a baker building a short list
        // of named items.
        const methodBlock = (key, label, checked, times, extra = '') => `
            <div style="margin-top:14px; padding-top:12px; border-top:1px dashed #f0d8e2;">
                <label style="display:flex; align-items:center; gap:10px; cursor:pointer; font-size:0.85rem; font-weight:700; color:#5c1d37;">
                    <input type="checkbox" id="fb-${key}-enabled-${i}" ${checked ? 'checked' : ''} onchange="document.getElementById('fb-${key}-config-${i}').style.display = this.checked ? 'block' : 'none';">
                    Offer ${label}
                </label>
                <div id="fb-${key}-config-${i}" style="display:${checked ? 'block' : 'none'}; margin-top:10px;">
                    ${extra}
                    <span style="font-size:0.72rem; color:#888; font-weight:700; display:block; margin-bottom:6px;">Available Time Slots</span>
                    <div id="fb-${key}-times-${i}" style="display:flex; flex-direction:column; gap:8px;"></div>
                    <button type="button" class="btn btn-outline btn-sm" onclick="addAdminOptionRow('', '', 'fb-${key}-times-${i}', null, false, false, 'e.g. 9:00 AM')" style="margin-top:8px; margin-bottom:10px; border-radius:10px; font-weight:700; color:var(--primary); border-color:var(--border-pink-subtle); font-size:0.78rem; padding:6px 12px;">+ Add Time Slot</button>
                    <div>
                        <button type="button" class="btn btn-sm btn-primary" style="font-size:0.75rem;" onclick="window.saveShippingOptions(${i})">Save Fulfillment Options</button>
                        <span id="fb-${key}-save-msg-${i}" style="display:none; color:#16a34a; font-weight:700; margin-left:8px; font-size:0.78rem;">✓ Saved</span>
                    </div>
                </div>
            </div>
        `;

        const deliveryFeeHtml = `
            <div style="max-width:160px; margin-bottom:10px;">
                <span style="font-size:0.72rem; color:#e67399; font-weight:700; display:block; margin-bottom:4px;">Delivery Fee ($)</span>
                <div style="display:flex; align-items:center; background:#fff7fa; border:1.5px solid #f0a8c2; border-radius:10px; padding:0 10px; height:38px;">
                    <span style="color:#c23764; font-weight:800; margin-right:4px;">+$</span>
                    <input type="number" id="fb-delivery-fee-${i}" min="0" step="0.50" value="${deliveryFee}" placeholder="0.00" style="border:none; background:transparent; width:100%; outline:none; font-weight:800; color:#2b0f1c; font-size:0.92rem; -moz-appearance:textfield;">
                </div>
            </div>
        `;

        const pickupBlock = methodBlock('pickup', 'Pickup', pickupChecked, pickupTimes);
        const deliveryBlock = methodBlock('delivery', 'Delivery', deliveryChecked, deliveryTimes, deliveryFeeHtml);

        return pickupBlock + deliveryBlock + `
            <div style="margin-top:14px; padding-top:12px; border-top:1px dashed #f0d8e2;">
                <label style="display:flex; align-items:center; gap:10px; cursor:pointer; font-size:0.85rem; font-weight:700; color:#5c1d37;">
                    <input type="checkbox" id="fb-ship-enabled-${i}" ${shippingChecked ? 'checked' : ''} onchange="document.getElementById('fb-ship-config-${i}').style.display = this.checked ? 'block' : 'none';">
                    Allow Shipping
                </label>
                <div id="fb-ship-config-${i}" style="display:${shippingChecked ? 'block' : 'none'}; margin-top:10px;">
                    <span style="font-size:0.72rem; color:#888; font-weight:700; display:block; margin-bottom:6px;">States You Ship To</span>
                    <div style="display:flex; gap:8px; margin-bottom:8px;">
                        <button type="button" class="btn btn-sm btn-secondary" style="font-size:0.7rem; padding:3px 8px;" onclick="window.toggleAllFbShippingStates(${i}, true)">Select All</button>
                        <button type="button" class="btn btn-sm btn-outline" style="font-size:0.7rem; padding:3px 8px;" onclick="window.toggleAllFbShippingStates(${i}, false)">Clear All</button>
                    </div>
                    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(56px, 1fr)); gap:6px; max-height:140px; overflow-y:auto; padding:8px; border:1px solid #f0e4ea; border-radius:8px; background:#fff; margin-bottom:10px;">
                        ${states.map(abbr => `
                            <label style="display:flex; align-items:center; gap:4px; font-size:0.75rem; cursor:pointer;">
                                <input type="checkbox" class="fb-ship-state-cb-${i}" value="${abbr}" ${selectedStates.includes(abbr) ? 'checked' : ''}>
                                ${abbr}
                            </label>
                        `).join('')}
                    </div>
                    <span style="font-size:0.72rem; color:#888; font-weight:700; display:block; margin-bottom:6px;">Shipping Rate</span>
                    <div style="display:flex; gap:14px; margin-bottom:8px;">
                        <label style="display:flex; align-items:center; gap:5px; font-size:0.78rem; font-weight:600; cursor:pointer;">
                            <input type="radio" name="fb-ship-rate-mode-${i}" value="flat" ${rateMode === 'flat' ? 'checked' : ''} onchange="document.getElementById('fb-ship-flat-wrap-${i}').style.display='block';">
                            Flat Rate
                        </label>
                        <label style="display:flex; align-items:center; gap:5px; font-size:0.78rem; font-weight:600; cursor:pointer;">
                            <input type="radio" name="fb-ship-rate-mode-${i}" value="tbd" ${rateMode === 'tbd' ? 'checked' : ''} onchange="document.getElementById('fb-ship-flat-wrap-${i}').style.display='none';">
                            TBD — I'll follow up with a quote
                        </label>
                    </div>
                    <div id="fb-ship-flat-wrap-${i}" style="display:${rateMode === 'flat' ? 'block' : 'none'}; max-width:140px; margin-bottom:10px;">
                        <input type="number" id="fb-ship-flat-rate-${i}" min="0" step="0.01" value="${flatRate}" placeholder="$ rate" style="width:100%; padding:6px 8px; border-radius:6px; border:1px solid #e2c7d4; font-size:0.8rem;">
                    </div>
                    <button type="button" class="btn btn-sm btn-primary" style="font-size:0.75rem;" onclick="window.saveShippingOptions(${i})">Save Shipping Options</button>
                    <span id="fb-ship-save-msg-${i}" style="display:none; color:#16a34a; font-weight:700; margin-left:8px; font-size:0.78rem;">✓ Saved</span>
                </div>
            </div>
        `;
    }

    // Render Form Studio Fields Visual Cards (Baker UI Optimizations)
    function renderFieldsTable() {
        const container = document.getElementById('custom-fields-cards-container');
        if (!container) return;

        // Auto-enforce core steps existence and locked layout positions
        ensureCoreStepsExist();

        const typeLabels = {
            'products': 'Product Catalog',
            'calendar': 'Booking Calendar',
            'flavors': 'Flavors Grid',
            'frosting': 'Frosting Grid',
            'fillings': 'Fillings Grid',
            'fulfillment': 'Fulfillment & Time Slots',
            'allergies': 'Allergy Notice',
            'social_discount': 'Social Discounts',
            'file_upload': 'Inspiration File Upload',
            'terms': 'Terms Agreement',
            'contact_info': 'Contact Info & Submit',
            'text': 'Single-Line Text',
            'textarea': 'Multi-line Textarea',
            'select': 'Select Dropdown',
            'chips': 'Select Chips',
            'datepicker': 'Standard Date Picker',
            'toggle': 'Yes/No Toggle'
        };

        const typeIcons = {
            'products': '🧁',
            'calendar': '📅',
            'flavors': '🍓',
            'frosting': '🍦',
            'fillings': '🍫',
            'fulfillment': '🚚',
            'allergies': '⚠️',
            'social_discount': '📢',
            'file_upload': '📸',
            'terms': '📝',
            'contact_info': '👤',
            'text': '✏️',
            'textarea': '📝',
            'select': '👇',
            'chips': '🏷️',
            'datepicker': '📅',
            'toggle': '🔄'
        };

        container.innerHTML = window._customFields.map((f, i) => {
            const icon = typeIcons[f.type] || '⚙️';
            const labelText = typeLabels[f.type] || f.type;
            const isLocked = (f.type === 'products' || f.type === 'contact_info');
            
            let previewDetails = '';
            if (f.type === 'fulfillment') {
                // Pickup/Delivery each get their own enable toggle + time
                // slot list, Delivery also gets its own fee, and Shipping
                // keeps its existing states/rate config — no generic
                // "Options" editor here at all, since this step's old
                // shared options field was really just an unlabeled pickup
                // time list with no way to offer delivery its own times or
                // charge for it.
                previewDetails = renderFulfillmentShippingBlock(i);
            } else if (['flavors', 'frosting', 'fillings', 'social_discount', 'select', 'chips'].includes(f.type)) {
                // Social discounts aren't priced add-ons — no Extra Charge
                // field for that one type.
                const showPrice = f.type !== 'social_discount';
                const optionsLabel = showPrice ? 'Options &amp; Extra Charges:' : 'Options:';
                previewDetails = `
                    <div style="margin-top: 8px; text-align:left;">
                        <span style="font-size:0.75rem; color:#888; font-weight:700; display:block; margin-bottom:6px;">${optionsLabel}</span>
                        <div id="existing-option-rows-${i}" class="admin-option-rows-inline" style="display:flex; flex-direction:column; gap:8px;"></div>
                        <button type="button" class="btn btn-outline btn-sm" onclick="addAdminOptionRow('', '', 'existing-option-rows-${i}', ${i}, ${showPrice})" style="margin-top:8px; border-radius:10px; font-weight:700; color:var(--primary); border-color:var(--border-pink-subtle); font-size:0.78rem; padding:6px 12px;">+ Add Option</button>
                    </div>
                `;
            } else if (f.type === 'terms') {
                previewDetails = `
                    <div style="margin-top: 8px; display:flex; align-items:center; gap:10px; text-align:left;">
                        <button type="button" class="btn btn-sm btn-outline" onclick="openTermsEditModal(${i})" style="border-color:#f8c6d7; color:#e67399; font-size:0.72rem; font-weight:700; padding:4px 10px; border-radius:8px; line-height:1.2;">Edit Policy Text</button>
                        <span style="font-size:0.72rem; color:${f.description ? '#15803d' : '#999'}; font-weight:600;">${f.description ? '✓ Custom policies configured' : 'Using default policies'}</span>
                    </div>
                `;
            } else if (['textarea', 'allergies', 'file_upload', 'text', 'toggle'].includes(f.type)) {
                previewDetails = `
                    <div style="margin-top: 8px;">
                        <span style="font-size:0.75rem; color:#888; font-weight:700; display:block; margin-bottom:4px; text-align:left;">Placeholder/Description (click to edit):</span>
                        <span style="font-size:0.8rem; color:#5c1d37; background:#fff; border:1px solid #f8c6d7; border-radius:8px; padding:4px 8px; cursor:text; display:inline-block; text-align:left;" contenteditable="true" onblur="updateField(${i}, 'description', this.innerText)" title="Edit Placeholder/Description">${f.description || '—'}</span>
                    </div>
                `;
            }

            const dragHandleHTML = isLocked
                ? `<div class="lock-handle" style="font-size:1.15rem; color:#a28290; align-self:center; user-select:none;" title="Required step (locked in position)">🔒</div>`
                : `<div class="drag-handle" style="font-size:1.3rem; color:#ccc; cursor:grab; align-self:center; user-select:none;">⠿</div>`;

            const actionButtonsHTML = isLocked
                ? `<span style="font-size:0.65rem; color:#e67399; font-weight:800; text-align:center; padding:5px 8px; background:#fff0f5; border:1px dashed #f8c6d7; border-radius:8px; letter-spacing:0.02em;">REQUIRED STEP</span>`
                : `
                    <div style="display:flex; flex-direction:column; gap:6px; align-self:center; flex-shrink:0;">
                        <div style="display:flex; gap:4px;">
                            <button class="reorder-btn" onclick="moveField(${i}, -1)" title="Move Up" ${i <= 1 ? 'disabled' : ''} style="width:28px; height:28px; border-radius:8px; border:1px solid #eee; background:#fff; cursor:pointer; font-weight:700; font-size:0.85rem;">↑</button>
                            <button class="reorder-btn" onclick="moveField(${i}, 1)" title="Move Down" ${i >= window._customFields.length - 2 ? 'disabled' : ''} style="width:28px; height:28px; border-radius:8px; border:1px solid #eee; background:#fff; cursor:pointer; font-weight:700; font-size:0.85rem;">↓</button>
                        </div>
                        <button class="delete-field-btn" onclick="deleteField(${i})" title="Remove Step" style="width:100%; height:28px; border-radius:8px; border:1px solid #fee2e2; background:#fef2f2; color:#ef4444; cursor:pointer; font-weight:700; display:flex; align-items:center; justify-content:center; font-size:0.75rem; border:none;">✕ Remove</button>
                    </div>
                `;

            return `
                <div class="field-row" draggable="${!isLocked}" data-idx="${i}" style="background:#ffffff; border-radius:14px; padding:16px 10px; border:1px solid #f0e4ea; box-shadow:0 4px 12px rgba(0,0,0,0.02); display:flex; align-items:flex-start; gap:12px; transition: all 0.2s ease;">
                    <!-- Drag handle / lock -->
                    ${dragHandleHTML}
                    
                    <!-- Visual Icon badge -->
                    <div style="width:40px; height:40px; border-radius:10px; background:#fff0f5; border:1px solid #f8c6d7; display:flex; align-items:center; justify-content:center; font-size:1.4rem; flex-shrink:0;">
                        ${icon}
                    </div>

                    <!-- Step details -->
                    <div style="flex:1; min-width:0; text-align:left;">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                            <span style="background:#e67399; color:white; font-size:0.68rem; font-weight:800; padding:2px 8px; border-radius:20px;">STEP ${i + 1}</span>
                            <span style="font-size:0.75rem; color:#7a2b4a; font-weight:700; background:#fff0f5; padding:2px 10px; border-radius:20px; border:1px solid #f8c6d7;">${labelText}</span>
                        </div>
                        
                        <div style="margin-top:8px;">
                            <strong style="color:#5c1d37; font-size:0.95rem; border-bottom:1px dashed #ccc; cursor:text; display:inline-block; margin-bottom:4px;" contenteditable="true" onblur="updateField(${i}, 'title', this.innerText)" title="Click to edit title">${f.title || f.label || 'Step ' + (i+1)}</strong>
                            <br>
                            <span style="font-size:0.8rem; color:#888; border-bottom:1px dashed #ccc; cursor:text; display:inline-block;" contenteditable="true" onblur="updateField(${i}, 'subtext', this.innerText)" title="Click to edit subtext">${f.subtext || 'Add subtext...'}</span>
                        </div>

                        ${previewDetails}
                    </div>

                    <!-- Action items -->
                    ${actionButtonsHTML}
                </div>
            `;
        }).join('');

        // Populate each option-bearing step's row editor now that its
        // container exists in the DOM — can't run this inside the template
        // string above, since that's still being assembled into innerHTML.
        window._customFields.forEach((f, i) => {
            if (['flavors', 'frosting', 'fillings', 'social_discount', 'select', 'chips'].includes(f.type)) {
                const showPrice = f.type !== 'social_discount';
                window.populateAdminOptionRows(f.options || '', 'existing-option-rows-' + i, i, showPrice);
            } else if (f.type === 'fulfillment') {
                const fs = window._fulfillmentSettings || {};
                // stepIndex is null for both — these save through
                // saveShippingOptions() below (reads the rows straight off
                // the DOM), not through updateField()'s per-step autosave.
                window.populateAdminOptionRows((fs.pickup_times || []).join(', '), 'fb-pickup-times-' + i, null, false, false, 'e.g. 9:00 AM');
                window.populateAdminOptionRows((fs.delivery_times || []).join(', '), 'fb-delivery-times-' + i, null, false, false, 'e.g. 9:00 AM');
            }
        });

        // Drag-and-drop reorder handlers on visual card rows
        const rows = container.querySelectorAll('.field-row');
        let dragSrc = null;
        rows.forEach(row => {
            row.addEventListener('dragstart', e => {
                const idx = parseInt(row.dataset.idx);
                if (window._customFields[idx].type === 'products' || window._customFields[idx].type === 'contact_info') {
                    e.preventDefault();
                    return;
                }
                dragSrc = row;
                row.style.opacity = '0.5';
            });
            row.addEventListener('dragend', () => { row.style.opacity = '1'; });
            row.addEventListener('dragover', e => { e.preventDefault(); });
            row.addEventListener('drop', e => {
                e.preventDefault();
                if (!dragSrc || dragSrc === row) return;
                const from = parseInt(dragSrc.dataset.idx);
                const to = parseInt(row.dataset.idx);
                
                // Block dropping onto index 0 (products) or final index (contact_info)
                if (to <= 0 || to >= window._customFields.length - 1) return;
                
                const moved = window._customFields.splice(from, 1)[0];
                window._customFields.splice(to, 0, moved);
                renderFieldsTable();
            });
        });

        // Trigger Live Preview Update
        if (window.updateLivePreview) window.updateLivePreview();

        // Auto-save changes silently to backend after first load
        if (hasLoadedFirstTime) {
            window.saveFormSchemaToServer();
        } else {
            hasLoadedFirstTime = true;
        }
    }

    window.moveField = function(idx, dir) {
        const arr = window._customFields;
        const newIdx = idx + dir;
        
        // Don't reorder locked steps (products / contact_info)
        if (arr[idx].type === 'products' || arr[idx].type === 'contact_info') return;
        if (newIdx <= 0 || newIdx >= arr.length - 1) return;
        
        [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
        renderFieldsTable();
    };

    window.deleteField = function(idx) {
        const type = window._customFields[idx]?.type;
        if (type === 'products' || type === 'contact_info') {
            alert('This step is required for customer ordering and cannot be removed.');
            return;
        }
        if (window._customFields.length <= 2) {
            alert('Your order form must have at least the Product Catalog and Contact Info steps!');
            return;
        }
        window._customFields.splice(idx, 1);
        renderFieldsTable();
    };

    window.updateField = function(idx, key, value) {
        if (value === '—' || value === 'Add subtext...') value = '';
        window._customFields[idx][key] = value.trim();
        if (window.updateLivePreview) window.updateLivePreview();
        // Fires on blur (title/subtext/options/description contenteditable
        // fields, see renderFieldsTable()) — structural edits (reorder, add,
        // delete a step) already save via renderFieldsTable()'s own
        // auto-save call, but editing a step's existing text never routed
        // through that, so it only ever updated the in-memory copy and the
        // live preview, never the server.
        window.saveFormSchemaToServer();
    };

    // Live Storefront Form Builder Preview Render Engine
    window.updateLivePreview = function() {
        const previewContainer = document.getElementById('live-preview-viewport-content');
        if (!previewContainer) return;

        if (!window._customFields || window._customFields.length === 0) {
            previewContainer.innerHTML = `
                <div style="text-align:center; padding:40px 10px; color:#aaa;">
                    <span style="font-size:3rem; display:block; margin-bottom:12px;">🧁</span>
                    <strong style="color:#5c1d37; display:block; font-size:0.95rem;">No Steps Added Yet</strong>
                    <p style="font-size:0.8rem; margin-top:4px;">Use the form builder on the left to customize your customer order steps.</p>
                </div>`;
            return;
        }

        previewContainer.innerHTML = window._customFields.map((f, i) => {
            const labelText = f.title || f.label || 'Step ' + (i+1);
            const subtext = f.subtext || '';
            const type = f.type || 'text';
            const rawOptions = f.options || '';
            const opts = rawOptions.split(',').map(o => o.trim()).filter(Boolean);

            let mockupHTML = '';

            switch (type) {
                case 'products':
                    mockupHTML = `
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
                            <div style="border:1px solid #f8c6d7; background:#fff; border-radius:10px; padding:10px 8px; text-align:center; font-size:0.75rem; cursor:pointer;" class="preview-product-tile">
                                <strong style="display:block; color:#5c1d37;">6" Custom Cake</strong>
                                <span style="color:#e67399; font-weight:700;">$45</span>
                            </div>
                            <div style="border:1px solid #f8c6d7; background:#fff; border-radius:10px; padding:10px 8px; text-align:center; font-size:0.75rem; cursor:pointer;" class="preview-product-tile">
                                <strong style="display:block; color:#5c1d37;">Dozen Cupcakes</strong>
                                <span style="color:#e67399; font-weight:700;">$30</span>
                            </div>
                        </div>
                    `;
                    break;
                case 'calendar':
                    mockupHTML = `
                        <div style="border:1px solid #ebd4dd; background:#fff; border-radius:10px; padding:10px; margin-top:8px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.72rem; font-weight:700; color:#5c1d37; margin-bottom:8px;">
                                <span>← August 2026 →</span>
                            </div>
                            <div style="display:grid; grid-template-columns:repeat(7, 1fr); gap:4px; text-align:center; font-size:0.68rem;">
                                ${['S','M','T','W','T','F','S'].map(d => `<span style="font-weight:700; color:#aaa;">${d}</span>`).join('')}
                                ${Array.from({length: 28}, (_, idx) => {
                                    const day = idx + 1;
                                    const isClosed = [2, 3, 9, 10].includes(day);
                                    const style = isClosed 
                                        ? 'color:#ccc; text-decoration:line-through; cursor:not-allowed;' 
                                        : 'font-weight:600; color:#5c1d37; cursor:pointer; background:#fff5f8; border-radius:50%; width:18px; height:18px; line-height:18px; margin:0 auto;';
                                    return `<span style="${style}">${day}</span>`;
                                }).join('')}
                            </div>
                        </div>
                    `;
                    break;
                case 'flavors':
                case 'frosting':
                case 'fillings':
                case 'chips':
                    const items = opts.length > 0 ? opts : ['Vanilla Bean', 'Rich Chocolate', 'Red Velvet'];
                    mockupHTML = `
                        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                            ${items.map(o => {
                                let addonPrice = 0.00;
                                let cleanName = o;
                                const match = o.match(/\(\+\$?([0-9]+(?:\.[0-9]{1,2})?)\)/i);
                                if (match) {
                                    addonPrice = parseFloat(match[1]);
                                    cleanName = o.replace(/\(\+\$?([0-9]+(?:\.[0-9]{1,2})?)\)/i, '').trim();
                                }
                                return `
                                    <div style="border:1.5px solid #f8c6d7; border-radius:15px; padding:6px 12px; font-size:0.72rem; font-weight:600; color:#5c1d37; background:#fff; cursor:pointer; display:flex; align-items:center; gap:4px;">
                                        <span>${cleanName}</span>
                                        ${addonPrice > 0 ? `<span style="background:#f9e0eb; color:#7a2b4a; padding:1px 4px; border-radius:6px; font-size:0.6rem;">+$${addonPrice}</span>` : ''}
                                    </div>`;
                            }).join('')}
                        </div>
                    `;
                    break;
                case 'fulfillment':
                    mockupHTML = `
                        <div style="display:flex; gap:10px; margin-top:8px;">
                            <div style="flex:1; border:2px solid var(--primary, #e67399); background:#fff; border-radius:10px; padding:8px; text-align:center; font-size:0.75rem; font-weight:700; color:var(--primary);">Pickup</div>
                            <div style="flex:1; border:1px solid #ddd; background:#fff; border-radius:10px; padding:8px; text-align:center; font-size:0.75rem; font-weight:700; color:#666;">Delivery</div>
                        </div>
                    `;
                    break;
                case 'file_upload':
                    mockupHTML = `
                        <div style="border:1.5px dashed #e67399; background:#fff; border-radius:10px; padding:18px 10px; text-align:center; margin-top:8px; cursor:pointer;">
                            <span style="font-size:1.5rem; color:#e67399; display:block; margin-bottom:4px;">✦</span>
                            <span style="font-size:0.72rem; font-weight:600; color:#5c1d37; display:block;">Click to upload photos</span>
                            <span style="font-size:0.6rem; color:#999; display:block; margin-top:2px;">PNG, JPG, JPEG</span>
                        </div>
                    `;
                    break;
                case 'terms':
                    mockupHTML = `
                        <div style="border:1px solid #eee; background:#fafafa; border-radius:8px; padding:8px; height:60px; overflow-y:auto; font-size:0.62rem; line-height:1.4; color:#666; margin-top:8px;">
                            ${f.description || 'Please agree to our order policy deposit and timeline details...'}
                        </div>
                        <label style="display:flex; align-items:center; gap:6px; margin-top:8px; cursor:pointer; font-size:0.7rem; font-weight:700; color:#4a2133;">
                            <input type="checkbox" style="width:12px; height:12px;"> Agree to terms
                        </label>
                    `;
                    break;
                case 'contact_info':
                    mockupHTML = `
                        <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
                            <input type="text" placeholder="Full Name" disabled style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; font-size:0.72rem;">
                            <input type="email" placeholder="Email" disabled style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; font-size:0.72rem;">
                            <input type="tel" placeholder="Phone Number" disabled style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; font-size:0.72rem;">
                        </div>
                    `;
                    break;
                case 'allergies':
                    mockupHTML = `
                        <textarea placeholder="Please list any allergies here..." disabled style="width:100%; height:50px; padding:8px; border-radius:8px; border:1px solid #ef4444; font-size:0.72rem; margin-top:8px; resize:none; background:#fef2f2;"></textarea>
                    `;
                    break;
                case 'select':
                    const selectItems = opts.length > 0 ? opts : ['Option 1', 'Option 2'];
                    mockupHTML = `
                        <select disabled style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; font-size:0.72rem; margin-top:8px;">
                            <option>Select Option...</option>
                            ${selectItems.map(o => `<option>${o}</option>`).join('')}
                        </select>
                    `;
                    break;
                case 'datepicker':
                    mockupHTML = `
                        <input type="date" disabled style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; font-size:0.72rem; margin-top:8px;">
                    `;
                    break;
                case 'toggle':
                    mockupHTML = `
                        <div style="display:flex; gap:8px; margin-top:8px; justify-content:center;">
                            <span style="border:1.5px solid #f8c6d7; border-radius:15px; padding:4px 14px; font-size:0.72rem; font-weight:700; color:#5c1d37; background:#fff;">Yes</span>
                            <span style="border:1.5px solid #f8c6d7; border-radius:15px; padding:4px 14px; font-size:0.72rem; font-weight:700; color:#5c1d37; background:#fff;">No</span>
                        </div>
                    `;
                    break;
                default: // text / textarea
                    mockupHTML = `
                        <input type="text" placeholder="${f.description || 'Type your answer here...'}" disabled style="width:100%; padding:8px; border-radius:8px; border:1px solid #ddd; font-size:0.72rem; margin-top:8px;">
                    `;
                    break;
            }

            return `
                <div style="background:#fff; border-radius:12px; padding:12px 14px; border:1px solid rgba(230,115,153,0.12); box-shadow:0 3px 8px rgba(230,115,153,0.04);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:700; font-size:0.78rem; color:#5c1d37; text-align:left;">${labelText}</span>
                        <span style="font-size:0.62rem; color:#999; font-weight:700; background:#fafafa; border:1px solid #eee; padding:1px 6px; border-radius:6px; text-transform:uppercase;">Step ${i+1}</span>
                    </div>
                    ${subtext ? `<p style="font-size:0.65rem; color:#888; margin:2px 0 0 0; text-align:left;">${subtext}</p>` : ''}
                    ${mockupHTML}
                </div>
            `;
        }).join('');

        // Apply custom live preview design overrides
        if (window.updateLivePreviewColors) window.updateLivePreviewColors();
        const fontSelect = document.getElementById('form_font_family');
        if (fontSelect && window.updateLivePreviewFont) window.updateLivePreviewFont(fontSelect.value);
    };

    // Save Form Schema to Server Endpoint (Silent Auto-Save background worker)
    window.saveFormSchemaToServer = function() {
        const indicator = document.getElementById('autosave-indicator');
        const dot = document.getElementById('autosave-dot');
        const text = document.getElementById('autosave-text');
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

        if (indicator && dot && text) {
            indicator.style.background = '#fffbeb';
            indicator.style.borderColor = '#fef3c7';
            dot.style.background = '#f59e0b';
            dot.style.boxShadow = '0 0 8px #f59e0b';
            text.innerText = 'Saving changes...';
            text.style.color = '#b45309';
        }

        fetch('/dashboard/form-builder', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
                'Accept': 'application/json'
            },
            body: JSON.stringify({ schema: window._customFields })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                if (indicator && dot && text) {
                    setTimeout(() => {
                        indicator.style.background = '#f0fdf4';
                        indicator.style.borderColor = '#bbf7d0';
                        dot.style.background = '#22c55e';
                        dot.style.boxShadow = 'none';
                        text.innerText = 'Changes Auto-Saved';
                        text.style.color = '#15803d';
                    }, 500);
                }
                if (window.markOnboardingStepDone) window.markOnboardingStepDone('order_form');
            } else {
                if (indicator && dot && text) {
                    indicator.style.background = '#fef2f2';
                    indicator.style.borderColor = '#fee2e2';
                    dot.style.background = '#ef4444';
                    dot.style.boxShadow = 'none';
                    text.innerText = 'Save error - Retry in progress';
                    text.style.color = '#b91c1c';
                }
            }
        })
        .catch(err => {
            console.error('Save Schema Error:', err);
            if (indicator && dot && text) {
                indicator.style.background = '#fef2f2';
                indicator.style.borderColor = '#fee2e2';
                dot.style.background = '#ef4444';
                dot.style.boxShadow = 'none';
                text.innerText = 'Network error - Retrying...';
                text.style.color = '#b91c1c';
            }
        });
    };

    // Add Step Form Handler
    const fieldForm = document.getElementById('add-field-form');
    if (fieldForm) {
        fieldForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const labelText = document.getElementById('field-label').value.trim();
            const fieldType = document.getElementById('field-type').value;
            
            // Block duplicate required steps
            if (fieldType === 'products' || fieldType === 'contact_info') {
                alert('Only one Product Catalog and one Contact Info step can exist on the form, and they are already locked in place.');
                return;
            }

            // Serialize dynamic option rows with extra charges
            const optionsText = window.serializeAdminOptions();
            const descriptionText = (document.getElementById('field-description')?.value || '').trim();

            if (!labelText) return;

            const fieldEntry = {
                id: 'step_' + Date.now(),
                title: labelText,
                subtext: descriptionText,
                type: fieldType,
                options: optionsText,
                description: ''
            };

            // Always insert before the last element (which is locked contact_info)
            const insertIdx = Math.max(1, window._customFields.length - 1);
            window._customFields.splice(insertIdx, 0, fieldEntry);
            renderFieldsTable();

            fieldForm.reset();
            window.populateAdminOptionRows('');
            
            // Reset active visual template tile to products (default)
            if (window.selectTemplateTile) window.selectTemplateTile('products');
            
            alert(`Step "${labelText}" added! Click "Save Order Form Layout" to update your storefront.`);
        });
    }

    // Init table on load
    renderFieldsTable();

    // Build a field's HTML based on type template
    function buildFieldHTML(f) {
        const opts = (f.options || '').split(',').map(o => o.trim()).filter(Boolean);

        // Helper: description paragraph shown under label
        const descHtml = f.description ? `<p style="font-size:0.88rem; color:#888; margin:-4px 0 12px 0;">${f.description}</p>` : '';

        switch (f.type) {
            case 'products': {
                // Grab products from DOM or registry
                const domProducts = Array.from(document.querySelectorAll('#product-grid .product'))
                    .map(el => ({
                        name: el.querySelector('strong')?.textContent || el.textContent.trim().split('\n')[0].trim(),
                        price: el.dataset.price || ''
                    }));
                const catalog = (window._adminProductCatalog && window._adminProductCatalog.length)
                    ? window._adminProductCatalog
                    : domProducts;

                const tileHtml = catalog.map(p => `
                    <div class="product" data-name="${p.name}" data-price="${p.price}"
                        style="cursor:pointer; padding:14px 10px; border-radius:14px; border:1.5px solid #f8c6d7; background:#fff; text-align:center; font-size:0.88rem; transition: all 0.18s;"
                        onclick="toggleProductTile(this)">
                        <strong style="display:block; margin-bottom:4px; font-size:0.92rem;">${p.name}</strong>
                        <span style="color:#e67399; font-weight:700;">$${p.price}</span>
                    </div>
                `).join('');

                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    <div id="custom-product-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap:12px; margin-top:10px;">
                        ${tileHtml}
                    </div>
                </div>`;
            }

            case 'textarea':
                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    ${descHtml}
                    <textarea placeholder="Type your answer here..." style="width:100%; height:110px; padding:12px; border-radius:10px; border:1px solid #ccc; font-family:inherit; resize:vertical;"></textarea>
                </div>`;

            case 'select':
                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    <select style="width:100%; padding:12px; border-radius:10px; border:1px solid #ccc; font-family:inherit;">
                        <option value="" disabled selected>Select an option…</option>
                        ${opts.map(o => `<option value="${o}">${o}</option>`).join('')}
                    </select>
                </div>`;

            case 'chips':
                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:8px;">
                        ${opts.map(o => `<div class="product" style="cursor:pointer; padding:10px 18px; border-radius:50px; border:2px solid #f8c6d7; font-size:0.9rem; font-weight:600; background:#fff;" onclick="this.classList.toggle('selected')">${o}</div>`).join('')}
                    </div>
                </div>`;

            case 'file':
                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    <div class="upload-dropzone" style="border:2px dashed #e67399; background:#fff7fa; padding:30px 20px; border-radius:16px; text-align:center; cursor:pointer;" onclick="this.querySelector('input[type=file]').click()">
                        <span style="font-size:2.5rem; color:#e67399; display:block; margin-bottom:8px;">✦</span>
                        <p style="font-size:1rem; font-weight:600; color:#5c1d37; margin-bottom:4px;">Drag &amp; drop files here or <strong>click to browse</strong></p>
                        <span style="font-size:12px; color:#888;">Supports PNG, JPG, JPEG, PDF</span>
                        <input type="file" multiple accept="image/*" style="display:none;">
                    </div>
                </div>`;

            case 'datepicker':
                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    <div style="background:#fff; border:1px solid #e0c5d1; border-radius:14px; padding:16px;">
                        <input type="date" style="width:100%; padding:12px; border-radius:10px; border:1px solid #ccc; font-family:inherit; font-size:0.95rem;">
                    </div>
                </div>`;

            case 'toggle':
                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    ${descHtml}
                    <div style="display:flex; gap:14px; margin-top:8px; justify-content:center;">
                        <div class="product" style="cursor:pointer; padding:12px 32px; border-radius:50px; font-weight:700;" onclick="this.classList.add('selected'); this.nextElementSibling.classList.remove('selected')">Yes</div>
                        <div class="product" style="cursor:pointer; padding:12px 32px; border-radius:50px; font-weight:700;" onclick="this.classList.add('selected'); this.previousElementSibling.classList.remove('selected')">No</div>
                    </div>
                </div>`;

            default: // text
                return `<div class="custom-baker-field">
                    <label>${f.label}</label>
                    ${descHtml}
                    <input type="text" placeholder="Type your answer here..." style="width:100%; padding:12px; border-radius:10px; border:1px solid #ccc; font-family:inherit;">
                </div>`;
        }
    }

    // Star rating hover helpers (exposed globally)
    window.hoverStars = function(el) {
        const val = parseInt(el.dataset.val);
        el.parentElement.querySelectorAll('.star').forEach((s, i) => {
            s.style.color = i < val ? '#e67399' : '#ddd';
        });
    };
    window.unhoverStars = function(el) {
        const selected = el.parentElement.querySelector('.star.active');
        const val = selected ? parseInt(selected.dataset.val) : 0;
        el.parentElement.querySelectorAll('.star').forEach((s, i) => {
            s.style.color = i < val ? '#e67399' : '#ddd';
        });
    };
    window.selectStars = function(el) {
        const val = parseInt(el.dataset.val);
        el.parentElement.querySelectorAll('.star').forEach((s, i) => {
            s.classList.toggle('active', i < val);
            s.style.color = i < val ? '#e67399' : '#ddd';
        });
    };

    // Product tile toggle helper (used by Product Selection field)
    window.toggleProductTile = function(el) {
        el.classList.toggle('selected');
    };

    // Rebuild all custom fields in the live form
    function rebuildLiveForm() {
        // Remove the custom step section entirely, then recreate it
        const existing = document.getElementById('step-custom-fields');
        if (existing) existing.remove();

        if (window._customFields.length === 0) return;

        // Create a dedicated custom step that sits before the contact step (step-12)
        const customStep = document.createElement('section');
        customStep.className = 'step';
        customStep.id = 'step-custom-fields';
        customStep.innerHTML = `
            <h2>A Few More Details</h2>
            <p style="text-align:center; margin-bottom:20px; font-size:0.9rem; color:#888;">Help us make your order perfect!</p>
            <div id="custom-fields-container"></div>
            <div class="nav-buttons cart-bar">
                <button class="back-btn" id="back-custom">Back</button>
                <button class="next-btn" id="next-custom">Continue</button>
            </div>
        `;

        // Inject each field into the container
        const container = customStep.querySelector('#custom-fields-container');
        window._customFields.forEach(f => {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = buildFieldHTML(f);
            container.appendChild(wrapper.firstElementChild);
        });

        // Insert before step-12 (Contact Info)
        const step12 = document.getElementById('step-12');
        const formContainer = document.getElementById('form-container-toggle');
        if (step12 && formContainer) {
            formContainer.insertBefore(customStep, step12);
        } else if (formContainer) {
            formContainer.appendChild(customStep);
        }

        // Wire up the back/next buttons for this step dynamically
        const backBtn = customStep.querySelector('#back-custom');
        const nextBtn = customStep.querySelector('#next-custom');
        const prevStep = document.getElementById('step-11');
        if (backBtn && prevStep) {
            backBtn.addEventListener('click', () => {
                customStep.classList.remove('active');
                prevStep.classList.add('active');
            });
        }
        if (nextBtn && step12) {
            nextBtn.addEventListener('click', () => {
                customStep.classList.remove('active');
                step12.classList.add('active');
            });
        }
        // Also patch step-11's continue button to go to custom step instead of step-12
        const step11Next = document.getElementById('to-step-12');
        if (step11Next) {
            step11Next.onclick = (e) => {
                e.preventDefault();
                const s11 = document.getElementById('step-11');
                if (s11) s11.classList.remove('active');
                customStep.classList.add('active');
            };
        }
    }


    // Add Product Form (DB AJAX Save with Fallback)
    const prodForm = document.getElementById('add-product-form');
    if (prodForm) {
        prodForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('new-prod-name');
            const priceInput = document.getElementById('new-prod-price');
            const categorySelect = document.getElementById('new-prod-category');
            const categoryCustomInput = document.getElementById('new-prod-category-custom');

            const name = nameInput ? nameInput.value.trim() : '';
            const price = priceInput ? parseFloat(priceInput.value) : 0;
            let category = categorySelect ? categorySelect.value : 'General';
            if (category === 'custom_new' && categoryCustomInput) {
                category = categoryCustomInput.value.trim();
                if (!category) {
                    alert('Please enter a custom category name.');
                    return;
                }
            }

            const targetUrl = prodForm.getAttribute('action') || (
                window.location.pathname.includes('/site/')
                    ? '/dashboard' + window.location.pathname.replace(/\/dashboard|\/admin/, '') + '/products'
                    : '/dashboard/products'
            );

            try {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
                const response = await fetch(targetUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': csrfToken
                    },
                    body: JSON.stringify({ name, price, category })
                });

                if (!response.ok) {
                    // Fallback to standard HTTP POST submission
                    prodForm.submit();
                    return;
                }

                const data = await response.json();
                if (data.success && data.product) {
                    if (window.markOnboardingStepDone) window.markOnboardingStepDone('product');
                    const prod = data.product;

                    // Dynamically add to product grid in Order Form Step 1 if on page
                    const step1Grid = document.getElementById('product-grid');
                    if (step1Grid) {
                        const prodCard = document.createElement('div');
                        prodCard.className = 'product';
                        prodCard.dataset.name = prod.name;
                        prodCard.dataset.price = prod.price;
                        prodCard.innerHTML = `<strong>${prod.name}</strong><br>$${parseFloat(prod.price).toFixed(0)}`;
                        step1Grid.prepend(prodCard);
                    }

                    // Prepend to Admin Grid
                    const adminGrid = document.getElementById('products-admin-grid');
                    if (adminGrid) {
                        const row = document.createElement('div');
                        row.className = 'product-item-row';
                        row.dataset.id = prod.id;
                        row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:13px 16px; border-bottom:1px solid #f0e4ea;';
                        row.innerHTML = `
                            <div>
                                <strong style="color:#5c1d37;">${prod.name}</strong>
                                <span style="background:#f9e0eb; color:#7a2b4a; font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:20px; margin-left:8px;">${prod.category}</span>
                            </div>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <span style="font-size:0.85rem; color:#999;">$</span>
                                <input type="number" step="0.01" class="prod-price-input" value="${parseFloat(prod.price).toFixed(2)}" style="width:80px;">
                                <button class="btn btn-sm btn-secondary" onclick="updateProductPrice(${prod.id}, this)">Save</button>
                                <button class="btn btn-sm btn-outline" style="color:#d9534f; border-color:#d9534f;" onclick="deleteProduct(${prod.id}, this)">✕</button>
                            </div>
                        `;
                        adminGrid.prepend(row);
                    }

                    prodForm.reset();
                    if (categoryCustomInput) {
                        categoryCustomInput.style.display = 'none';
                        categoryCustomInput.removeAttribute('required');
                    }

                    if (typeof showToast === 'function') {
                        showToast(`Product "${name}" saved to database successfully!`);
                    } else {
                        alert(`Product "${name}" saved to database successfully!`);
                    }
                } else {
                    prodForm.submit();
                }
            } catch (err) {
                console.error('Add product error:', err);
                prodForm.submit();
            }
        });
    }

window.updateProductPrice = async function(productId, btnElement) {
    const row = btnElement.closest('.product-item-row');
    if (!row) return;
    const priceInput = row.querySelector('.prod-price-input');
    if (!priceInput) return;
    const newPrice = parseFloat(priceInput.value);

    const baseUrl = window.location.pathname.includes('/site/')
        ? '/dashboard' + window.location.pathname.replace(/\/dashboard|\/admin/, '') + '/products'
        : '/dashboard/products';
    const targetUrl = `${baseUrl}/${productId}`;

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const response = await fetch(targetUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({ price: newPrice })
        });
        const data = await response.json();
        if (data.success) {
            if (typeof showToast === 'function') {
                showToast('Product price updated successfully in database!');
            } else {
                alert('Product price updated successfully!');
            }
        } else {
            alert(data.message || 'Error updating product price.');
        }
    } catch (err) {
        console.error('Update price error:', err);
        alert('An error occurred while updating product price.');
    }
};

window.updateProductFlavorStep = async function(productId, selectElement) {
    const row = selectElement.closest('.product-item-row');
    const flavorStepKey = selectElement.value;

    const baseUrl = window.location.pathname.includes('/site/')
        ? '/dashboard' + window.location.pathname.replace(/\/dashboard|\/admin/, '') + '/products'
        : '/dashboard/products';
    const targetUrl = `${baseUrl}/${productId}`;

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const response = await fetch(targetUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({ flavor_step_key: flavorStepKey })
        });
        const data = await response.json();
        if (data.success) {
            const msg = row?.querySelector('.prod-flavor-step-save-msg');
            if (msg) { msg.style.display = 'inline'; setTimeout(() => msg.style.display = 'none', 2000); }
        } else {
            alert(data.message || 'Error updating flavor list.');
        }
    } catch (err) {
        console.error('Update product flavor step error:', err);
        alert('An error occurred while updating the flavor list.');
    }
};

window.deleteProduct = async function(productId, btnElement) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    const row = btnElement.closest('.product-item-row');

    const baseUrl = window.location.pathname.includes('/site/')
        ? '/dashboard' + window.location.pathname.replace(/\/dashboard|\/admin/, '') + '/products'
        : '/dashboard/products';
    const targetUrl = `${baseUrl}/${productId}`;

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const response = await fetch(targetUrl, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            }
        });
        const data = await response.json();
        if (data.success) {
            if (row) row.remove();
            if (typeof showToast === 'function') {
                showToast('Product deleted from database!');
            } else {
                alert('Product deleted!');
            }
        } else {
            alert(data.message || 'Error deleting product.');
        }
    } catch (err) {
        console.error('Delete product error:', err);
        alert('An error occurred while deleting product.');
    }
};

/* ============================================
   PRESALE TAB
   ============================================ */

window.toggleAddPresaleItemDrawer = function() {
    const content = document.getElementById('add-presale-item-drawer-content');
    const chevron = document.getElementById('add-presale-item-drawer-chevron');
    if (!content) return;
    const isOpen = content.style.display === 'block';
    content.style.display = isOpen ? 'none' : 'block';
    if (chevron) chevron.textContent = isOpen ? '▼' : '▲';
};

window.saveOrderTotalVisibility = function() {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    const checkbox = document.getElementById('show-order-total-toggle');
    if (!checkbox) return;
    const subdomain = document.getElementById('show-order-total-subdomain')?.value || '';

    fetch('/dashboard/settings/order-total-visibility', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: JSON.stringify({ show_order_total: checkbox.checked, subdomain: subdomain })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            if (typeof showToast === 'function') showToast('Order total visibility saved!');
        } else {
            checkbox.checked = !checkbox.checked;
            alert(data.message || 'Error saving this setting.');
        }
    })
    .catch(err => {
        console.error('Save order total visibility error:', err);
        checkbox.checked = !checkbox.checked;
        alert('An error occurred while saving this setting.');
    });
};

window.savePresaleSettings = function() {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const payload = {
        enabled: document.getElementById('presale-enabled')?.checked || false,
        title: document.getElementById('presale-title')?.value || '',
        subtitle: document.getElementById('presale-subtitle')?.value || '',
        pickup_start_date: document.getElementById('presale-pickup-start')?.value || null,
        pickup_end_date: document.getElementById('presale-pickup-end')?.value || null,
        tax_rate: parseFloat(document.getElementById('presale-tax-rate')?.value || '0'),
        delivery_enabled: document.getElementById('presale-delivery-enabled')?.checked || false,
        delivery_fee: parseFloat(document.getElementById('presale-delivery-fee')?.value || '0'),
    };

    fetch('/dashboard/settings/presale', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            const msg = document.getElementById('presale-settings-save-msg');
            if (msg) { msg.style.display = 'inline'; setTimeout(() => msg.style.display = 'none', 2500); }
            if (typeof showToast === 'function') showToast('Presale settings saved!');
        } else {
            alert(data.message || 'Error saving presale settings.');
        }
    })
    .catch(err => {
        console.error('Save presale settings error:', err);
        alert('An error occurred while saving presale settings.');
    });
};

window.addPresaleItem = async function() {
    const name = document.getElementById('new-presale-name')?.value.trim();
    const price = document.getElementById('new-presale-price')?.value;
    const unitLabel = document.getElementById('new-presale-unit')?.value.trim() || 'each';
    const minQty = document.getElementById('new-presale-min-qty')?.value || 1;
    const description = document.getElementById('new-presale-description')?.value.trim();
    const photoPath = document.getElementById('new-presale-photo-path')?.value;

    if (!name || !price) {
        alert('Please enter at least a name and price.');
        return;
    }

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const response = await fetch('/dashboard/presale-items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({
                name, price, unit_label: unitLabel, min_quantity: minQty,
                description: description || null, photo_path: photoPath || null,
            })
        });
        const data = await response.json();
        if (data.success) {
            const grid = document.getElementById('presale-items-admin-grid');
            if (grid) {
                const emptyState = grid.querySelector('p');
                if (emptyState) emptyState.remove();

                const item = data.item;
                const row = document.createElement('div');
                row.className = 'presale-item-row';
                row.dataset.id = item.id;
                row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:12px; padding:13px 16px; border-bottom:1px solid #f0e4ea; flex-wrap:wrap;';
                const photoHtml = item.photo_path
                    ? `<img src="/${item.photo_path}" alt="" style="width:44px; height:44px; object-fit:cover; border-radius:8px; border:1px solid #f0e4ea;">`
                    : '';
                row.innerHTML = `
                    <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:200px;">
                        ${photoHtml}
                        <div>
                            <strong style="color:#5c1d37;">${item.name}</strong>
                            <span style="background:#f9e0eb; color:#7a2b4a; font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:20px; margin-left:8px;">min ${item.min_quantity} ${item.unit_label}</span>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span style="font-size:0.85rem; color:#999;">$</span>
                        <input type="number" step="0.01" value="${parseFloat(item.price).toFixed(2)}" class="presale-price-input" style="width:80px;">
                        <span style="font-size:0.8rem; color:#888;">/ ${item.unit_label}</span>
                        <button class="btn btn-sm btn-secondary" onclick="window.updatePresaleItemPrice(${item.id}, this)">Save</button>
                        <button class="btn btn-sm btn-outline" style="color:#d9534f; border-color:#d9534f;" onclick="window.deletePresaleItem(${item.id}, this)">✕</button>
                    </div>
                `;
                grid.appendChild(row);
            }

            // Reset the add-item form for the next entry
            document.getElementById('new-presale-name').value = '';
            document.getElementById('new-presale-price').value = '';
            document.getElementById('new-presale-unit').value = 'each';
            document.getElementById('new-presale-min-qty').value = '1';
            const descEl = document.getElementById('new-presale-description');
            if (descEl) descEl.value = '';
            const photoInput = document.getElementById('new-presale-photo-path');
            if (photoInput) photoInput.value = '';

            if (typeof showToast === 'function') showToast('Presale item added!');
        } else {
            alert(data.message || 'Error adding presale item.');
        }
    } catch (err) {
        console.error('Add presale item error:', err);
        alert('An error occurred while adding the presale item.');
    }
};

window.updatePresaleItemPrice = async function(itemId, btnElement) {
    const row = btnElement.closest('.presale-item-row');
    if (!row) return;
    const priceInput = row.querySelector('.presale-price-input');
    if (!priceInput) return;
    const newPrice = parseFloat(priceInput.value);

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const response = await fetch(`/dashboard/presale-items/${itemId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({ price: newPrice })
        });
        const data = await response.json();
        if (data.success) {
            if (typeof showToast === 'function') showToast('Presale item price updated!');
        } else {
            alert(data.message || 'Error updating presale item.');
        }
    } catch (err) {
        console.error('Update presale item error:', err);
        alert('An error occurred while updating the presale item.');
    }
};

window.deletePresaleItem = async function(itemId, btnElement) {
    if (!confirm('Are you sure you want to delete this presale item?')) return;
    const row = btnElement.closest('.presale-item-row');

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const response = await fetch(`/dashboard/presale-items/${itemId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            }
        });
        const data = await response.json();
        if (data.success) {
            if (row) row.remove();
            if (typeof showToast === 'function') showToast('Presale item deleted!');
        } else {
            alert(data.message || 'Error deleting presale item.');
        }
    } catch (err) {
        console.error('Delete presale item error:', err);
        alert('An error occurred while deleting the presale item.');
    }
};

    // Add Gallery Image Form (Device Upload Supported via AJAX!)
    const galleryForm = document.getElementById('add-gallery-form');
    if (galleryForm) {
        galleryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('gal-submit-btn');
            const fileInput = document.getElementById('gal-image-file');

            if (!fileInput || !fileInput.files || !fileInput.files[0]) {
                alert('Please select an image file to upload!');
                return;
            }

            const formData = new FormData(galleryForm);
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerText = fileInput.files.length > 1 ? 'Uploading Photos...' : 'Uploading Photo...';
            }

            fetch('/dashboard/gallery', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.items && data.items.length) {
                    if (window.markOnboardingStepDone) window.markOnboardingStepDone('gallery');

                    const adminGalleryList = document.getElementById('admin-gallery-list');
                    const mainGalleryGrid = document.getElementById('public-gallery-grid');
                    if (mainGalleryGrid) {
                        const emptyMsg = mainGalleryGrid.querySelector('div[style*="grid-column"]');
                        if (emptyMsg) emptyMsg.remove();
                    }

                    // Prepend newest-first, so iterate in reverse to keep the
                    // upload order intact once each is prepended in turn.
                    data.items.slice().reverse().forEach(item => {
                        if (adminGalleryList) {
                            const adminItem = document.createElement('div');
                            adminItem.className = 'admin-gallery-item-row';
                            adminItem.dataset.id = item.id;
                            adminItem.style.cssText = 'display:flex; align-items:center; justify-content:space-between; background:white; padding:12px; border-radius:12px; margin-bottom:10px; box-shadow:0 4px 12px rgba(0,0,0,0.05);';
                            adminItem.innerHTML = `
                                <div style="display:flex; align-items:center; gap:15px;">
                                    <img src="${item.image_url}" style="width:55px; height:55px; object-fit:cover; border-radius:10px;">
                                    <select class="gallery-item-category-select" onchange="updateGalleryItemCategory(${item.id}, this)" style="padding:7px 10px; border-radius:8px; border:1px solid #e2d9de; font-size:0.85rem; font-weight:600; color:var(--primary);"></select>
                                </div>
                                <button class="btn btn-sm btn-outline" style="color:#d9534f; border-color:#d9534f;" onclick="deleteGalleryItem(${item.id}, this)">Delete</button>
                            `;
                            adminItem.querySelector('img').alt = item.title || '';
                            const categorySelect = adminItem.querySelector('.gallery-item-category-select');
                            (window.galleryCategories || [item.category]).forEach(cat => {
                                const opt = document.createElement('option');
                                opt.value = cat;
                                opt.textContent = cat;
                                if (cat === item.category) opt.selected = true;
                                categorySelect.appendChild(opt);
                            });
                            adminGalleryList.prepend(adminItem);
                        }

                        if (mainGalleryGrid) {
                            const card = document.createElement('div');
                            card.className = 'gallery-card';
                            card.dataset.category = item.category;
                            card.dataset.id = item.id;
                            card.onclick = () => openLightbox(item.image_url, '');
                            card.innerHTML = `
                                <div class="gallery-card-img-wrap">
                                    <img src="${item.image_url}">
                                </div>
                                <div class="gallery-card-info">
                                    <span class="gallery-tag">${item.category}</span>
                                </div>
                            `;
                            card.querySelector('img').alt = item.title || '';
                            mainGalleryGrid.prepend(card);
                        }
                    });

                    if (window.showToast) {
                        window.showToast(data.message || 'Published to your gallery!', 'success');
                    } else {
                        alert(data.message || 'Published to your gallery!');
                    }
                    galleryForm.reset();
                    if (galPreviewWrap) galPreviewWrap.style.display = 'none';
                    if (galPreviewGrid) galPreviewGrid.innerHTML = '';
                    if (galDropText) galDropText.innerText = 'Click to select photos from device or drag images here';
                } else {
                    alert('Upload Error: ' + (data.message || 'Could not upload image. Please try again.'));
                }
            })
            .catch(err => {
                console.error('Gallery Upload Error:', err);
                alert('An error occurred while uploading. Please check the file format/size and try again.');
            })
            .finally(() => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerText = 'Publish Photos to Live Gallery';
                }
            });
        });
    }

    // Global Delete Gallery Item Function
    window.deleteGalleryItem = function(id, btnElement) {
        if (!confirm('Are you sure you want to delete this gallery photo?')) return;

        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

        fetch('/dashboard/gallery/' + id, {
            method: 'DELETE',
            headers: {
                'X-CSRF-TOKEN': csrfToken,
                'Accept': 'application/json'
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                // Remove from Admin Dashboard List
                const row = btnElement ? btnElement.closest('.admin-gallery-item-row') : document.querySelector(`.admin-gallery-item-row[data-id="${id}"]`);
                if (row) row.remove();

                // Remove from Public Gallery Grid
                const card = document.querySelector(`#public-gallery-grid .gallery-card[data-id="${id}"]`);
                if (card) card.remove();

                alert('Gallery photo deleted successfully.');
            } else {
                alert('Error: ' + (data.message || 'Could not delete gallery item.'));
            }
        })
        .catch(err => {
            console.error('Delete Gallery Error:', err);
            alert('An error occurred while deleting the gallery photo.');
        });
    };

    // Per-photo category dropdown - saves immediately on change, no reload.
    window.updateGalleryItemCategory = function(id, selectEl) {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
        const newCategory = selectEl.value;
        const previousCategory = selectEl.dataset.prevValue || newCategory;
        selectEl.disabled = true;

        fetch('/dashboard/gallery/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
                'Accept': 'application/json'
            },
            body: JSON.stringify({ category: newCategory })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                selectEl.dataset.prevValue = newCategory;
                const card = document.querySelector(`#public-gallery-grid .gallery-card[data-id="${id}"]`);
                if (card) card.dataset.category = newCategory;
                if (window.showToast) window.showToast('Category updated!', 'success');
            } else {
                selectEl.value = previousCategory;
                alert('Error updating category: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(err => {
            console.error('Update Gallery Category Error:', err);
            selectEl.value = previousCategory;
            alert('Failed to update category.');
        })
        .finally(() => {
            selectEl.disabled = false;
        });
    };

    // Add/Remove Gallery Categories - keeps the upload form select and every
    // per-photo row select in sync without a reload.
    const addGalleryCategoryForm = document.getElementById('add-gallery-category-form');
    if (addGalleryCategoryForm) {
        addGalleryCategoryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('new-gallery-category-name');
            const name = input.value.trim();
            if (!name) return;
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

            fetch('/dashboard/gallery-categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ name })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    window.galleryCategories = data.categories || window.galleryCategories;
                    addGalleryCategoryChip(name);
                    addGalleryCategoryOption('gal-category', name);
                    document.querySelectorAll('.gallery-item-category-select').forEach(sel => addGalleryCategoryOption(sel, name));
                    input.value = '';
                    if (window.showToast) window.showToast('Category added!', 'success');
                } else {
                    alert('Error adding category: ' + (data.message || 'Unknown error'));
                }
            })
            .catch(err => {
                console.error('Add Gallery Category Error:', err);
                alert('Failed to add category.');
            });
        });
    }

    function addGalleryCategoryChip(name) {
        const wrap = document.getElementById('gallery-category-chips');
        if (!wrap || wrap.querySelector(`.gallery-category-chip[data-category="${CSS.escape(name)}"]`)) return;

        const chip = document.createElement('span');
        chip.className = 'gallery-category-chip';
        chip.dataset.category = name;
        chip.style.cssText = 'display:flex; align-items:center; gap:6px; background:var(--theme-section-bg, #fff7fa); border:1px solid #f0d4e4; color:#5c1d37; font-weight:600; font-size:0.85rem; padding:6px 8px 6px 14px; border-radius:20px;';

        const label = document.createElement('span');
        label.className = 'gallery-category-chip-label';
        label.textContent = name;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.title = 'Remove category';
        removeBtn.style.cssText = 'background:none; border:none; color:#a1a1aa; cursor:pointer; font-size:0.95rem; line-height:1; padding:2px 4px;';
        removeBtn.textContent = '✕';
        removeBtn.onclick = () => window.removeGalleryCategory(name, removeBtn);

        chip.appendChild(label);
        chip.appendChild(removeBtn);
        wrap.appendChild(chip);
    }

    function addGalleryCategoryOption(selectOrId, name) {
        const select = typeof selectOrId === 'string' ? document.getElementById(selectOrId) : selectOrId;
        if (!select) return;
        if (Array.from(select.options).some(o => o.value === name)) return;
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        select.appendChild(opt);
    }

    window.removeGalleryCategory = function(name, btnElement) {
        if (!confirm(`Remove the "${name}" category? Photos already tagged with it will keep that tag until you re-tag them.`)) return;
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

        fetch('/dashboard/gallery-categories', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
                'Accept': 'application/json'
            },
            body: JSON.stringify({ name })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                window.galleryCategories = data.categories || window.galleryCategories;
                const chip = btnElement.closest('.gallery-category-chip');
                if (chip) chip.remove();

                // Remove the option everywhere it's not the currently-selected
                // value (a row still tagged with it keeps showing it so
                // nothing looks broken - it just won't offer to re-select it).
                document.querySelectorAll(`#gal-category option[value="${CSS.escape(name)}"]`).forEach(opt => opt.remove());
                document.querySelectorAll('.gallery-item-category-select').forEach(sel => {
                    if (sel.value !== name) {
                        const opt = Array.from(sel.options).find(o => o.value === name);
                        if (opt) opt.remove();
                    } else {
                        const opt = Array.from(sel.options).find(o => o.value === name);
                        if (opt) opt.textContent = name + ' (removed)';
                    }
                });

                if (window.showToast) window.showToast('Category removed.', 'success');
            } else {
                alert('Error removing category: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(err => {
            console.error('Remove Gallery Category Error:', err);
            alert('Failed to remove category.');
        });
    };

    // Add Review Form
    const revForm = document.getElementById('add-review-form');
    if (revForm) {
        revForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('rev-client-name').value;
            const text = document.getElementById('rev-text').value;

            fetch('/dashboard/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                },
                body: JSON.stringify({
                    client_name: name,
                    review_text: text,
                    rating: 5,
                    is_featured: true
                })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.review) {
                    const rev = data.review;
                    const list = document.getElementById('admin-reviews-list');
                    if (list) {
                        const emptyMsg = list.querySelector('p');
                        if (emptyMsg) emptyMsg.remove();

                        const row = document.createElement('div');
                        row.className = 'review-item-row';
                        row.dataset.id = rev.id;
                        row.style.cssText = 'background:white; padding:16px; border-radius:12px; border:1px solid #f0e4ea; box-shadow:0 4px 12px rgba(0,0,0,0.03); display:flex; justify-content:space-between; align-items:flex-start; gap:15px;';
                        row.innerHTML = `
                            <div>
                                <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                                    <strong style="color:#5c1d37; font-size:1rem;"></strong>
                                    <span style="color:#ffc107; font-size:0.9rem;">★★★★★</span>
                                </div>
                                <p style="font-size:0.9rem; color:#555; margin:0; line-height:1.5;"></p>
                            </div>
                            <button class="btn btn-sm btn-outline" style="color:#d9534f; border-color:#d9534f; flex-shrink:0;" onclick="deleteReview(${rev.id}, this)">Delete</button>
                        `;
                        row.querySelector('strong').textContent = rev.client_name;
                        row.querySelector('p').textContent = `"${rev.review_text}"`;
                        list.prepend(row);
                    }
                    revForm.reset();
                    if (window.showToast) window.showToast('Review published directly to storefront!', 'success');
                    else alert('Review published directly to storefront!');
                } else {
                    alert('Failed to save review.');
                }
            })
            .catch(err => {
                console.error('Error saving review:', err);
                alert('An error occurred.');
            });
        });
    }

    // Add Customer Form (Customers tab)
    const custForm = document.getElementById('add-customer-form');
    if (custForm) {
        custForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('cust-name');
            const emailInput = document.getElementById('cust-email');
            const phoneInput = document.getElementById('cust-phone');
            const notesInput = document.getElementById('cust-notes');
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

            fetch('/dashboard/customers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: nameInput.value,
                    email: emailInput.value,
                    phone: phoneInput.value,
                    notes: notesInput.value,
                })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.customer) {
                    addCustomerRow(data.customer);
                    nameInput.value = '';
                    emailInput.value = '';
                    phoneInput.value = '';
                    notesInput.value = '';
                    if (window.showToast) window.showToast('Customer added!', 'success');
                } else {
                    alert(data.message || 'Could not add customer.');
                }
            })
            .catch(err => {
                console.error('Error adding customer:', err);
                alert('An error occurred.');
            });
        });
    }

    // Add Subscriber Form (Email Marketing tab)
    const subForm = document.getElementById('add-subscriber-form');
    if (subForm) {
        subForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('sub-email');
            const nameInput = document.getElementById('sub-name');
            const email = emailInput.value;
            const name = nameInput.value;
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

            fetch('/dashboard/email-marketing/subscribers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ email, name })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.subscriber) {
                    addSubscriberRows([data.subscriber]);
                    emailInput.value = '';
                    nameInput.value = '';
                    if (window.showToast) window.showToast('Subscriber added!', 'success');
                } else {
                    alert(data.message || 'Could not add subscriber.');
                }
            })
            .catch(err => {
                console.error('Error adding subscriber:', err);
                alert('An error occurred.');
            });
        });
    }

    // Send Campaign Form (Email Marketing tab)
    const campaignForm = document.getElementById('send-campaign-form');
    if (campaignForm) {
        campaignForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!confirm('Send this offer to all your active subscribers now?')) return;

            const subjectInput = document.getElementById('campaign-subject');
            const bodyInput = document.getElementById('campaign-body');
            const couponInput = document.getElementById('campaign-coupon');
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
            const submitBtn = campaignForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';

            fetch('/dashboard/email-marketing/campaigns', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    subject: subjectInput.value,
                    body: bodyInput.value,
                    coupon_code: couponInput.value,
                })
            })
            .then(res => res.json())
            .then(data => {
                if (window.showToast) window.showToast(data.message || (data.success ? 'Campaign sent!' : 'Could not send campaign.'), data.success ? 'success' : 'error');
                else alert(data.message || (data.success ? 'Campaign sent!' : 'Could not send campaign.'));

                if (data.success && data.campaign) {
                    addCampaignRow(data.campaign);
                    subjectInput.value = '';
                    bodyInput.value = '';
                    couponInput.value = '';
                }
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            })
            .catch(err => {
                console.error('Error sending campaign:', err);
                alert('An error occurred.');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            });
        });
    }
}

window.deleteReview = function(id, btnElement) {
    if (!confirm('Delete this review from your storefront?')) return;

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

    fetch('/dashboard/reviews/' + id, {
        method: 'DELETE',
        headers: {
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            const row = btnElement ? btnElement.closest('.review-item-row') : document.querySelector(`.review-item-row[data-id="${id}"]`);
            if (row) row.remove();
        } else {
            alert(data.message || 'Could not delete review.');
        }
    })
    .catch(err => {
        console.error('Error deleting review:', err);
        alert('An error occurred.');
    });
};

// Shared by add-subscriber-form, importCustomersToSubscribers, and
// deleteSubscriber so the subscriber count text and the campaign send
// button's "Send to N Subscribers" label always match the visible list,
// without needing a page reload to resync them.
function subscriberCountDelta(delta) {
    const countEl = document.getElementById('email-subscriber-count');
    const sendBtn = document.getElementById('send-campaign-btn');
    const current = countEl ? parseInt(countEl.textContent, 10) || 0 : 0;
    const next = Math.max(0, current + delta);

    if (countEl) {
        countEl.textContent = next;
        const label = countEl.nextSibling;
        if (label && label.nodeType === Node.TEXT_NODE) {
            label.textContent = next === 1 ? ' active subscriber' : ' active subscribers';
        }
    }
    if (sendBtn) {
        sendBtn.textContent = `Send to ${next} Subscriber${next === 1 ? '' : 's'}`;
    }
}

function addCustomerRow(customer) {
    const list = document.getElementById('admin-customers-list');
    if (!list) return;

    const emptyMsg = document.getElementById('no-customers-msg');
    if (emptyMsg) emptyMsg.remove();

    const row = document.createElement('div');
    row.className = 'customer-item-row';
    row.dataset.id = customer.id;
    row.style.cssText = 'background:white; padding:14px 16px; border-radius:12px; border:1px solid var(--border-pink-subtle); box-shadow:0 4px 12px rgba(0,0,0,0.03); display:flex; justify-content:space-between; align-items:center; gap:15px; flex-wrap:wrap;';

    const contact = [customer.email, customer.phone].filter(Boolean).join(' · ') || 'No contact info on file';
    const totalSpent = parseFloat(customer.total_spent || 0).toFixed(2);
    const orderCount = customer.order_count || 0;

    row.innerHTML = `
        <div>
            <strong style="color:var(--admin-heading); font-size:0.98rem;"></strong>
            <div style="font-size:0.8rem; color:var(--text-faint); margin-top:2px;"></div>
        </div>
        <div style="text-align:right;">
            <div style="font-weight:800; color:var(--primary); font-size:1rem;">$${totalSpent}</div>
            <div style="font-size:0.78rem; color:var(--text-faint);">${orderCount} order${orderCount === 1 ? '' : 's'}</div>
        </div>
    `;
    row.querySelector('strong').textContent = customer.name;
    row.querySelector('div > div').textContent = contact;
    list.prepend(row);
}

function addSubscriberRows(subscribers) {
    const list = document.getElementById('admin-subscribers-list');
    if (!list) return;

    const emptyMsg = document.getElementById('no-subscribers-msg');
    if (emptyMsg) emptyMsg.remove();

    subscribers.forEach(sub => {
        const row = document.createElement('div');
        row.className = 'subscriber-item-row';
        row.dataset.id = sub.id;
        row.style.cssText = 'background:white; padding:10px 14px; border-radius:10px; border:1px solid #f0e4ea; display:flex; justify-content:space-between; align-items:center; gap:10px;';
        row.innerHTML = `
            <div style="overflow:hidden;">
                <strong style="font-size:0.9rem; color:#5c1d37;"></strong>
                ${sub.name ? '<div style="font-size:0.78rem; color:#888;"></div>' : ''}
            </div>
            <button class="btn btn-sm btn-outline" style="color:#d9534f; border-color:#d9534f; flex-shrink:0;" onclick="deleteSubscriber(${sub.id}, this)">Remove</button>
        `;
        row.querySelector('strong').textContent = sub.name || sub.email;
        const emailDiv = row.querySelector('div > div');
        if (emailDiv) emailDiv.textContent = sub.email;
        list.prepend(row);
    });

    subscriberCountDelta(subscribers.length);
}

window.deleteSubscriber = function(id, btnElement) {
    if (!confirm('Remove this subscriber from your list?')) return;

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

    fetch('/dashboard/email-marketing/subscribers/' + id, {
        method: 'DELETE',
        headers: {
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            const row = btnElement ? btnElement.closest('.subscriber-item-row') : document.querySelector(`.subscriber-item-row[data-id="${id}"]`);
            if (row) row.remove();
            subscriberCountDelta(-1);

            const list = document.getElementById('admin-subscribers-list');
            if (list && !list.querySelector('.subscriber-item-row')) {
                const emptyMsg = document.createElement('p');
                emptyMsg.id = 'no-subscribers-msg';
                emptyMsg.style.cssText = 'color:#888; text-align:center; padding:16px;';
                emptyMsg.textContent = 'No subscribers yet. Add one above or import your customers.';
                list.appendChild(emptyMsg);
            }
        } else {
            alert(data.message || 'Could not remove subscriber.');
        }
    })
    .catch(err => {
        console.error('Error removing subscriber:', err);
        alert('An error occurred.');
    });
};

window.importCustomersToSubscribers = function() {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

    fetch('/dashboard/email-marketing/import-customers', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (window.showToast) window.showToast(data.message || 'Import complete.', data.success ? 'success' : 'error');
        else alert(data.message || 'Import complete.');

        if (data.success && data.subscribers && data.subscribers.length > 0) {
            addSubscriberRows(data.subscribers);
        }
    })
    .catch(err => {
        console.error('Error importing customers:', err);
        alert('An error occurred.');
    });
};

function addCampaignRow(camp) {
    const list = document.getElementById('admin-campaigns-list');
    if (!list) return;

    const emptyMsg = document.getElementById('no-campaigns-msg');
    if (emptyMsg) emptyMsg.remove();

    const statusColors = {
        sent: ['#d1fae5', '#065f46'],
        failed: ['#fee2e2', '#b91c1c'],
        sending: ['#f3f4f6', '#374151'],
    };
    const [bg, fg] = statusColors[camp.status] || statusColors.sending;
    const statusLabel = camp.status.charAt(0).toUpperCase() + camp.status.slice(1);

    const row = document.createElement('div');
    row.dataset.id = camp.id;
    row.style.cssText = 'background:white; padding:14px 16px; border-radius:10px; border:1px solid #f0e4ea; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;';
    row.innerHTML = `
        <div>
            <strong style="font-size:0.92rem; color:#5c1d37;"></strong>
            <div style="font-size:0.78rem; color:#888;"></div>
        </div>
        <span style="font-size:0.78rem; font-weight:700; padding:4px 10px; border-radius:12px; background:${bg}; color:${fg};">${statusLabel} — ${camp.sent_count}/${camp.recipient_count}</span>
    `;
    row.querySelector('strong').textContent = camp.subject;
    row.querySelector('div > div').textContent = new Date(camp.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    list.prepend(row);
}

// Always-available tab switcher (not gated behind the onboarding checklist,
// which only renders its own copy of this while onboarding is incomplete).
window.switchDashboardTab = function(tabId) {
    const btn = document.querySelector('.admin-sidebar-nav .admin-nav-item[data-tab="' + tabId + '"]');
    if (btn) btn.click();
};

window.generateInvoiceFromOrder = function(orderId, totalAmount, depositAmount) {
    if (!window.tenantHasPaymentMethods) {
        alert('Set up at least one payment method before invoicing a customer, so they know how to pay you.');
        window.switchDashboardTab('tab-invoices');
        return;
    }

    const editInvId = document.getElementById('edit-invoice-id');
    const editOrderId = document.getElementById('edit-order-id');
    const editSubtotal = document.getElementById('edit-invoice-subtotal');
    const editTotal = document.getElementById('edit-invoice-total');
    const editDeposit = document.getElementById('edit-invoice-deposit');
    const editNotes = document.getElementById('edit-invoice-notes');
    const modal = document.getElementById('invoice-edit-modal');

    if (editInvId) editInvId.value = '';
    if (editOrderId) editOrderId.value = orderId || '';
    if (editSubtotal) editSubtotal.value = parseFloat(totalAmount || 0).toFixed(2);
    if (editTotal) editTotal.value = parseFloat(totalAmount || 0).toFixed(2);
    if (editDeposit) editDeposit.value = parseFloat(depositAmount || (totalAmount * 0.5)).toFixed(2);
    if (editNotes) editNotes.value = '';
    resetInvoiceAdjustmentFields();
    if (modal) modal.style.display = 'flex';
};

// Fee/Misc add to the total, Discount subtracts. Subtotal input stays the
// source of truth so re-editing adjustments never compounds on a total that
// already includes a previous round of adjustments.
window.recalculateInvoiceTotal = function() {
    const subtotal = parseFloat(document.getElementById('edit-invoice-subtotal')?.value) || 0;
    const fee = parseFloat(document.getElementById('edit-invoice-fee-amount')?.value) || 0;
    const discount = parseFloat(document.getElementById('edit-invoice-discount-amount')?.value) || 0;
    const misc = parseFloat(document.getElementById('edit-invoice-misc-amount')?.value) || 0;
    const editTotal = document.getElementById('edit-invoice-total');
    if (editTotal) {
        editTotal.value = (subtotal + fee - discount + misc).toFixed(2);
    }
};

function resetInvoiceAdjustmentFields() {
    ['edit-invoice-fee-label', 'edit-invoice-discount-label', 'edit-invoice-misc-label'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    ['edit-invoice-fee-amount', 'edit-invoice-discount-amount', 'edit-invoice-misc-amount'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
}

window.sendInvoice = function(invoiceId) {
    if (!confirm('Are you sure you want to send this invoice to the client?')) return;
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    fetch(`/dashboard/invoices/${invoiceId}/send`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert(data.message);
            location.reload();
        } else if (data.requires_payment_setup) {
            alert(data.message);
            window.switchDashboardTab('tab-invoices');
        } else {
            alert('Error: ' + data.message);
        }
    })
    .catch(err => {
        console.error('Send Invoice Error:', err);
        alert('Failed to send invoice.');
    });
};

window.deleteInvoice = function(invoiceId, btnElement) {
    if (!confirm('Are you sure you want to delete this invoice? This action cannot be undone.')) return;
    
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    
    fetch(`/dashboard/invoices/${invoiceId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            if (window.showToast) {
                window.showToast(data.message, 'success');
            } else {
                alert(data.message);
            }
            if (btnElement) {
                const tr = btnElement.closest('tr');
                if (tr) tr.remove();
            } else {
                location.reload();
            }
        } else {
            alert('Error deleting invoice: ' + data.message);
        }
    })
    .catch(err => {
        console.error('Delete Invoice Error:', err);
        alert('Failed to delete invoice.');
    });
};



/* ============================================
   SETTINGS TAB — LEAD TIME, COLORS, TYPOGRAPHY
   ============================================ */

// ── Lead Time ──────────────────────────────
window.toggleLeadTimeInput = function(checkbox) {
    const wrapper = document.getElementById('custom-lead-days-wrapper');
    if (!wrapper) return;
    // When UNCHECKED (disabled), show the custom days input
    wrapper.style.display = checkbox.checked ? 'none' : 'block';
    
    // Auto-save when toggled to avoid users not knowing they need to save
    if (typeof saveLeadTime === 'function') saveLeadTime();
};

window.saveLeadTime = function() {
    const enabledInput = document.getElementById('lead-time-enabled');
    const daysInput = document.getElementById('custom-lead-days');
    const enabled = enabledInput ? enabledInput.checked : true;
    const days = daysInput ? parseInt(daysInput.value) : 3;

    window._serverBookingSettings = window._serverBookingSettings || {};
    window._serverBookingSettings.lead_time_enabled = enabled;
    window._serverBookingSettings.lead_time_days = days;

    localStorage.setItem('lead_time_days', days);
    localStorage.setItem('lead_time_enabled', enabled ? '1' : '0');

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

    fetch('/dashboard/settings/booking', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            lead_time_enabled: enabled,
            lead_time_days: days,
            recurring_closed_days: window.adminCalState ? window.adminCalState.recurringClosedDays : [0, 1],
            blocked_dates: window.adminCalState ? Array.from(window.adminCalState.blockedDates) : []
        })
    })
    .then(res => res.json())
    .then(data => {
        const msg = document.getElementById('lead-time-save-msg');
        if (msg) { msg.style.display = 'inline'; setTimeout(() => msg.style.display = 'none', 2500); }
        if (typeof renderInteractiveCalendar === 'function') renderInteractiveCalendar();
        if (window.markOnboardingStepDone) window.markOnboardingStepDone('calendar');
    })
    .catch(err => console.error('Save Lead Time Error:', err));
};

// ── Fulfillment Options (Pickup / Delivery / Shipping) ─────
window.toggleAllFbShippingStates = function(i, checked) {
    document.querySelectorAll('.fb-ship-state-cb-' + i).forEach(cb => { cb.checked = checked; });
};

// Shared by the Pickup, Delivery, and Shipping "Save" buttons within one
// fulfillment step card — always sends the full current state of all
// three methods together (not just whichever section's button was
// clicked), so the three sub-sections can never drift out of sync with
// what's actually saved server-side.
window.saveShippingOptions = function(i) {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

    const shippingStates = Array.from(document.querySelectorAll('.fb-ship-state-cb-' + i + ':checked')).map(cb => cb.value);
    const rateModeInput = document.querySelector(`input[name="fb-ship-rate-mode-${i}"]:checked`);

    const payload = {
        pickup_enabled: document.getElementById('fb-pickup-enabled-' + i)?.checked || false,
        pickup_times: window.serializeOptionRowsFrom('fb-pickup-times-' + i).split(',').map(s => s.trim()).filter(Boolean),
        delivery_enabled: document.getElementById('fb-delivery-enabled-' + i)?.checked || false,
        delivery_times: window.serializeOptionRowsFrom('fb-delivery-times-' + i).split(',').map(s => s.trim()).filter(Boolean),
        delivery_fee: parseFloat(document.getElementById('fb-delivery-fee-' + i)?.value || '0'),
        shipping_enabled: document.getElementById('fb-ship-enabled-' + i)?.checked || false,
        shipping_states: shippingStates,
        shipping_rate_mode: rateModeInput ? rateModeInput.value : 'flat',
        shipping_flat_rate: parseFloat(document.getElementById('fb-ship-flat-rate-' + i)?.value || '0'),
    };

    fetch('/dashboard/settings/fulfillment', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            window._fulfillmentSettings = data.settings;
            ['pickup', 'delivery', 'ship'].forEach(key => {
                const msg = document.getElementById('fb-' + key + '-save-msg-' + i);
                if (msg) { msg.style.display = 'inline'; setTimeout(() => msg.style.display = 'none', 2500); }
            });
            if (typeof showToast === 'function') showToast('Fulfillment options saved!');
        } else {
            alert(data.message || 'Error saving fulfillment options.');
        }
    })
    .catch(err => {
        console.error('Save fulfillment options error:', err);
        alert('An error occurred while saving fulfillment options.');
    });
};

// ── Color Scheme ───────────────────────────
const COLOR_DEFAULTS = {
    primary:   '#e67399',
    secondary: '#5c1d37',
    accent:    '#fcebf1',
    text:      '#4a2133'
};

window.applyColorScheme = function() {
    const root = document.documentElement;
    const p = document.getElementById('cs-primary')?.value   || COLOR_DEFAULTS.primary;
    const s = document.getElementById('cs-secondary')?.value || COLOR_DEFAULTS.secondary;
    const a = document.getElementById('cs-accent')?.value    || COLOR_DEFAULTS.accent;
    const t = document.getElementById('cs-text')?.value      || COLOR_DEFAULTS.text;

    root.style.setProperty('--primary',    p);
    root.style.setProperty('--primary-hover', shadeColor(p, -15));
    root.style.setProperty('--pink-bg',    a);
    root.style.setProperty('--dark-text',  t);
    root.style.setProperty('--burgundy-bg', s);

    // Sync hex text inputs
    syncHex('cs-primary',   p);
    syncHex('cs-secondary', s);
    syncHex('cs-accent',    a);
    syncHex('cs-text',      t);
};

window.syncColorFromText = function(colorId, hexId) {
    const hexInput = document.getElementById(hexId);
    const colorInput = document.getElementById(colorId);
    if (!hexInput || !colorInput) return;
    const val = hexInput.value.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        colorInput.value = val;
        applyColorScheme();
    }
};

function syncHex(colorId, value) {
    const hexInput = document.getElementById(colorId + '-hex');
    if (hexInput && hexInput !== document.activeElement) hexInput.value = value;
}

function shadeColor(hex, percent) {
    let R = parseInt(hex.slice(1,3), 16);
    let G = parseInt(hex.slice(3,5), 16);
    let B = parseInt(hex.slice(5,7), 16);
    R = Math.max(0, Math.min(255, R + percent));
    G = Math.max(0, Math.min(255, G + percent));
    B = Math.max(0, Math.min(255, B + percent));
    return `#${R.toString(16).padStart(2,'0')}${G.toString(16).padStart(2,'0')}${B.toString(16).padStart(2,'0')}`;
}

window.saveColorScheme = function() {
    const scheme = {
        primary:   document.getElementById('cs-primary')?.value,
        secondary: document.getElementById('cs-secondary')?.value,
        accent:    document.getElementById('cs-accent')?.value,
        text:      document.getElementById('cs-text')?.value
    };
    localStorage.setItem('site_color_scheme', JSON.stringify(scheme));
    const msg = document.getElementById('color-save-msg');
    if (msg) { msg.style.display = 'inline'; setTimeout(() => msg.style.display = 'none', 2500); }
};

window.resetColorScheme = function() {
    const d = COLOR_DEFAULTS;
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('cs-primary',    d.primary);
    setVal('cs-secondary',  d.secondary);
    setVal('cs-accent',     d.accent);
    setVal('cs-text',       d.text);
    applyColorScheme();
    localStorage.removeItem('site_color_scheme');
};

// Load saved colors on page load
(function loadSavedColors() {
    const saved = localStorage.getItem('site_color_scheme');
    if (!saved) return;
    try {
        const s = JSON.parse(saved);
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
        if (s.primary)   setVal('cs-primary',   s.primary);
        if (s.secondary) setVal('cs-secondary',  s.secondary);
        if (s.accent)    setVal('cs-accent',     s.accent);
        if (s.text)      setVal('cs-text',       s.text);
        setTimeout(applyColorScheme, 100);
    } catch(e) {}
})();

// ── Typography ─────────────────────────────
const TYPO_DEFAULTS = {
    h1: { size: '3.2', unit: 'rem', color: '#5c1d37', font: "'Poppins', sans-serif" },
    h2: { size: '2',   unit: 'rem', color: '#5c1d37', font: "'Poppins', sans-serif" },
    h3: { size: '1.35',unit: 'rem', color: '#4a2133', font: "'Poppins', sans-serif" },
    p:  { size: '1',   unit: 'rem', color: '#666666', font: "'Poppins', sans-serif" }
};

window.applyTypography = function() {
    const styleId = 'typo-dynamic-style';
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
    }

    let css = '';
    ['h1','h2','h3','p'].forEach(tag => {
        const fontEl  = document.querySelector(`.typo-font[data-tag="${tag}"]`);
        const sizeEl  = document.querySelector(`.typo-size[data-tag="${tag}"]`);
        const unitEl  = document.querySelector(`.typo-unit[data-tag="${tag}"]`);
        const colorEl = document.querySelector(`.typo-color[data-tag="${tag}"]`);

        if (!fontEl) return;
        const font  = fontEl.value;
        const size  = (sizeEl?.value || TYPO_DEFAULTS[tag].size) + (unitEl?.value || TYPO_DEFAULTS[tag].unit);
        const color = colorEl?.value || TYPO_DEFAULTS[tag].color;

        // Sync hex text box
        const hexEl = document.querySelector(`.typo-color-hex[data-tag="${tag}"]`);
        if (hexEl && hexEl !== document.activeElement) hexEl.value = color;

        if (tag === 'p') {
            css += `body, p, span, li, td { font-family: ${font}; font-size: ${size}; color: ${color}; }\n`;
        } else {
            css += `${tag} { font-family: ${font}; font-size: ${size}; color: ${color}; }\n`;
        }
    });

    styleEl.textContent = css;
};

window.syncTypoColor = function(hexInput) {
    const tag = hexInput.dataset.tag;
    const val = hexInput.value.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        const colorPicker = document.querySelector(`.typo-color[data-tag="${tag}"]`);
        if (colorPicker) colorPicker.value = val;
        applyTypography();
    }
};

window.saveTypography = function() {
    const data = {};
    ['h1','h2','h3','p'].forEach(tag => {
        data[tag] = {
            font:  document.querySelector(`.typo-font[data-tag="${tag}"]`)?.value,
            size:  document.querySelector(`.typo-size[data-tag="${tag}"]`)?.value,
            unit:  document.querySelector(`.typo-unit[data-tag="${tag}"]`)?.value,
            color: document.querySelector(`.typo-color[data-tag="${tag}"]`)?.value,
        };
    });
    localStorage.setItem('site_typography', JSON.stringify(data));
    const msg = document.getElementById('typo-save-msg');
    if (msg) { msg.style.display = 'inline'; setTimeout(() => msg.style.display = 'none', 2500); }
};

window.resetTypography = function() {
    ['h1','h2','h3','p'].forEach(tag => {
        const d = TYPO_DEFAULTS[tag];
        const fontEl  = document.querySelector(`.typo-font[data-tag="${tag}"]`);
        const sizeEl  = document.querySelector(`.typo-size[data-tag="${tag}"]`);
        const unitEl  = document.querySelector(`.typo-unit[data-tag="${tag}"]`);
        const colorEl = document.querySelector(`.typo-color[data-tag="${tag}"]`);
        if (fontEl)  fontEl.value  = d.font;
        if (sizeEl)  sizeEl.value  = d.size;
        if (unitEl)  unitEl.value  = d.unit;
        if (colorEl) colorEl.value = d.color;
    });
    applyTypography();
    localStorage.removeItem('site_typography');
};

// Load saved typography on page load
(function loadSavedTypography() {
    const saved = localStorage.getItem('site_typography');
    if (!saved) return;
    try {
        const data = JSON.parse(saved);
        ['h1','h2','h3','p'].forEach(tag => {
            if (!data[tag]) return;
            const d = data[tag];
            const setQ = (sel, val) => { const el = document.querySelector(sel); if (el && val) el.value = val; };
            setQ(`.typo-font[data-tag="${tag}"]`,  d.font);
            setQ(`.typo-size[data-tag="${tag}"]`,  d.size);
            setQ(`.typo-unit[data-tag="${tag}"]`,  d.unit);
            setQ(`.typo-color[data-tag="${tag}"]`, d.color);
        });
        setTimeout(applyTypography, 150);
    } catch(e) {}
})();


window.copyClientPayLink = function(identifier, orderId) {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

    function doCopy(invNum, ordId) {
        const payUrl = `${window.location.origin}/invoices/${invNum}`;
        try {
            const textarea = document.createElement('textarea');
            textarea.value = payUrl;
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            textarea.style.top = '-9999px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        } catch (err) {
            console.error('Copy fallback error:', err);
        }

        if (ordId) {
            window.updateOrderStatus(ordId, 'invoiced');
        }

        if (window.showToast) {
            window.showToast(`Invoice link copied & order set to INVOICED!`, 'success');
        } else {
            alert(`Invoice link copied: ${payUrl}`);
        }
    }

    if (typeof identifier === 'string' && identifier.startsWith('INV-')) {
        doCopy(identifier, orderId);
    } else {
        const targetOrderId = orderId || identifier;
        fetch('/dashboard/invoices', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                order_id: targetOrderId,
                mark_invoiced: true
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success && data.invoice) {
                doCopy(data.invoice.invoice_number, targetOrderId);
            } else {
                alert('Error generating invoice link: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(err => {
            console.error('Copy Link Error:', err);
            alert('Failed to generate invoice link.');
        });
    }
};

function appendOrderToAdminQueue(order) {
    const queue = document.getElementById('admin-orders-list');
    if (!queue) return;

    const card = document.createElement('div');
    card.className = 'order-card urgent-border';
    card.dataset.fulfillment = order.fulfillment_type;
    card.innerHTML = `
        <div class="order-card-header">
            <div class="due-badge due-urgent">DUE: ${order.due_date} (${order.time_slot})</div>
            <select class="status-select status-${order.status || 'new'}" onchange="updateOrderStatus(${order.id}, this.value)">
                <option value="new" ${(!order.status || order.status === 'new') ? 'selected' : ''}>NEW</option>
                <option value="invoiced" ${order.status === 'invoiced' ? 'selected' : ''}>INVOICED</option>
                <option value="paid" ${order.status === 'paid' ? 'selected' : ''}>PAID</option>
                <option value="in_progress" ${order.status === 'in_progress' ? 'selected' : ''}>IN PROGRESS</option>
                <option value="ready" ${order.status === 'ready' ? 'selected' : ''}>READY</option>
                <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>COMPLETED</option>
                <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>CANCELLED</option>
            </select>
        </div>
        <div class="order-card-body">
            <h4>#${order.order_number} - ${order.client_name}</h4>
            <p><strong>Phone:</strong> ${order.client_phone} | <strong>Email:</strong> ${order.client_email}</p>
            <p><strong>Fulfillment:</strong> ${order.fulfillment_type.toUpperCase()}</p>
            <div class="pricing-breakdown">
                <span>Total: <strong>$${order.total_price.toFixed(2)}</strong></span>
                <span>50% Deposit: <strong>$${order.deposit_amount.toFixed(2)}</strong> (Pending)</span>
            </div>
        </div>
        <div class="order-card-actions">
            <button class="btn btn-sm btn-primary" onclick="generateInvoiceFromOrder(${order.id})">Create Invoice</button>
        </div>
    `;
    queue.prepend(card);
}

/* ============================================
   ADMIN CALENDAR & AVAILABILITY MANAGER LOGIC
   ============================================ */

window.adminCalState = {
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth(),
    blockedDates: new Set(['2026-07-04', '2026-07-25']),
    recurringClosedDays: [0, 1]
};

(function loadAdminCalendarSettings() {
    try {
        if (window._serverBookingSettings) {
            if (Array.isArray(window._serverBookingSettings.blocked_dates)) {
                window.adminCalState.blockedDates = new Set(window._serverBookingSettings.blocked_dates);
            }
            if (Array.isArray(window._serverBookingSettings.recurring_closed_days)) {
                window.adminCalState.recurringClosedDays = window._serverBookingSettings.recurring_closed_days;
            }
        }
    } catch(e) {}
})();

window.initAdminCalendarUI = function() {
    try {
        if (window._serverBookingSettings) {
            if (Array.isArray(window._serverBookingSettings.blocked_dates)) {
                window.adminCalState.blockedDates = new Set(window._serverBookingSettings.blocked_dates);
            }
            if (Array.isArray(window._serverBookingSettings.recurring_closed_days)) {
                window.adminCalState.recurringClosedDays = window._serverBookingSettings.recurring_closed_days;
            }
        }
    } catch(e) {}

    const grid = document.getElementById('admin-calendar-grid');
    if (!grid) return;

    // Check checkboxes matching recurringClosedDays
    document.querySelectorAll('.recurring-closed-checkbox').forEach(cb => {
        cb.checked = window.adminCalState.recurringClosedDays.includes(parseInt(cb.value));
    });

    renderAdminCalendarGrid();
    renderBlockedDatesList();
};

window.changeAdminCalMonth = function(delta) {
    window.adminCalState.currentMonth += delta;
    if (window.adminCalState.currentMonth > 11) {
        window.adminCalState.currentMonth = 0;
        window.adminCalState.currentYear++;
    } else if (window.adminCalState.currentMonth < 0) {
        window.adminCalState.currentMonth = 11;
        window.adminCalState.currentYear--;
    }
    renderAdminCalendarGrid();
};

function renderAdminCalendarGrid() {
    const grid = document.getElementById('admin-calendar-grid');
    const label = document.getElementById('admin-cal-month-year');
    if (!grid) return;

    grid.innerHTML = '';

    const year = window.adminCalState.currentYear;
    const month = window.adminCalState.currentMonth;

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    if (label) label.innerText = `${monthNames[month]} ${year}`;

    // Header Day Names
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(dh => {
        const hEl = document.createElement('div');
        hEl.className = 'admin-cal-header-day';
        hEl.innerText = dh;
        grid.appendChild(hEl);
    });

    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty slot padding
    for (let i = 0; i < firstDayIndex; i++) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'admin-cal-day empty-slot';
        grid.appendChild(emptyEl);
    }

    // Day Cells
    for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(year, month, day);
        const dayOfWeek = dateObj.getDay();
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        const isBlocked = window.adminCalState.blockedDates.has(dateStr);
        const isWeeklyClosed = window.adminCalState.recurringClosedDays.includes(dayOfWeek);

        const dayEl = document.createElement('div');
        let statusClass = 'available';
        if (isBlocked) {
            statusClass = 'blocked';
        } else if (isWeeklyClosed) {
            statusClass = 'weekly-closed';
        }

        dayEl.className = `admin-cal-day ${statusClass}`;
        dayEl.innerText = day;
        dayEl.title = isBlocked ? `Blocked (${dateStr}) - Click to Unblock` : (isWeeklyClosed ? `Closed (${dayHeaders[dayOfWeek]}) - Click to Override Block` : `Available - Click to Block`);

        dayEl.onclick = function() {
            window.toggleAdminCalDate(dateStr);
        };

        grid.appendChild(dayEl);
    }
}

window.toggleAdminCalDate = function(dateStr) {
    if (window.adminCalState.blockedDates.has(dateStr)) {
        window.adminCalState.blockedDates.delete(dateStr);
    } else {
        window.adminCalState.blockedDates.add(dateStr);
    }
    saveAdminCalendarState();
    renderAdminCalendarGrid();
    renderBlockedDatesList();
    if (window.renderInteractiveCalendar) renderInteractiveCalendar();
};

function renderBlockedDatesList() {
    const list = document.getElementById('admin-blocked-dates-list');
    if (!list) return;

    list.innerHTML = '';
    const sorted = Array.from(window.adminCalState.blockedDates).sort();

    if (sorted.length === 0) {
        list.innerHTML = '<span style="color:#aaa; font-size:0.9rem;">No custom blocked dates added yet. Click any calendar date above or use the manual input!</span>';
        return;
    }

    sorted.forEach(dateStr => {
        const badge = document.createElement('div');
        badge.className = 'blocked-date-badge';
        badge.innerHTML = `
            <span>${dateStr}</span>
            <button title="Unblock Date" onclick="removeBlockedDate('${dateStr}')">✕</button>
        `;
        list.appendChild(badge);
    });
}

window.removeBlockedDate = function(dateStr) {
    window.adminCalState.blockedDates.delete(dateStr);
    saveAdminCalendarState();
    renderAdminCalendarGrid();
    renderBlockedDatesList();
    if (window.renderInteractiveCalendar) renderInteractiveCalendar();
};

window.addManualBlockedDate = function() {
    const input = document.getElementById('manual-block-date');
    if (!input || !input.value) {
        alert('Please pick a date first!');
        return;
    }
    const val = input.value;
    window.adminCalState.blockedDates.add(val);
    saveAdminCalendarState();
    renderAdminCalendarGrid();
    renderBlockedDatesList();
    if (window.renderInteractiveCalendar) renderInteractiveCalendar();
    input.value = '';
};

window.saveRecurringClosedDays = function() {
    const selected = [];
    document.querySelectorAll('.recurring-closed-checkbox:checked').forEach(cb => {
        selected.push(parseInt(cb.value));
    });
    window.adminCalState.recurringClosedDays = selected;

    saveAdminCalendarState();

    const msg = document.getElementById('recurring-save-msg');
    if (msg) {
        msg.style.display = 'inline';
        setTimeout(() => msg.style.display = 'none', 2500);
    }
    if (window.showToast) {
        window.showToast('Recurring availability schedule saved!', 'success');
    }

    renderAdminCalendarGrid();
    if (window.renderInteractiveCalendar) renderInteractiveCalendar();
};

function saveAdminCalendarState() {
    const arr = Array.from(window.adminCalState.blockedDates);
    localStorage.setItem('admin_blocked_dates', JSON.stringify(arr));
    localStorage.setItem('admin_recurring_closed', JSON.stringify(window.adminCalState.recurringClosedDays));

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    fetch('/dashboard/settings/booking', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            lead_time_enabled: true,
            lead_time_days: 3,
            recurring_closed_days: window.adminCalState.recurringClosedDays,
            blocked_dates: arr
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success && data.settings) {
            window._serverBookingSettings = data.settings;
            if (window.markOnboardingStepDone) window.markOnboardingStepDone('calendar');
        }
    })
    .catch(err => console.error('Booking save error:', err));
}

// Global Bakery Theme Switcher
window.selectBakeryTheme = function(themeId, cardEl, themeName) {
    document.querySelectorAll('.bakery-theme-card').forEach(c => {
        c.style.borderColor = '#ddd';
        const badge = c.querySelector('.theme-badge');
        if (badge) badge.style.display = 'none';
    });

    if (cardEl) {
        cardEl.style.borderColor = '#e67399';
        const badge = cardEl.querySelector('.theme-badge');
        if (badge) badge.style.display = 'inline-block';
    }

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    fetch('/dashboard/theme', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken || '',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ theme_id: themeId })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            document.body.className = `theme-${themeId}`;
            const msgEl = document.getElementById('theme-status-msg');
            if (msgEl) {
                msgEl.style.display = 'inline-block';
                const displayName = themeName || themeId.replace(/_/g, ' ').toUpperCase();
                msgEl.innerHTML = `Theme updated to <strong>${displayName}</strong>. <a href="/" target="_blank" style="color:#e67399; font-weight:700; text-decoration:underline; margin-left:8px;">View Live Storefront ↗</a>`;
            }
        }
    })
    .catch(err => {
        console.error('Theme update error:', err);
    });
};

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.initAdminCalendarUI();
    }, 200);
});

// Update order status via AJAX
window.updateOrderStatus = function(orderId, status) {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    
    fetch(`/dashboard/orders/${orderId}/status`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            'Accept': 'application/json'
        },
        body: JSON.stringify({ status: status })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.showToast(data.message, 'success');
            
            // Dynamically update the select box color class
            const selectBox = document.querySelector(`select[onchange="updateOrderStatus(${orderId}, this.value)"]`);
            if (selectBox) {
                selectBox.value = data.status;
                selectBox.className = `status-select status-${data.status}`;
            }
            
            // Auto reload after 800ms so board columns and inquiry counts refresh immediately
            setTimeout(() => {
                window.location.reload();
            }, 800);
        } else {
            window.showToast(data.message || 'Failed to update status', 'error');
        }
    })
    .catch(err => {
        window.showToast('Error updating status: ' + err.message, 'error');
    });
};

// Update invoice status via AJAX
window.updateInvoiceStatus = function(invoiceId, status) {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    
    fetch(`/dashboard/invoices/${invoiceId}/status`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken
        },
        body: JSON.stringify({ status: status })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.showToast(data.message, 'success');
            const selectBox = document.querySelector(`select[onchange="updateInvoiceStatus(${invoiceId}, this.value)"]`);
            if (selectBox) {
                selectBox.value = data.status;
                selectBox.className = `status-select status-${data.status}`;
            }
        } else {
            window.showToast(data.message || 'Failed to update status', 'error');
        }
    })
    .catch(err => {
        window.showToast('Error updating status: ' + err.message, 'error');
    });
};

window.openInvoiceEditModal = function(btnElement) {
    const row = btnElement.closest('tr[data-invoice]');
    const inv = row ? JSON.parse(row.dataset.invoice) : {};

    document.getElementById('edit-invoice-id').value = inv.id || '';
    document.getElementById('edit-order-id').value = inv.order_id || '';
    document.getElementById('edit-invoice-subtotal').value = parseFloat(inv.subtotal || inv.total_amount || 0).toFixed(2);
    document.getElementById('edit-invoice-total').value = parseFloat(inv.total_amount || 0).toFixed(2);
    document.getElementById('edit-invoice-deposit').value = parseFloat(inv.deposit_amount || 0).toFixed(2);
    document.getElementById('edit-invoice-fee-label').value = inv.fee_label || '';
    document.getElementById('edit-invoice-fee-amount').value = inv.fee_amount ? parseFloat(inv.fee_amount).toFixed(2) : '';
    document.getElementById('edit-invoice-discount-label').value = inv.discount_label || '';
    document.getElementById('edit-invoice-discount-amount').value = inv.discount_amount ? parseFloat(inv.discount_amount).toFixed(2) : '';
    document.getElementById('edit-invoice-misc-label').value = inv.misc_label || '';
    document.getElementById('edit-invoice-misc-amount').value = inv.misc_amount ? parseFloat(inv.misc_amount).toFixed(2) : '';
    document.getElementById('edit-invoice-notes').value = inv.notes || '';

    document.getElementById('invoice-edit-modal').style.display = 'flex';
};

window.closeInvoiceEditModal = function() {
    document.getElementById('invoice-edit-modal').style.display = 'none';
};

window.saveInvoiceEdits = function() {
    submitInvoiceEdits(false);
};

window.saveAndSendInvoice = function() {
    submitInvoiceEdits(true);
};

function readInvoiceFormPayload() {
    return {
        subtotal: document.getElementById('edit-invoice-subtotal').value,
        total_amount: document.getElementById('edit-invoice-total').value,
        deposit_amount: document.getElementById('edit-invoice-deposit').value,
        fee_amount: document.getElementById('edit-invoice-fee-amount').value || 0,
        fee_label: document.getElementById('edit-invoice-fee-label').value,
        discount_amount: document.getElementById('edit-invoice-discount-amount').value || 0,
        discount_label: document.getElementById('edit-invoice-discount-label').value,
        misc_amount: document.getElementById('edit-invoice-misc-amount').value || 0,
        misc_label: document.getElementById('edit-invoice-misc-label').value,
        notes: document.getElementById('edit-invoice-notes').value,
    };
}

function updateInvoiceRowInPlace(inv) {
    const row = document.getElementById('invoice-row-' + inv.id);
    if (!row) return;
    row.dataset.invoice = JSON.stringify(inv);
    const amountCell = row.querySelector('.invoice-amount-cell');
    if (amountCell) amountCell.textContent = '$' + parseFloat(inv.total_amount).toFixed(2);
}

function addInvoiceRow(inv) {
    const tbody = document.getElementById('admin-invoices-tbody');
    if (!tbody) return;

    const emptyRow = document.getElementById('no-invoices-row');
    if (emptyRow) emptyRow.remove();

    const row = document.createElement('tr');
    row.id = 'invoice-row-' + inv.id;
    row.style.borderBottom = '1px solid #f0e4ea';
    row.dataset.invoice = JSON.stringify(inv);
    row.innerHTML = `
        <td style="padding:12px 8px; font-family:monospace;"></td>
        <td style="padding:12px 8px;"></td>
        <td class="invoice-amount-cell" style="padding:12px 8px; font-weight:700;"></td>
        <td style="padding:12px 8px;">
            <select class="status-select status-${inv.status}" onchange="updateInvoiceStatus(${inv.id}, this.value)">
                <option value="unpaid" ${inv.status === 'unpaid' ? 'selected' : ''}>UNPAID</option>
                <option value="deposit_paid" ${inv.status === 'deposit_paid' ? 'selected' : ''}>DEPOSIT PAID</option>
                <option value="paid_in_full" ${inv.status === 'paid_in_full' ? 'selected' : ''}>PAID IN FULL</option>
                <option value="cancelled" ${inv.status === 'cancelled' ? 'selected' : ''}>CANCELLED</option>
            </select>
        </td>
        <td style="padding:12px 8px;">
            <button class="btn btn-sm btn-outline" onclick="copyClientPayLink('${inv.invoice_number}')">Copy Link</button>
            <button class="btn btn-sm btn-outline" onclick="openInvoiceEditModal(this)">Edit</button>
            <button class="btn btn-sm btn-primary" onclick="sendInvoice('${inv.id}')">Send</button>
            <button class="btn btn-sm btn-outline" style="color:#d9534f; border-color:#d9534f;" onclick="deleteInvoice(${inv.id}, this)">Delete</button>
        </td>
    `;
    row.querySelector('td:nth-child(1)').textContent = inv.invoice_number;
    row.querySelector('td:nth-child(2)').textContent = inv.client_name;
    row.querySelector('.invoice-amount-cell').textContent = '$' + parseFloat(inv.total_amount).toFixed(2);
    tbody.prepend(row);
}

function submitInvoiceEdits(sendAfter) {
    const invoiceId = document.getElementById('edit-invoice-id').value;
    const orderId = document.getElementById('edit-order-id').value;
    const payload = readInvoiceFormPayload();
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

    if (invoiceId) {
        fetch(`/dashboard/invoices/${invoiceId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                closeInvoiceEditModal();
                if (data.invoice) updateInvoiceRowInPlace(data.invoice);
                if (sendAfter) {
                    if (orderId) {
                        window.updateOrderStatus(orderId, 'invoiced');
                    }
                    window.sendInvoice(invoiceId);
                } else if (window.showToast) {
                    window.showToast('Invoice updated & saved!', 'success');
                }
            } else {
                alert('Error updating invoice: ' + data.message);
            }
        })
        .catch(err => {
            console.error('Invoice Update Error:', err);
            alert('Failed to update invoice.');
        });
    } else {
        fetch('/dashboard/invoices', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
                'Accept': 'application/json'
            },
            body: JSON.stringify({ ...payload, order_id: orderId, mark_invoiced: sendAfter })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                closeInvoiceEditModal();
                if (data.invoice) addInvoiceRow(data.invoice);
                if (sendAfter) {
                    if (orderId) {
                        window.updateOrderStatus(orderId, 'invoiced');
                    }
                    if (data.invoice && data.invoice.id) {
                        window.sendInvoice(data.invoice.id);
                    }
                } else if (window.showToast) {
                    window.showToast('Invoice created & saved!', 'success');
                }
            } else if (data.requires_payment_setup) {
                closeInvoiceEditModal();
                alert(data.message);
                window.switchDashboardTab('tab-invoices');
            } else {
                alert('Error creating invoice: ' + data.message);
            }
        })
        .catch(err => {
            console.error('Invoice Creation Error:', err);
            alert('Failed to create invoice.');
        });
    }
}

// --- Custom Order Form Design Colors & Typography ---
window.updateLivePreviewColors = function() {
    const form = document.getElementById('order-form-style-config');
    if (!form) return;

    const modalBg = form.querySelector('input[name="colors[modal_bg]"]')?.value || '#ffffff';
    const heading = form.querySelector('input[name="colors[heading]"]')?.value || '#e67399';
    const text = form.querySelector('input[name="colors[text]"]')?.value || '#4a2133';
    const accent = form.querySelector('input[name="colors[accent]"]')?.value || '#e67399';
    const btnBg = form.querySelector('input[name="colors[btn_bg]"]')?.value || '#e67399';
    const btnText = form.querySelector('input[name="colors[btn_text]"]')?.value || '#ffffff';

    let styleBlock = document.getElementById('phone-preview-style-overrides');
    if (!styleBlock) {
        styleBlock = document.createElement('style');
        styleBlock.id = 'phone-preview-style-overrides';
        document.head.appendChild(styleBlock);
    }

    styleBlock.innerHTML = `
        /* Live Phone Preview Custom Styling Overrides */
        .phone-screen-viewport {
            background-color: ${modalBg} !important;
        }
        .phone-screen-viewport h2, 
        .phone-screen-viewport h3, 
        .phone-screen-viewport h5, 
        .phone-screen-viewport strong:not(.preview-price),
        .phone-screen-viewport span.template-tile-icon {
            color: ${heading} !important;
        }
        .phone-screen-viewport p, 
        .phone-screen-viewport span:not(.preview-price):not(.template-tile-icon), 
        .phone-screen-viewport label {
            color: ${text} !important;
        }
        .phone-screen-viewport .btn-primary, 
        .phone-screen-viewport button,
        .phone-screen-viewport .advance-btn {
            background-color: ${btnBg} !important;
            border-color: ${btnBg} !important;
            color: ${btnText} !important;
        }
        .phone-screen-viewport .preview-product-tile,
        .phone-screen-viewport .preview-chip {
            border-color: ${accent}33 !important;
        }
        .phone-screen-viewport .preview-product-tile:hover,
        .phone-screen-viewport .preview-chip:hover {
            border-color: ${accent} !important;
        }
        /* Style active/selected item mockups */
        .phone-screen-viewport .preview-price {
            color: ${accent} !important;
        }
    `;
};

window.updateLivePreviewFont = function(fontName) {
    let fontLink = document.getElementById('phone-preview-font-link');
    let fontStyle = document.getElementById('phone-preview-font-style');
    
    if (fontName === 'default') {
        if (fontLink) fontLink.remove();
        if (fontStyle) fontStyle.remove();
        const viewport = document.querySelector('.phone-screen-viewport');
        if (viewport) viewport.style.fontFamily = "'Outfit', sans-serif";
        return;
    }

    if (!fontLink) {
        fontLink = document.createElement('link');
        fontLink.id = 'phone-preview-font-link';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);
    }

    const fontUrlName = fontName.replace(/ /g, '+');
    fontLink.href = `https://fonts.googleapis.com/css2?family=${fontUrlName}:wght@400;500;600;700;800&display=swap`;

    if (!fontStyle) {
        fontStyle = document.createElement('style');
        fontStyle.id = 'phone-preview-font-style';
        document.head.appendChild(fontStyle);
    }
    fontStyle.innerHTML = `
        .phone-screen-viewport,
        .phone-screen-viewport *,
        .phone-screen-viewport h2,
        .phone-screen-viewport h3,
        .phone-screen-viewport h5,
        .phone-screen-viewport strong,
        .phone-screen-viewport p,
        .phone-screen-viewport span,
        .phone-screen-viewport label,
        .phone-screen-viewport input,
        .phone-screen-viewport select,
        .phone-screen-viewport textarea {
            font-family: '${fontName}', sans-serif !important;
        }
    `;
};

window.saveOrderFormDesign = function(e) {
    if (e) e.preventDefault();
    const form = document.getElementById('order-form-style-config');
    if (!form) return;
    const formData = new FormData(form);
    const status = document.getElementById('form-design-save-status');

    fetch('/dashboard/form-builder/design', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Accept': 'application/json'
        },
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            window.showToast('Order form design styling saved live!', 'success');
            if (status) {
                status.style.display = 'inline';
                setTimeout(() => { status.style.display = 'none'; }, 3000);
            }
            // Sync storefront previews
            window.updateLivePreviewColors();
            const fontSelect = document.getElementById('form_font_family');
            if (fontSelect) window.updateLivePreviewFont(fontSelect.value);
        } else {
            window.showToast(data.message || 'Failed to save form design.', 'error');
        }
    })
    .catch(err => {
        window.showToast('Error saving design: ' + err.message, 'error');
    });
};
