document.addEventListener('DOMContentLoaded', function () {
    var csrfMeta = document.querySelector('meta[name="csrf-token"]');
    var csrfToken = csrfMeta ? csrfMeta.getAttribute('content') : '';

    var PH_BARANGAY_PRESETS = {
        'calamba city': ['Brgy. Poblacion 1', 'Brgy. San Isidro', 'Brgy. Real', 'Brgy. Crossing', 'Brgy. Halang', 'Brgy. Canlubang', 'Brgy. Parian'],
        'santa rosa city': ['Brgy. Balibago', 'Brgy. Tagapo', 'Brgy. Dita', 'Brgy. Macabling', 'Brgy. Don Jose', 'Brgy. Pulong Santa Cruz'],
        'san pedro city': ['Brgy. Nueva', 'Brgy. San Antonio', 'Brgy. Landayan', 'Brgy. Pacita 1', 'Brgy. United Bayanihan'],
        'biñan city': ['Brgy. Poblacion', 'Brgy. Canlalay', 'Brgy. San Antonio', 'Brgy. Platero', 'Brgy. Santo Niño'],
        'cabuyao city': ['Brgy. Sala', 'Brgy. Banay-Banay', 'Brgy. Mamatid', 'Brgy. Pulo', 'Brgy. Niugan'],
        'quezon city': ['Brgy. Commonwealth', 'Brgy. Batasan Hills', 'Brgy. Holy Spirit', 'Brgy. Diliman', 'Brgy. Kamuning', 'Brgy. Bagong Pag-asa'],
        'manila city': ['Brgy. 659 (Ermita)', 'Brgy. 719 (Malate)', 'Brgy. 306 (Quiapo)', 'Brgy. 400 (Sampaloc)'],
        'makati city': ['Brgy. Poblacion', 'Brgy. Bel-Air', 'Brgy. Guadalupe Nuevo', 'Brgy. Bangkal', 'Brgy. San Antonio'],
        'cebu city': ['Brgy. Lahug', 'Brgy. Mabolo', 'Brgy. Guadalupe', 'Brgy. Talamban', 'Brgy. Apas'],
        'davao city': ['Brgy. Buhangin', 'Brgy. Talomo', 'Brgy. Matina Crossing', 'Brgy. Poblacion District', 'Brgy. Toril'],
        'san fernando city': ['Brgy. Dolores', 'Brgy. San Agustin', 'Brgy. Sindalan', 'Brgy. Del Pilar'],
        'antipolo city': ['Brgy. San Roque', 'Brgy. Dela Paz', 'Brgy. Cupang', 'Brgy. Mayamot', 'Brgy. Dalig'],
        'bacoor city': ['Brgy. Molino III', 'Brgy. Talaba', 'Brgy. Zapote', 'Brgy. Panapaan'],
        'dasmariñas city': ['Brgy. Salitran', 'Brgy. Paliparan', 'Brgy. Burol', 'Brgy. Zone I'],
        'iloilo city': ['Brgy. Jaro', 'Brgy. Mandurriao', 'Brgy. Molo', 'Brgy. La Paz']
    };

    // =========================================================================
    // 1. Light / Dark Theme, Privacy Shield & Mobile Sidebar Controls
    // =========================================================================
    var themeBtn = document.querySelector('[data-theme-toggle]');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            var next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            try {
                localStorage.setItem('blotter-theme', next);
            } catch (e) {}
        });
    }

    var privacyBtn = document.querySelector('[data-privacy-toggle]');
    var privacyLabel = document.querySelector('[data-privacy-label]');

    function syncPrivacyBtnUI() {
        if (!privacyBtn) return;
        var isOn = document.documentElement.getAttribute('data-privacy-mask') === 'on';
        privacyBtn.classList.toggle('is-active', isOn);
        privacyBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        if (privacyLabel) {
            privacyLabel.textContent = isOn ? 'PII Masked' : 'Privacy Shield';
        }
    }

    if (privacyBtn) {
        syncPrivacyBtnUI();
        privacyBtn.addEventListener('click', function () {
            var isOn = document.documentElement.getAttribute('data-privacy-mask') === 'on';
            if (isOn) {
                document.documentElement.removeAttribute('data-privacy-mask');
                try { localStorage.setItem('blotter-privacy-mask', 'off'); } catch (e) {}
            } else {
                document.documentElement.setAttribute('data-privacy-mask', 'on');
                try { localStorage.setItem('blotter-privacy-mask', 'on'); } catch (e) {}
            }
            syncPrivacyBtnUI();
        });
    }

    // Mobile Sidebar Drawer
    var sidebar = document.getElementById('civicSidebar');
    var sidebarScrim = document.getElementById('sidebarScrim');

    function openSidebar() {
        if (!sidebar) return;
        sidebar.classList.add('is-open');
        if (sidebarScrim) sidebarScrim.hidden = false;
    }

    function closeSidebar() {
        if (!sidebar) return;
        sidebar.classList.remove('is-open');
        if (sidebarScrim) sidebarScrim.hidden = true;
    }

    document.querySelectorAll('[data-open-sidebar]').forEach(function (btn) {
        btn.addEventListener('click', openSidebar);
    });
    document.querySelectorAll('[data-close-sidebar]').forEach(function (btn) {
        btn.addEventListener('click', closeSidebar);
    });
    if (sidebarScrim) {
        sidebarScrim.addEventListener('click', closeSidebar);
    }

    // Password Eye Toggle & Local Dev Demo Fill Helper
    document.querySelectorAll('[data-toggle-password]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var targetId = btn.getAttribute('data-toggle-password');
            var input = document.getElementById(targetId);
            if (!input) return;
            input.type = input.type === 'password' ? 'text' : 'password';
        });
    });

    document.querySelectorAll('[data-fill-demo]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var emailEl = document.getElementById('email');
            var passEl = document.getElementById('password');
            if (emailEl) emailEl.value = btn.getAttribute('data-fill-demo') || '';
            if (passEl) passEl.value = btn.getAttribute('data-fill-pass') || '';
            if (emailEl) emailEl.focus();
        });
    });

    // =========================================================================
    // 2. Toast Notifications & Dismissible Blade Flash Banners
    // =========================================================================
    var toastStack = document.getElementById('toastStack');

    function showToast(message, variant) {
        if (!toastStack || !message) {
            return;
        }
        var toast = document.createElement('div');
        toast.className = 'toast-item toast-item--' + (variant || 'success');
        toast.setAttribute('role', 'status');

        var text = document.createElement('span');
        text.textContent = message;

        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'toast-close';
        closeBtn.setAttribute('aria-label', 'Dismiss notification');
        closeBtn.innerHTML = '&times;';
        closeBtn.addEventListener('click', function () {
            toast.remove();
        });

        toast.appendChild(text);
        toast.appendChild(closeBtn);
        toastStack.appendChild(toast);

        window.setTimeout(function () {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 4200);
    }

    document.querySelectorAll('[data-dismiss-alert]').forEach(function (button) {
        button.addEventListener('click', function () {
            var alert = button.closest('[data-flash-alert]');
            if (alert) {
                alert.remove();
            }
        });
    });

    // =========================================================================
    // 3. Conditional "Other" Incident Type Textbox Enhancer
    // =========================================================================
    function syncOtherIncidentType(selectEl, shouldFocus) {
        if (!selectEl) return;
        var formScope = selectEl.closest('form') || document;
        var wrapper = formScope.querySelector('[data-other-type-wrapper]');
        var otherInput = formScope.querySelector('[data-other-type-input]');

        if (!wrapper) return;

        var isOther = selectEl.value === 'Other';
        wrapper.hidden = !isOther;

        if (isOther && shouldFocus && otherInput) {
            otherInput.focus();
        }
    }

    document.querySelectorAll('[data-incident-type-select]').forEach(function (selectEl) {
        selectEl.addEventListener('change', function () {
            syncOtherIncidentType(selectEl, true);
        });
        syncOtherIncidentType(selectEl, false);
    });

    // =========================================================================
    // 4. Interactive 4-Step Philippine Location Builder
    // =========================================================================
    function initLocationBuilder(builder) {
        var munInput = builder.querySelector('[data-loc-municipality]');
        var brgyInput = builder.querySelector('[data-loc-barangay]');
        var purokInput = builder.querySelector('[data-loc-purok]');
        var sitioInput = builder.querySelector('[data-loc-sitio]');
        var brgyDatalist = builder.querySelector('[data-barangay-datalist]');
        var previewEl = builder.querySelector('[data-location-preview]');

        function refreshBarangayPresets() {
            if (!munInput || !brgyDatalist) return;
            var key = munInput.value.trim().toLowerCase();
            var list = PH_BARANGAY_PRESETS[key] || [];
            brgyDatalist.innerHTML = '';
            list.forEach(function (name) {
                var opt = document.createElement('option');
                opt.value = name;
                brgyDatalist.appendChild(opt);
            });
        }

        function refreshLocationState() {
            var steps = [
                { num: '1', val: munInput ? munInput.value.trim() : '' },
                { num: '2', val: brgyInput ? brgyInput.value.trim() : '' },
                { num: '3', val: purokInput ? purokInput.value.trim() : '' },
                { num: '4', val: sitioInput ? sitioInput.value.trim() : '' }
            ];

            steps.forEach(function (step) {
                var pill = builder.querySelector('[data-loc-pill="' + step.num + '"]');
                if (!pill) return;
                var numBadge = pill.querySelector('.loc-pill-num');
                if (step.val !== '') {
                    pill.classList.add('is-done');
                    if (numBadge) numBadge.textContent = '✓';
                } else {
                    pill.classList.remove('is-done');
                    if (numBadge) numBadge.textContent = step.num;
                }
            });

            if (previewEl) {
                var ordered = [
                    sitioInput ? sitioInput.value.trim() : '',
                    purokInput ? purokInput.value.trim() : '',
                    brgyInput ? brgyInput.value.trim() : '',
                    munInput ? munInput.value.trim() : ''
                ].filter(function (part) {
                    return part !== '';
                });

                previewEl.textContent = ordered.length > 0
                    ? ordered.join(', ')
                    : 'Enter Municipality / City, Barangay, Purok, and Sitio above...';
            }
        }

        [munInput, brgyInput, purokInput, sitioInput].forEach(function (input) {
            if (!input) return;
            input.addEventListener('input', function () {
                if (input === munInput) refreshBarangayPresets();
                refreshLocationState();
            });
        });

        builder._refreshLocation = function () {
            refreshBarangayPresets();
            refreshLocationState();
        };

        builder._refreshLocation();
    }

    document.querySelectorAll('[data-location-builder]').forEach(initLocationBuilder);

    // =========================================================================
    // 5. Auto-Suggest Case #, Live Narrative Counter, Print & Error Clearing
    // =========================================================================
    document.querySelectorAll('[data-suggest-case]').forEach(function (button) {
        button.addEventListener('click', function () {
            var suggested = button.getAttribute('data-suggest-case');
            var targetId = button.getAttribute('data-target-input') || 'case_number';
            var input = document.getElementById(targetId);
            if (input && suggested) {
                input.value = suggested;
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.focus();
            }
        });
    });

    function initCharCounter(counter) {
        var fieldId = counter.getAttribute('data-char-counter');
        var minLength = parseInt(counter.getAttribute('data-min-length') || '10', 10);
        var field = document.getElementById(fieldId);
        if (!field) return;

        function updateCounter() {
            var trimmedLen = field.value.trim().length;
            if (trimmedLen >= minLength) {
                counter.textContent = trimmedLen + ' characters (meets ' + minLength + '-char min)';
                counter.classList.add('is-valid');
            } else {
                counter.textContent = trimmedLen + ' / ' + minLength + ' min characters';
                counter.classList.remove('is-valid');
            }
        }

        field.addEventListener('input', updateCounter);
        counter._update = updateCounter;
        updateCounter();
    }

    document.querySelectorAll('[data-char-counter]').forEach(initCharCounter);

    document.querySelectorAll('[data-print-sheet]').forEach(function (button) {
        button.addEventListener('click', function () {
            window.print();
        });
    });

    var firstInvalid = document.querySelector('.form-control.is-invalid');
    if (firstInvalid && typeof firstInvalid.focus === 'function') {
        firstInvalid.focus({ preventScroll: false });
    }

    document.querySelectorAll('.form-control').forEach(function (field) {
        function clearOwnError() {
            if (!field.classList.contains('is-invalid')) return;
            field.classList.remove('is-invalid');
            field.setAttribute('aria-invalid', 'false');
            var formScope = field.closest('form') || document;
            var errEl = formScope.querySelector('[data-error-for="' + field.name + '"]');
            if (errEl) {
                errEl.textContent = '';
                errEl.hidden = true;
            }
        }
        field.addEventListener('input', clearOwnError);
        field.addEventListener('change', clearOwnError);
    });

    document.querySelectorAll('form[data-prevent-double-submit]').forEach(function (form) {
        form.addEventListener('submit', function () {
            var submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.classList.add('is-submitting');
                submitBtn.setAttribute('aria-busy', 'true');
            }
        });
    });

    // =========================================================================
    // 6. Accessible Focus-Trapped Delete Confirmation Modal (Single & Bulk)
    // =========================================================================
    var deleteModal = document.getElementById('deleteConfirmModal');
    var deleteDesc = document.getElementById('deleteModalDescription');
    var deletePill = document.getElementById('deleteModalCasePill');
    var deleteCancelBtn = deleteModal ? deleteModal.querySelector('[data-modal-cancel]') : null;
    var deleteConfirmBtn = deleteModal ? deleteModal.querySelector('[data-modal-confirm]') : null;
    var pendingDeleteCallback = null;
    var lastFocusedBeforeModal = null;

    function openDeleteModal(options) {
        if (!deleteModal) {
            if (typeof options.onConfirm === 'function') options.onConfirm();
            return;
        }

        pendingDeleteCallback = options.onConfirm || null;
        lastFocusedBeforeModal = document.activeElement;

        if (deletePill) {
            if (options.pillText) {
                deletePill.textContent = options.pillText;
                deletePill.hidden = false;
            } else {
                deletePill.hidden = true;
            }
        }

        if (deleteDesc) {
            deleteDesc.textContent = options.description || 'Are you sure you want to permanently delete this record? This action cannot be undone.';
        }

        deleteModal.hidden = false;
        deleteModal.setAttribute('aria-hidden', 'false');
        if (deleteCancelBtn) deleteCancelBtn.focus();
    }

    function closeDeleteModal() {
        if (!deleteModal) return;
        deleteModal.hidden = true;
        deleteModal.setAttribute('aria-hidden', 'true');
        pendingDeleteCallback = null;
        if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
            lastFocusedBeforeModal.focus();
        }
    }

    if (deleteCancelBtn) deleteCancelBtn.addEventListener('click', closeDeleteModal);
    if (deleteConfirmBtn) {
        deleteConfirmBtn.addEventListener('click', function () {
            var cb = pendingDeleteCallback;
            closeDeleteModal();
            if (typeof cb === 'function') cb();
        });
    }
    if (deleteModal) {
        deleteModal.addEventListener('click', function (event) {
            if (event.target === deleteModal) closeDeleteModal();
        });
    }

    function bindClassicDeleteForms(scope) {
        (scope || document).querySelectorAll('form[data-confirm-delete]').forEach(function (form) {
            if (form.dataset.deleteBound === 'true') return;
            form.dataset.deleteBound = 'true';

            form.addEventListener('submit', function (event) {
                if (form.dataset.confirmed === 'true') return;
                event.preventDefault();

                var caseNumber = form.getAttribute('data-case-number') || 'this record';
                var complainant = form.getAttribute('data-complainant') || '';
                var isRealtime = form.getAttribute('data-realtime-delete') === 'true' && Boolean(document.getElementById('dashboardApp'));

                openDeleteModal({
                    pillText: complainant ? caseNumber + ' — ' + complainant : caseNumber,
                    description: complainant
                        ? 'Are you sure you want to permanently delete Case ' + caseNumber + ' filed by ' + complainant + '? This Administrator action will be logged.'
                        : 'Are you sure you want to permanently delete Case ' + caseNumber + '? This action cannot be undone.',
                    onConfirm: function () {
                        if (isRealtime && window._blotterRealtimeDelete) {
                            window._blotterRealtimeDelete(form.getAttribute('action'));
                        } else {
                            form.dataset.confirmed = 'true';
                            form.submit();
                        }
                    }
                });
            });
        });
    }

    bindClassicDeleteForms(document);

    // =========================================================================
    // 7. Real-Time Dashboard Engine (AJAX CRUD, Drawers, Bulk, Live Sync)
    // =========================================================================
    var appRoot = document.getElementById('dashboardApp');
    if (!appRoot) {
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                if (deleteModal && !deleteModal.hidden) closeDeleteModal();
                closeSidebar();
            }
        });
        return;
    }

    var liveUrl = appRoot.getAttribute('data-live-url');
    var bulkUrl = appRoot.getAttribute('data-bulk-url');
    var exportBaseUrl = appRoot.getAttribute('data-export-url');
    var indexBaseUrl = appRoot.getAttribute('data-index-url');
    var currentSyncVersion = appRoot.getAttribute('data-sync-version') || '';
    var currentSuggestedCase = appRoot.getAttribute('data-suggested-case') || '';

    var recordsContainer = document.getElementById('liveRecordsContainer');
    var filterForm = document.getElementById('dashboardFilterForm');
    var searchInput = document.getElementById('search');
    var statusSelect = document.getElementById('status');
    var prioritySelect = document.getElementById('priorityFilter');
    var sortSelect = document.getElementById('sort');
    var resetBtn = document.getElementById('resetFilterBtn');
    var exportBtn = document.getElementById('exportCsvBtn');
    var metaTextEl = document.getElementById('recordsMetaText');
    var syncTimestampEl = document.getElementById('liveSyncTimestamp');

    var bulkBar = document.getElementById('bulkActionBar');
    var bulkCountEl = document.getElementById('bulkSelectedCount');
    var bulkStatusSelect = document.getElementById('bulkStatusSelect');
    var bulkApplyStatusBtn = document.getElementById('bulkApplyStatusBtn');
    var bulkDeleteBtn = document.getElementById('bulkDeleteBtn');
    var bulkClearBtn = document.getElementById('bulkClearBtn');

    var formDrawer = document.getElementById('blotterFormDrawer');
    var viewDrawer = document.getElementById('blotterViewDrawer');
    var realtimeForm = document.getElementById('realtimeBlotterForm');
    var drawerMethodInput = document.getElementById('drawerMethodInput');
    var formDrawerTitle = document.getElementById('formDrawerTitle');
    var formDrawerEyebrow = document.getElementById('formDrawerEyebrow');
    var drawerSubmitBtn = document.getElementById('drawerSubmitBtn');
    var drawerErrorBanner = formDrawer ? formDrawer.querySelector('[data-drawer-error-banner]') : null;
    var drawerErrorSummary = formDrawer ? formDrawer.querySelector('[data-drawer-error-summary]') : null;

    var liveSyncBtn = document.querySelector('[data-live-sync-toggle]');
    var liveSyncLabel = document.querySelector('[data-live-sync-label]');
    var isLiveSyncEnabled = true;
    var activePage = parseInt(new URLSearchParams(window.location.search).get('page') || '1', 10) || 1;
    var selectedIds = new Set();
    var currentViewRecordUrl = null;
    var searchDebounceTimer = null;
    var isFetchingLive = false;

    function handleAuthHttpFailure(response) {
        if (response.status === 401 || response.status === 419) {
            window.location.href = '/login';
            return true;
        }
        return false;
    }

    var syncChannel = typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel('barangay-blotter-sync')
        : null;

    function broadcastMutation(reason) {
        if (syncChannel) {
            syncChannel.postMessage({ type: 'mutated', reason: reason || 'update', at: Date.now() });
        }
    }

    if (syncChannel) {
        syncChannel.addEventListener('message', function (event) {
            if (event.data && event.data.type === 'mutated') {
                fetchLiveSnapshot({ silent: true, showSyncToast: true });
            }
        });
    }

    function getFilterQueryParams(includePage) {
        var params = new URLSearchParams();
        var s = searchInput ? searchInput.value.trim() : '';
        var st = statusSelect ? statusSelect.value : '';
        var pr = prioritySelect ? prioritySelect.value : '';
        var so = sortSelect ? sortSelect.value : 'newest';

        if (s !== '') params.set('search', s);
        if (st !== '') params.set('status', st);
        if (pr !== '') params.set('priority', pr);
        if (so && so !== 'newest') params.set('sort', so);
        if (includePage && activePage > 1) params.set('page', String(activePage));
        return params;
    }

    function syncBrowserUrlAndLinks() {
        var params = getFilterQueryParams(true);
        var qs = params.toString();
        var nextUrl = qs ? indexBaseUrl + '?' + qs : indexBaseUrl;
        window.history.replaceState({}, '', nextUrl);

        if (exportBtn && exportBaseUrl) {
            var eqs = getFilterQueryParams(false).toString();
            exportBtn.setAttribute('href', eqs ? exportBaseUrl + '?' + eqs : exportBaseUrl);
        }

        var st = statusSelect ? statusSelect.value : '';
        var pr = prioritySelect ? prioritySelect.value : '';
        var s = searchInput ? searchInput.value.trim() : '';
        var so = sortSelect ? sortSelect.value : 'newest';
        var hasFilters = s !== '' || st !== '' || pr !== '' || so !== 'newest';

        if (resetBtn) resetBtn.hidden = !hasFilters;

        document.querySelectorAll('[data-stat-filter]').forEach(function (cell) {
            var target = cell.getAttribute('data-stat-filter');
            var active = (target === 'all' && st === '' && s === '' && pr === '')
                || (target !== 'all' && st === target);
            cell.classList.toggle('is-selected', active);
        });

        document.querySelectorAll('[data-status-chip]').forEach(function (tab) {
            var target = tab.getAttribute('data-status-chip') || '';
            tab.classList.toggle('is-active', st === target);
        });

        document.querySelectorAll('[data-priority-tile]').forEach(function (seg) {
            var target = seg.getAttribute('data-priority-tile') || '';
            seg.classList.toggle('is-active', pr === target);
        });
    }

    function applyLivePayload(payload) {
        if (!payload || !payload.changed) return;

        currentSyncVersion = payload.sync_version || currentSyncVersion;
        if (payload.suggested_case_number) {
            currentSuggestedCase = payload.suggested_case_number;
            appRoot.setAttribute('data-suggested-case', currentSuggestedCase);
            var drawerSuggestBtn = formDrawer ? formDrawer.querySelector('[data-suggest-case]') : null;
            if (drawerSuggestBtn) {
                drawerSuggestBtn.setAttribute('data-suggest-case', currentSuggestedCase);
                drawerSuggestBtn.textContent = 'Use ' + currentSuggestedCase;
            }
        }

        if (payload.summary) {
            var totalEl = document.querySelector('[data-stat-value="total"]');
            var activeEl = document.querySelector('[data-stat-value="active"]');
            var settledEl = document.querySelector('[data-stat-value="settled"]');
            var activePctEl = document.querySelector('[data-stat-pct="active"]');
            var settledPctEl = document.querySelector('[data-stat-pct="settled"]');
            var activeBar = document.querySelector('[data-stat-bar="active"]');
            var settledBar = document.querySelector('[data-stat-bar="settled"]');

            if (totalEl) totalEl.textContent = String(payload.summary.total);
            if (activeEl) activeEl.textContent = String(payload.summary.active);
            if (settledEl) settledEl.textContent = String(payload.summary.settled);
            if (activePctEl) activePctEl.textContent = payload.summary.activePct + '%';
            if (settledPctEl) settledPctEl.textContent = payload.summary.settledPct + '%';
            if (activeBar) activeBar.style.width = payload.summary.activePct + '%';
            if (settledBar) settledBar.style.width = payload.summary.settledPct + '%';

            var allChipCount = document.querySelector('[data-chip-count="all"]');
            if (allChipCount) allChipCount.textContent = String(payload.summary.total);
        }

        if (payload.status_counts) {
            Object.keys(payload.status_counts).forEach(function (statusKey) {
                var badge = document.querySelector('[data-chip-count="' + statusKey + '"]');
                if (badge) badge.textContent = String(payload.status_counts[statusKey]);
            });
        }

        if (payload.category_counts) {
            Object.keys(payload.category_counts).forEach(function (catKey) {
                var row = document.querySelector('[data-category-bar="' + catKey + '"]');
                if (!row) return;
                var info = payload.category_counts[catKey];
                var countEl = row.querySelector('[data-category-count]');
                var fillEl = row.querySelector('[data-category-fill]');
                if (countEl) countEl.textContent = String(info.count);
                if (fillEl) fillEl.style.width = info.pct + '%';
            });
        }

        if (payload.priority_counts) {
            Object.keys(payload.priority_counts).forEach(function (pKey) {
                var info = payload.priority_counts[pKey];
                var countEl = document.querySelector('[data-priority-count="' + pKey + '"]');
                if (countEl) countEl.textContent = String(info.count);
            });
        }

        if (recordsContainer && typeof payload.html_records === 'string') {
            recordsContainer.innerHTML = payload.html_records;
            bindDynamicRecordControls();
        }

        if (metaTextEl && payload.meta_text) {
            metaTextEl.textContent = payload.meta_text;
        }

        if (syncTimestampEl) {
            var nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            syncTimestampEl.textContent = 'Synced ' + nowStr;
        }

        syncBrowserUrlAndLinks();
        refreshBulkBarUI();
    }

    async function fetchLiveSnapshot(options) {
        options = options || {};
        if (isFetchingLive && options.ifVersionOnly) return;

        isFetchingLive = true;
        if (!options.silent && recordsContainer) recordsContainer.classList.add('is-loading');

        try {
            var params = getFilterQueryParams(true);
            if (options.ifVersionOnly && currentSyncVersion) {
                params.set('if_version', currentSyncVersion);
            }

            var response = await fetch(liveUrl + '?' + params.toString(), {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (handleAuthHttpFailure(response)) return;
            if (!response.ok) throw new Error('Live sync request failed (' + response.status + ')');

            var payload = await response.json();
            if (payload.changed) {
                applyLivePayload(payload);
                if (options.showSyncToast) {
                    showToast('Ledger synchronized in real time.', 'info');
                }
            }
        } catch (err) {
            if (!options.silent) showToast('Could not refresh live records.', 'danger');
        } finally {
            isFetchingLive = false;
            if (recordsContainer) recordsContainer.classList.remove('is-loading');
        }
    }

    window.setInterval(function () {
        if (!isLiveSyncEnabled || document.hidden) return;
        fetchLiveSnapshot({ silent: true, ifVersionOnly: true, showSyncToast: true });
    }, 3000);

    if (liveSyncBtn) {
        liveSyncBtn.addEventListener('click', function () {
            isLiveSyncEnabled = !isLiveSyncEnabled;
            liveSyncBtn.classList.toggle('is-paused', !isLiveSyncEnabled);
            liveSyncBtn.setAttribute('aria-pressed', isLiveSyncEnabled ? 'true' : 'false');
            if (liveSyncLabel) liveSyncLabel.textContent = isLiveSyncEnabled ? 'Live Sync' : 'Paused';
            if (isLiveSyncEnabled) {
                fetchLiveSnapshot({ silent: true });
                showToast('Real-time auto-sync resumed.', 'info');
            } else {
                showToast('Real-time auto-sync paused.', 'info');
            }
        });
    }

    if (filterForm) {
        filterForm.addEventListener('submit', function (event) {
            event.preventDefault();
            activePage = 1;
            fetchLiveSnapshot();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            window.clearTimeout(searchDebounceTimer);
            searchDebounceTimer = window.setTimeout(function () {
                activePage = 1;
                fetchLiveSnapshot();
            }, 220);
        });
    }

    [statusSelect, prioritySelect, sortSelect].forEach(function (sel) {
        if (!sel) return;
        sel.addEventListener('change', function () {
            activePage = 1;
            fetchLiveSnapshot();
        });
    });

    document.querySelectorAll('[data-stat-filter]').forEach(function (cell) {
        cell.addEventListener('click', function (event) {
            event.preventDefault();
            var target = cell.getAttribute('data-stat-filter');
            if (target === 'all') {
                if (searchInput) searchInput.value = '';
                if (statusSelect) statusSelect.value = '';
                if (prioritySelect) prioritySelect.value = '';
                if (sortSelect) sortSelect.value = 'newest';
            } else if (statusSelect) {
                statusSelect.value = target;
            }
            activePage = 1;
            fetchLiveSnapshot();
        });
    });

    document.querySelectorAll('[data-status-chip]').forEach(function (tab) {
        tab.addEventListener('click', function (event) {
            event.preventDefault();
            if (statusSelect) statusSelect.value = tab.getAttribute('data-status-chip') || '';
            activePage = 1;
            fetchLiveSnapshot();
        });
    });

    document.querySelectorAll('[data-priority-tile]').forEach(function (seg) {
        seg.addEventListener('click', function () {
            var target = seg.getAttribute('data-priority-tile') || '';
            if (prioritySelect) prioritySelect.value = prioritySelect.value === target ? '' : target;
            activePage = 1;
            fetchLiveSnapshot();
        });
    });

    function resetAllFilters() {
        if (searchInput) searchInput.value = '';
        if (statusSelect) statusSelect.value = '';
        if (prioritySelect) prioritySelect.value = '';
        if (sortSelect) sortSelect.value = 'newest';
        activePage = 1;
        selectedIds.clear();
        fetchLiveSnapshot();
    }

    function refreshBulkBarUI() {
        var visibleIds = new Set();
        document.querySelectorAll('[data-row-select]').forEach(function (cb) {
            visibleIds.add(cb.value);
            var checked = selectedIds.has(cb.value);
            cb.checked = checked;
            var row = cb.closest('tr');
            if (row) row.classList.toggle('is-row-selected', checked);
        });

        Array.from(selectedIds).forEach(function (id) {
            if (!visibleIds.has(id)) selectedIds.delete(id);
        });

        var selectAll = document.querySelector('[data-select-all]');
        if (selectAll) {
            selectAll.checked = visibleIds.size > 0 && selectedIds.size === visibleIds.size;
            selectAll.indeterminate = selectedIds.size > 0 && selectedIds.size < visibleIds.size;
        }

        if (bulkBar && bulkCountEl) {
            bulkCountEl.textContent = String(selectedIds.size);
            bulkBar.hidden = selectedIds.size === 0;
        }
    }

    async function runBulkRequest(action, statusValue) {
        var ids = Array.from(selectedIds).map(function (id) { return parseInt(id, 10); });
        if (ids.length === 0) return;

        try {
            var body = { action: action, ids: ids };
            if (action === 'status') body.resolution_status = statusValue;

            var qs = getFilterQueryParams(true).toString();
            var url = qs ? bulkUrl + '?' + qs : bulkUrl;

            var response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(body)
            });

            if (handleAuthHttpFailure(response)) return;
            var data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Bulk action failed.');

            selectedIds.clear();
            if (data.live) applyLivePayload(data.live);
            else await fetchLiveSnapshot();

            broadcastMutation('bulk-' + action);
            showToast(data.message || 'Bulk action completed.', 'success');
        } catch (err) {
            showToast(err.message || 'Bulk action denied or failed.', 'danger');
        }
    }

    if (bulkApplyStatusBtn) {
        bulkApplyStatusBtn.addEventListener('click', function () {
            runBulkRequest('status', bulkStatusSelect ? bulkStatusSelect.value : 'Settled');
        });
    }

    if (bulkDeleteBtn) {
        bulkDeleteBtn.addEventListener('click', function () {
            var count = selectedIds.size;
            if (count === 0) return;
            openDeleteModal({
                pillText: count + ' Selected Blotter ' + (count === 1 ? 'Record' : 'Records'),
                description: 'Permanently delete ' + count + ' selected blotter records from MySQL? This Administrator action will be logged to the audit trail.',
                onConfirm: function () { runBulkRequest('delete'); }
            });
        });
    }

    if (bulkClearBtn) {
        bulkClearBtn.addEventListener('click', function () {
            selectedIds.clear();
            refreshBulkBarUI();
        });
    }

    window._blotterRealtimeDelete = async function (deleteUrl) {
        try {
            var qs = getFilterQueryParams(true).toString();
            var url = qs ? deleteUrl + '?' + qs : deleteUrl;

            var response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (handleAuthHttpFailure(response)) return;
            var data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Delete failed.');

            selectedIds.clear();
            if (data.live) applyLivePayload(data.live);
            else await fetchLiveSnapshot();

            broadcastMutation('delete');
            showToast(data.message || 'Record permanently deleted.', 'success');
        } catch (err) {
            showToast(err.message || 'Unable to delete record.', 'danger');
        }
    };

    function openDrawer(drawerEl) {
        if (!drawerEl) return;
        drawerEl.hidden = false;
        drawerEl.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer(drawerEl) {
        if (!drawerEl) return;
        drawerEl.hidden = true;
        drawerEl.setAttribute('aria-hidden', 'true');
        if ((!formDrawer || formDrawer.hidden) && (!viewDrawer || viewDrawer.hidden)) {
            document.body.style.overflow = '';
        }
    }

    document.querySelectorAll('[data-close-drawer]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            closeDrawer(document.getElementById(btn.getAttribute('data-close-drawer')));
        });
    });

    [formDrawer, viewDrawer].forEach(function (drawerEl) {
        if (!drawerEl) return;
        drawerEl.addEventListener('click', function (event) {
            if (event.target === drawerEl) closeDrawer(drawerEl);
        });
    });

    function clearDrawerValidationErrors() {
        if (!formDrawer) return;
        if (drawerErrorBanner) drawerErrorBanner.hidden = true;
        formDrawer.querySelectorAll('.form-control.is-invalid').forEach(function (el) {
            el.classList.remove('is-invalid');
            el.setAttribute('aria-invalid', 'false');
        });
        formDrawer.querySelectorAll('[data-error-for]').forEach(function (el) {
            el.textContent = '';
            el.hidden = true;
        });
    }

    function renderDrawerValidationErrors(errors) {
        if (!formDrawer || !errors) return;
        clearDrawerValidationErrors();

        var keys = Object.keys(errors);
        if (drawerErrorBanner && drawerErrorSummary) {
            drawerErrorSummary.textContent = keys.length + ' field(s) require attention before saving.';
            drawerErrorBanner.hidden = false;
        }

        var firstField = null;
        keys.forEach(function (fieldName) {
            var field = document.getElementById('drawer_' + fieldName);
            var errEl = formDrawer.querySelector('[data-error-for="' + fieldName + '"]');
            if (field) {
                field.classList.add('is-invalid');
                field.setAttribute('aria-invalid', 'true');
                if (!firstField) firstField = field;
            }
            if (errEl && errors[fieldName] && errors[fieldName][0]) {
                errEl.textContent = errors[fieldName][0];
                errEl.hidden = false;
            }
        });

        if (errors.incident_type_other) {
            var wrapper = formDrawer.querySelector('[data-other-type-wrapper]');
            if (wrapper) wrapper.hidden = false;
        }

        if (firstField) firstField.focus();
    }

    function setDrawerField(name, value) {
        var el = document.getElementById('drawer_' + name);
        if (el) el.value = value !== null && value !== undefined ? String(value) : '';
    }

    function refreshDrawerHelpers() {
        if (!formDrawer) return;
        var typeSel = formDrawer.querySelector('[data-incident-type-select]');
        if (typeSel) syncOtherIncidentType(typeSel, false);

        var locBuilder = formDrawer.querySelector('[data-location-builder]');
        if (locBuilder && typeof locBuilder._refreshLocation === 'function') locBuilder._refreshLocation();

        var counter = formDrawer.querySelector('[data-char-counter]');
        if (counter && typeof counter._update === 'function') counter._update();
    }

    function openCreateDrawer() {
        if (!formDrawer || !realtimeForm) return;
        clearDrawerValidationErrors();

        realtimeForm.setAttribute('action', realtimeForm.getAttribute('data-store-url'));
        if (drawerMethodInput) drawerMethodInput.value = 'POST';
        if (formDrawerEyebrow) formDrawerEyebrow.textContent = 'Real-time encrypted blotter entry';
        if (formDrawerTitle) formDrawerTitle.textContent = 'Log Official Blotter';
        if (drawerSubmitBtn) drawerSubmitBtn.textContent = 'Save & Encrypt Record';

        var suggestBtn = formDrawer.querySelector('[data-suggest-case]');
        if (suggestBtn && currentSuggestedCase) {
            suggestBtn.setAttribute('data-suggest-case', currentSuggestedCase);
            suggestBtn.textContent = 'Use ' + currentSuggestedCase;
            suggestBtn.hidden = false;
        }

        setDrawerField('case_number', '');
        setDrawerField('incident_date', new Date().toISOString().slice(0, 10));
        setDrawerField('incident_type', '');
        setDrawerField('incident_type_other', '');
        setDrawerField('priority', 'Medium');
        setDrawerField('resolution_status', 'Pending');
        setDrawerField('mediation_date', '');
        setDrawerField('recorded_by', '');
        setDrawerField('complainant_name', '');
        setDrawerField('respondent_name', '');
        setDrawerField('contact_number', '');
        setDrawerField('location_municipality', '');
        setDrawerField('location_barangay', '');
        setDrawerField('location_purok', '');
        setDrawerField('location_sitio', '');
        setDrawerField('narrative', '');

        refreshDrawerHelpers();
        openDrawer(formDrawer);

        var caseInput = document.getElementById('drawer_case_number');
        if (caseInput) caseInput.focus();
    }

    async function openEditDrawer(recordUrl) {
        if (!formDrawer || !realtimeForm) return;
        try {
            var response = await fetch(recordUrl, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            if (handleAuthHttpFailure(response)) return;
            if (!response.ok) throw new Error('Could not load blotter record.');
            var data = await response.json();
            var r = data.record;

            clearDrawerValidationErrors();
            realtimeForm.setAttribute('action', r.update_url);
            if (drawerMethodInput) drawerMethodInput.value = 'PUT';
            if (formDrawerEyebrow) formDrawerEyebrow.textContent = 'Real-time encrypted update';
            if (formDrawerTitle) formDrawerTitle.textContent = 'Edit Blotter ' + r.case_number;
            if (drawerSubmitBtn) drawerSubmitBtn.textContent = 'Update & Re-Sign Record';

            var suggestBtn = formDrawer.querySelector('[data-suggest-case]');
            if (suggestBtn) suggestBtn.hidden = true;

            setDrawerField('case_number', r.case_number);
            setDrawerField('incident_date', r.incident_date);
            setDrawerField('incident_type', r.incident_type);
            setDrawerField('incident_type_other', r.incident_type_other);
            setDrawerField('priority', r.priority);
            setDrawerField('resolution_status', r.resolution_status);
            setDrawerField('mediation_date', r.mediation_date);
            setDrawerField('recorded_by', r.recorded_by);
            setDrawerField('complainant_name', r.complainant_name);
            setDrawerField('respondent_name', r.respondent_name);
            setDrawerField('contact_number', r.contact_number);
            setDrawerField('location_municipality', r.location_municipality);
            setDrawerField('location_barangay', r.location_barangay);
            setDrawerField('location_purok', r.location_purok);
            setDrawerField('location_sitio', r.location_sitio);
            setDrawerField('narrative', r.narrative);

            refreshDrawerHelpers();
            closeDrawer(viewDrawer);
            openDrawer(formDrawer);
        } catch (err) {
            showToast(err.message || 'Unable to load record.', 'danger');
        }
    }

    async function openQuickViewDrawer(recordUrl) {
        if (!viewDrawer) return;
        try {
            var response = await fetch(recordUrl, {
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
            });
            if (handleAuthHttpFailure(response)) return;
            if (!response.ok) throw new Error('Could not load case sheet.');
            var data = await response.json();
            var r = data.record;
            currentViewRecordUrl = recordUrl;

            document.getElementById('viewDrawerTitle').textContent = r.case_number;

            var statusBadge = document.getElementById('viewDrawerStatusBadge');
            statusBadge.className = 'badge ' + r.status_badge_class;
            statusBadge.textContent = r.resolution_status;

            var priorityBadge = document.getElementById('viewDrawerPriorityBadge');
            priorityBadge.className = 'priority-pill ' + r.priority_badge_class;
            priorityBadge.textContent = r.priority;

            var integrityBanner = document.getElementById('qvIntegrityBanner');
            var integrityText = document.getElementById('qvIntegrityText');
            if (integrityBanner && integrityText) {
                integrityBanner.className = 'integrity-banner ' + (r.integrity_valid ? 'integrity-banner--valid' : 'integrity-banner--tampered');
                integrityText.textContent = r.integrity_valid
                    ? 'HMAC-SHA256 Verified (' + r.integrity_short + '…) · AES-256 Decrypted'
                    : 'Integrity warning: HMAC-SHA256 seal mismatch!';
            }

            var isPrivacyOn = document.documentElement.getAttribute('data-privacy-mask') === 'on';
            document.getElementById('qvIncidentType').textContent = r.display_incident_type;
            document.getElementById('qvIncidentDate').textContent = r.incident_date_formatted || '—';
            document.getElementById('qvComplainant').textContent = r.complainant_name;
            document.getElementById('qvRespondent').textContent = r.respondent_name || 'Not specified / Unknown';
            document.getElementById('qvContact').textContent = r.contact_number
                ? (isPrivacyOn ? r.masked_contact : r.contact_number)
                : 'Not provided';
            document.getElementById('qvMediationDate').textContent = r.mediation_date_formatted || 'Not yet scheduled';
            document.getElementById('qvRecordedBy').textContent = r.recorded_by || 'Barangay Desk on Duty';
            document.getElementById('qvMunicipality').textContent = r.location_municipality || '—';
            document.getElementById('qvBarangay').textContent = r.location_barangay || '—';
            document.getElementById('qvPurok').textContent = r.location_purok || '—';
            document.getElementById('qvSitio').textContent = r.location_sitio || '—';
            document.getElementById('qvNarrative').textContent = r.narrative;
            document.getElementById('qvCreatedAt').textContent = r.created_at_formatted || '—';
            document.getElementById('qvUpdatedAt').textContent = r.updated_at_formatted || '—';
            document.getElementById('qvFullSheetLink').setAttribute('href', r.show_url);

            openDrawer(viewDrawer);
        } catch (err) {
            showToast(err.message || 'Unable to load quick view.', 'danger');
        }
    }

    var qvQuickEditBtn = document.getElementById('qvQuickEditBtn');
    if (qvQuickEditBtn) {
        qvQuickEditBtn.addEventListener('click', function () {
            if (currentViewRecordUrl) openEditDrawer(currentViewRecordUrl);
        });
    }

    if (realtimeForm) {
        realtimeForm.addEventListener('submit', async function (event) {
            event.preventDefault();
            clearDrawerValidationErrors();

            if (drawerSubmitBtn) {
                drawerSubmitBtn.classList.add('is-submitting');
                drawerSubmitBtn.disabled = true;
            }

            try {
                var actionUrl = realtimeForm.getAttribute('action');
                var method = drawerMethodInput ? drawerMethodInput.value : 'POST';
                var formData = new FormData(realtimeForm);
                var payloadObj = {};

                formData.forEach(function (val, key) {
                    if (key !== '_token' && key !== '_method') payloadObj[key] = val;
                });

                var query = getFilterQueryParams(true).toString();
                var targetUrl = query ? actionUrl + '?' + query : actionUrl;

                var response = await fetch(targetUrl, {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    body: JSON.stringify(payloadObj)
                });

                if (handleAuthHttpFailure(response)) return;
                var data = await response.json();

                if (response.status === 422 && data.errors) {
                    renderDrawerValidationErrors(data.errors);
                    return;
                }

                if (!response.ok) throw new Error(data.message || 'Unable to save blotter record.');

                closeDrawer(formDrawer);
                if (data.live) applyLivePayload(data.live);
                else await fetchLiveSnapshot();

                broadcastMutation(method === 'PUT' ? 'update' : 'create');
                showToast(data.message || 'Blotter record saved.', 'success');
            } catch (err) {
                showToast(err.message || 'Error saving blotter record.', 'danger');
            } finally {
                if (drawerSubmitBtn) {
                    drawerSubmitBtn.classList.remove('is-submitting');
                    drawerSubmitBtn.disabled = false;
                }
            }
        });
    }

    function bindDynamicRecordControls() {
        bindClassicDeleteForms(recordsContainer);

        recordsContainer.querySelectorAll('[data-open-create-drawer]').forEach(function (btn) {
            btn.addEventListener('click', openCreateDrawer);
        });

        recordsContainer.querySelectorAll('[data-reset-filters]').forEach(function (link) {
            link.addEventListener('click', function (event) {
                event.preventDefault();
                resetAllFilters();
            });
        });

        recordsContainer.querySelectorAll('[data-quick-view]').forEach(function (link) {
            link.addEventListener('click', function (event) {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
                    return;
                }
                event.preventDefault();
                openQuickViewDrawer(link.getAttribute('data-quick-view'));
            });
        });

        recordsContainer.querySelectorAll('[data-quick-edit]').forEach(function (link) {
            link.addEventListener('click', function (event) {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
                    return;
                }
                event.preventDefault();
                openEditDrawer(link.getAttribute('data-quick-edit'));
            });
        });

        recordsContainer.querySelectorAll('[data-inline-status]').forEach(function (selectEl) {
            selectEl.addEventListener('change', async function () {
                var statusUrl = selectEl.getAttribute('data-status-url');
                var previous = selectEl.getAttribute('data-current-status');
                var nextStatus = selectEl.value;

                selectEl.disabled = true;
                try {
                    var query = getFilterQueryParams(true).toString();
                    var url = query ? statusUrl + '?' + query : statusUrl;

                    var response = await fetch(url, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': csrfToken,
                            'X-Requested-With': 'XMLHttpRequest'
                        },
                        body: JSON.stringify({ resolution_status: nextStatus })
                    });

                    if (handleAuthHttpFailure(response)) return;
                    var data = await response.json();
                    if (!response.ok) throw new Error(data.message || 'Status update failed.');

                    if (data.live) applyLivePayload(data.live);
                    else await fetchLiveSnapshot();

                    broadcastMutation('status-update');
                    showToast(data.message || 'Status updated.', 'success');
                } catch (err) {
                    selectEl.value = previous;
                    selectEl.disabled = false;
                    showToast(err.message || 'Could not update status.', 'danger');
                }
            });
        });

        var selectAll = recordsContainer.querySelector('[data-select-all]');
        if (selectAll) {
            selectAll.addEventListener('change', function () {
                recordsContainer.querySelectorAll('[data-row-select]').forEach(function (cb) {
                    if (selectAll.checked) selectedIds.add(cb.value);
                    else selectedIds.delete(cb.value);
                });
                refreshBulkBarUI();
            });
        }

        recordsContainer.querySelectorAll('[data-row-select]').forEach(function (cb) {
            cb.addEventListener('change', function () {
                if (cb.checked) selectedIds.add(cb.value);
                else selectedIds.delete(cb.value);
                refreshBulkBarUI();
            });
        });

        recordsContainer.querySelectorAll('[data-live-pagination] a.page-link').forEach(function (link) {
            link.addEventListener('click', function (event) {
                event.preventDefault();
                var urlObj = new URL(link.href, window.location.origin);
                activePage = parseInt(urlObj.searchParams.get('page') || '1', 10) || 1;
                fetchLiveSnapshot();
            });
        });

        refreshBulkBarUI();
    }

    document.querySelectorAll('[data-open-create-drawer]').forEach(function (btn) {
        btn.addEventListener('click', openCreateDrawer);
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', function (event) {
            event.preventDefault();
            resetAllFilters();
        });
    }

    document.addEventListener('keydown', function (event) {
        if (deleteModal && !deleteModal.hidden) {
            if (event.key === 'Escape') {
                closeDeleteModal();
            } else if (event.key === 'Tab' && deleteCancelBtn && deleteConfirmBtn) {
                if (event.shiftKey && document.activeElement === deleteCancelBtn) {
                    event.preventDefault();
                    deleteConfirmBtn.focus();
                } else if (!event.shiftKey && document.activeElement === deleteConfirmBtn) {
                    event.preventDefault();
                    deleteCancelBtn.focus();
                }
            }
            return;
        }

        if (event.key === 'Escape') {
            if (formDrawer && !formDrawer.hidden) closeDrawer(formDrawer);
            if (viewDrawer && !viewDrawer.hidden) closeDrawer(viewDrawer);
            closeSidebar();
        }
    });

    bindDynamicRecordControls();
});
