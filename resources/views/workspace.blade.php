<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#15232a">
    <title>Daymark — Your workspace</title>
    <meta name="description" content="Manage projects and tasks in one focused workspace.">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/daymark.css') }}">
    <script src="{{ asset('js/daymark.js') }}" defer></script>
</head>
<body>
    <svg class="icon-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <symbol id="i-grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></symbol>
        <symbol id="i-layers" viewBox="0 0 24 24"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></symbol>
        <symbol id="i-checklist" viewBox="0 0 24 24"><path d="m4 7 2 2 4-4M13 7h7M4 17l2 2 4-4m3 2h7"/></symbol>
        <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
        <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></symbol>
        <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>
        <symbol id="i-arrow-up" viewBox="0 0 24 24"><path d="M6 18 18 6M7 6h11v11"/></symbol>
        <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></symbol>
        <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></symbol>
        <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
        <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></symbol>
        <symbol id="i-edit" viewBox="0 0 24 24"><path d="m14 5 5 5M4 20l4.5-.6L20 7.8a2.1 2.1 0 0 0-3-3L5.4 16.4 4 20Z"/></symbol>
        <symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M10 3h4m-8 4 1 14h10l1-14M10 11v6m4-6v6"/></symbol>
        <symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></symbol>
        <symbol id="i-x" viewBox="0 0 24 24"><path d="M5 5 19 19M19 5 5 19"/></symbol>
        <symbol id="i-log-out" viewBox="0 0 24 24"><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M14 8l4 4-4 4m4-4H9"/></symbol>
        <symbol id="i-spark" viewBox="0 0 24 24"><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Zm7 14 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></symbol>
        <symbol id="i-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></symbol>
        <symbol id="i-filter" viewBox="0 0 24 24"><path d="M3 5h18l-7 8v5l-4 2v-7L3 5Z"/></symbol>
        <symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></symbol>
        <symbol id="i-alert" viewBox="0 0 24 24"><path d="M12 3 2 21h20L12 3Zm0 6v5m0 4h.01"/></symbol>
        <symbol id="i-refresh" viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5M5.5 10A7 7 0 0 1 18.3 7L20 12M4 12l1.7 5A7 7 0 0 0 18.5 14"/></symbol>
    </svg>

    <section id="auth-screen" class="auth-screen">
        <div class="auth-intro">
            <a href="/" class="auth-brand" aria-label="Daymark home"><span class="brand-mark"><i></i><i></i><i></i><i></i></span><span>daymark<span class="brand-period">.</span></span></a>
            <div class="auth-intro-content">
                <div class="auth-kicker"><span class="live-dot"></span> ONE PLACE FOR YOUR WORK</div>
                <h1>Less juggling.<br><em>More doing.</em></h1>
                <p>Projects, priorities, and progress — thoughtfully brought together so you can focus on moving forward.</p>
                <div class="preview-panel" aria-hidden="true">
                    <div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span><span>MY WORKSPACE</span><span>↗</span></div>
                    <div class="preview-title">A clearer view of your day.</div>
                    <div class="preview-metrics"><div><small>IN PROGRESS</small><strong>08</strong><span class="preview-mini-bar"></span></div><div><small>COMPLETED</small><strong>24</strong><span class="preview-mini-bar alternate"></span></div></div>
                    <div class="preview-task"><span class="preview-check checked">✓</span><span>Plan weekly priorities</span><b>DONE</b></div>
                    <div class="preview-task"><span class="preview-check"></span><span>Review project milestones</span><b>UP NEXT</b></div>
                </div>
            </div>
            <div class="auth-footer">Built for the work that matters.</div>
        </div>
        <div class="auth-content">
            <div class="auth-mobile-brand"><span class="brand-mark"><i></i><i></i><i></i><i></i></span><strong>daymark.</strong></div>
            <div class="auth-card">
                <div id="login-panel">
                    <div class="auth-eyebrow">WELCOME BACK</div>
                    <h2>Sign in to your workspace</h2>
                    <p>Pick up right where you left off.</p>
                    <form id="login-form" class="auth-form">
                        <label for="login-email">Email address</label>
                        <input id="login-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required>
                        <label for="login-password">Password</label>
                        <input id="login-password" name="password" type="password" placeholder="Enter your password" autocomplete="current-password" required>
                        <div class="auth-error" id="login-error" role="alert" hidden></div>
                        <button type="submit" class="btn btn-dark btn-full">Sign in <svg class="icon"><use href="#i-arrow-right"/></svg></button>
                    </form>
                    <p class="auth-switch">New here? <button type="button" data-action="show-register">Create an account</button></p>
                </div>
                <div id="register-panel" hidden>
                    <div class="auth-eyebrow">GET STARTED</div>
                    <h2>Create your workspace</h2>
                    <p>A little more organized, starting today.</p>
                    <form id="register-form" class="auth-form">
                        <label for="register-name">Full name</label>
                        <input id="register-name" name="name" type="text" placeholder="Your name" autocomplete="name" required maxlength="255">
                        <label for="register-email">Email address</label>
                        <input id="register-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required>
                        <label for="register-password">Password</label>
                        <input id="register-password" name="password" type="password" placeholder="At least 8 characters" autocomplete="new-password" minlength="8" required>
                        <label for="register-confirm">Confirm password</label>
                        <input id="register-confirm" name="password_confirmation" type="password" placeholder="Repeat your password" autocomplete="new-password" minlength="8" required>
                        <div class="auth-error" id="register-error" role="alert" hidden></div>
                        <button type="submit" class="btn btn-dark btn-full">Create account <svg class="icon"><use href="#i-arrow-right"/></svg></button>
                    </form>
                    <p class="auth-switch">Already have an account? <button type="button" data-action="show-login">Sign in</button></p>
                </div>
            </div>
            <div class="auth-secure">Securely connected to your Laravel API.</div>
        </div>
    </section>

    <div id="app-shell" class="app-shell" hidden>
        <div class="sidebar-overlay" id="sidebar-overlay" data-action="close-sidebar"></div>
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-inner">
                <div class="sidebar-head">
                    <a href="/" class="sidebar-brand" aria-label="Daymark home"><span class="brand-mark"><i></i><i></i><i></i><i></i></span><span>daymark<span class="brand-period">.</span></span></a>
                    <span class="sidebar-edition">WORKSPACE</span>
                </div>
                <div class="sidebar-group-label">WORKSPACE</div>
                <nav class="main-nav" aria-label="Main navigation">
                    <button class="nav-link is-active" type="button" data-action="navigate" data-view="overview"><svg class="icon"><use href="#i-grid"/></svg>Overview</button>
                    <button class="nav-link" type="button" data-action="navigate" data-view="projects"><svg class="icon"><use href="#i-layers"/></svg>Projects <span class="nav-count" id="nav-project-count">0</span></button>
                    <button class="nav-link" type="button" data-action="navigate" data-view="tasks"><svg class="icon"><use href="#i-checklist"/></svg>All tasks</button>
                </nav>
                <div class="sidebar-group-label section-projects-label">YOUR PROJECTS <button type="button" class="sidebar-add" data-action="new-project" aria-label="Add project"><svg class="icon"><use href="#i-plus"/></svg></button></div>
                <div id="sidebar-project-list" class="sidebar-project-list"></div>
                <div class="sidebar-spacer"></div>
                <div class="sidebar-note"><div class="sidebar-note-symbol"><svg class="icon"><use href="#i-spark"/></svg></div><strong>Make progress visible.</strong><p>A little momentum goes a long way.</p><button type="button" data-action="new-task">Add a task <span>↗</span></button></div>
                <button class="sidebar-account" type="button" data-action="logout" title="Sign out"><span id="sidebar-avatar" class="avatar avatar-dark">U</span><span class="account-lines"><strong id="sidebar-user-name">User</strong><small id="sidebar-user-email">Account</small></span><svg class="icon"><use href="#i-log-out"/></svg></button>
            </div>
        </aside>
        <div class="main-column">
            <header class="topbar">
                <div class="topbar-breadcrumb"><button class="mobile-menu icon-button" type="button" data-action="open-sidebar" aria-label="Open menu"><svg class="icon"><use href="#i-menu"/></svg></button><span>Workspace</span><svg class="icon crumb-chevron"><use href="#i-chevron"/></svg><strong id="breadcrumb-current">Overview</strong></div>
                <div class="topbar-right"><label class="search-box"><svg class="icon"><use href="#i-search"/></svg><input id="global-search" type="search" placeholder="Search tasks..." aria-label="Search tasks"><span>/</span></label><span class="topbar-divider"></span><span id="header-avatar" class="avatar">U</span></div>
            </header>
            <main class="page-content" id="page-content" aria-live="polite">
                <div class="loading-view"><span class="spinner"></span><p>Getting your workspace ready…</p></div>
            </main>
            <div class="main-footer">DAYMARK <span>·</span> MAKE EVERY DAY COUNT</div>
        </div>
    </div>

    <div class="modal-backdrop" id="editor-modal" role="presentation" hidden><div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="editor-title"><div class="modal-header"><div><span class="modal-eyebrow" id="editor-eyebrow">WORKSPACE</span><h2 id="editor-title">New project</h2></div><button class="icon-button" type="button" data-action="close-editor" aria-label="Close dialog"><svg class="icon"><use href="#i-x"/></svg></button></div><div id="editor-content"></div></div></div>
    <div class="modal-backdrop" id="confirm-modal" role="presentation" hidden><div class="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message"><div class="confirm-symbol"><svg class="icon"><use href="#i-trash"/></svg></div><h2 id="confirm-title">Delete item?</h2><p id="confirm-message">This action cannot be undone.</p><div class="confirm-actions"><button class="btn btn-outline" type="button" data-action="close-confirm">Cancel</button><button id="confirm-delete-button" class="btn btn-danger" type="button" data-action="confirm-delete">Delete</button></div></div></div>
    <div id="toast-stack" class="toast-stack" role="status" aria-live="polite"></div>
</body>
</html>
