(() => {
    'use strict';

    const state = {
        token: sessionStorage.getItem('daymark_token'),
        user: null,
        projects: [],
        tasks: [],
        view: 'overview',
        projectFilter: 'all',
        statusFilter: 'all',
        sort: 'priority',
        search: '',
        editor: null,
        pendingDelete: null,
        loading: false,
    };

    const $ = (selector) => document.querySelector(selector);
    const icon = (name, className = '') => `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
    const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]));
    const cleanId = (id) => encodeURIComponent(String(id));
    const projectUrl = (id) => `/api/projects/${cleanId(id)}`;
    const taskUrl = (projectId, taskId) => `${projectUrl(projectId)}/tasks/${cleanId(taskId)}`;
    const formatDate = (value) => {
        if (!value) return 'No deadline';
        const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
        return Number.isNaN(date.getTime()) ? 'No deadline' : date.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'});
    };
    const localToday = () => {
        const date = new Date();
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };
    const isOverdue = (task) => task.due_date && task.status !== 'done' && String(task.due_date).slice(0, 10) < localToday();
    const projectTone = (id) => `tone-${Math.abs(Number(id) || 0) % 6}`;
    const projectInitial = (name) => (String(name || 'P').trim().charAt(0) || 'P').toUpperCase();
    const statusLabels = {todo: 'To do', in_progress: 'In progress', done: 'Done'};
    const priorityWeights = {high: 0, medium: 1, low: 2};

    async function api(path, {method = 'GET', body, authenticated = true} = {}) {
        const headers = {Accept: 'application/json'};
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        if (authenticated && state.token) headers.Authorization = `Bearer ${state.token}`;

        let response;
        try {
            response = await fetch(path, {
                method,
                headers,
                body: body === undefined ? undefined : JSON.stringify(body),
            });
        } catch {
            throw new Error('Cannot connect to the API. Check that Laravel is running.');
        }

        const raw = await response.text();
        let payload = {};
        try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = {}; }

        if (!response.ok) {
            if (response.status === 401 && authenticated && state.token) {
                clearSession();
                showAuth();
                throw new Error('Your session ended. Please sign in again.');
            }
            const validationMessage = payload.errors && Object.values(payload.errors).flat().find(Boolean);
            const message = validationMessage || payload.message || `Request failed (${response.status}).`;
            throw new Error(message);
        }
        return payload;
    }

    function clearSession() {
        state.token = null;
        state.user = null;
        state.projects = [];
        state.tasks = [];
        sessionStorage.removeItem('daymark_token');
    }

    function showAuth() {
        $('#auth-screen').hidden = false;
        $('#app-shell').hidden = true;
        $('#editor-modal').hidden = true;
        $('#confirm-modal').hidden = true;
        document.body.style.overflow = '';
    }

    function switchAuth(panel) {
        $('#login-panel').hidden = panel !== 'login';
        $('#register-panel').hidden = panel !== 'register';
        $('#login-error').hidden = true;
        $('#register-error').hidden = true;
    }

    async function startApp() {
        if (!state.token) {
            showAuth();
            return;
        }
        $('#auth-screen').hidden = true;
        $('#app-shell').hidden = false;
        $('#page-content').innerHTML = '<div class="loading-view"><span class="spinner"></span><p>Getting your workspace ready…</p></div>';
        try {
            const me = await api('/api/me');
            state.user = me.user;
            await reloadWorkspace();
        } catch (error) {
            if (!state.token) return;
            $('#page-content').innerHTML = `<div class="empty-projects"><div class="empty-symbol">${icon('alert')}</div><h3>We couldn’t load your workspace</h3><p>${escapeHtml(error.message)}</p><button class="btn btn-dark" data-action="reload">Try again</button></div>`;
        }
    }

    async function reloadWorkspace() {
        if (state.loading) return;
        state.loading = true;
        try {
            const result = await api('/api/projects');
            state.projects = Array.isArray(result.projects) ? result.projects : [];
            const groups = await Promise.all(state.projects.map(async (project) => {
                const response = await api(`${projectUrl(project.id)}/tasks`);
                return (Array.isArray(response.tasks) ? response.tasks : []).map((task) => ({
                    ...task,
                    project_id: project.id,
                    project_name: project.name,
                }));
            }));
            state.tasks = groups.flat();
            if (state.projectFilter !== 'all' && !state.projects.some((project) => String(project.id) === String(state.projectFilter))) {
                state.projectFilter = 'all';
            }
            render();
        } finally {
            state.loading = false;
        }
    }

    function toast(message, isError = false) {
        const item = document.createElement('div');
        item.className = `toast${isError ? ' error' : ''}`;
        item.innerHTML = `${icon(isError ? 'alert' : 'check')}<span></span>`;
        item.querySelector('span').textContent = message;
        $('#toast-stack').appendChild(item);
        window.setTimeout(() => item.remove(), 3600);
    }

    function renderSidebar() {
        const name = state.user?.name || 'User';
        $('#sidebar-user-name').textContent = name;
        $('#sidebar-user-email').textContent = state.user?.email || 'Account';
        $('#sidebar-avatar').textContent = projectInitial(name);
        $('#header-avatar').textContent = projectInitial(name);
        $('#nav-project-count').textContent = state.projects.length;
        document.querySelectorAll('.nav-link').forEach((link) => {
            link.classList.toggle('is-active', link.dataset.view === state.view);
        });
        $('#sidebar-project-list').innerHTML = state.projects.length ? state.projects.map((project) => `
            <button type="button" class="sidebar-project${String(state.projectFilter) === String(project.id) ? ' is-active' : ''}"
                data-action="select-project" data-id="${escapeHtml(project.id)}" title="${escapeHtml(project.name)}">
                <span class="project-dot ${projectTone(project.id)}"></span><span>${escapeHtml(project.name)}</span>
            </button>
        `).join('') : '<div class="sidebar-empty">Your projects will show up here.</div>';
        $('#breadcrumb-current').textContent = ({overview: 'Overview', projects: 'Projects', tasks: 'All tasks'})[state.view];
    }

    function getStats(tasks = state.tasks) {
        return {
            total: tasks.length,
            done: tasks.filter((task) => task.status === 'done').length,
            inProgress: tasks.filter((task) => task.status === 'in_progress').length,
            todo: tasks.filter((task) => task.status === 'todo').length,
            overdue: tasks.filter(isOverdue).length,
        };
    }

    function visibleTasks() {
        const query = state.search.trim().toLowerCase();
        return state.tasks.filter((task) => {
            if (state.projectFilter !== 'all' && String(task.project_id) !== String(state.projectFilter)) return false;
            if (state.statusFilter !== 'all' && task.status !== state.statusFilter) return false;
            if (query && ![task.title, task.description, task.project_name, task.status, task.priority].some((text) => String(text || '').toLowerCase().includes(query))) return false;
            return true;
        }).sort((a, b) => {
            if (state.sort === 'recent') return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
            if (state.sort === 'due') return String(a.due_date || '9999').localeCompare(String(b.due_date || '9999'));
            const statusFirst = (a.status === 'done') - (b.status === 'done');
            return statusFirst || (priorityWeights[a.priority] ?? 1) - (priorityWeights[b.priority] ?? 1) || String(a.due_date || '9999').localeCompare(String(b.due_date || '9999'));
        });
    }

    function pageHeading(eyebrow, title, subtitle, actions) {
        return `<div class="page-heading"><div><div class="eyebrow"><span class="live-dot"></span>${escapeHtml(eyebrow)}</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p></div><div class="heading-actions">${actions}</div></div>`;
    }

    function statCard(label, value, foot, iconName, iconClass = '') {
        return `<div class="stat-card"><div class="stat-card-top"><span class="stat-label">${escapeHtml(label)}</span><span class="stat-icon ${iconClass}">${icon(iconName)}</span></div><h2>${value}</h2><div class="stat-foot">${escapeHtml(foot)}</div></div>`;
    }

    function taskRows(tasks, editable = false) {
        if (!tasks.length) return `<div class="empty-table">${icon('checklist')}<strong>Nothing on this list yet</strong><p>Add a task or try another filter to see more.</p><button type="button" class="btn btn-outline" data-action="new-task">${icon('plus')} Add a task</button></div>`;
        return `<div class="table-wrap"><table class="task-table ${editable ? 'alltasks-table' : ''}"><thead><tr>
            <th>TASK</th><th>PROJECT</th><th>PRIORITY</th><th>STATUS</th><th>DUE DATE</th><th></th>
        </tr></thead><tbody>${tasks.map((task) => {
            const status = ['todo', 'in_progress', 'done'].includes(task.status) ? task.status : 'todo';
            const priority = ['high', 'medium', 'low'].includes(task.priority) ? task.priority : 'medium';
            const statusCell = editable ? `<select class="status-select ${status}" data-task-status="${escapeHtml(task.id)}" data-project="${escapeHtml(task.project_id)}" aria-label="Status of ${escapeHtml(task.title)}">
                ${Object.entries(statusLabels).map(([value, label]) => `<option value="${value}"${value === status ? ' selected' : ''}>${label}</option>`).join('')}
            </select>` : `<span class="status-badge ${status}">${statusLabels[status]}</span>`;
            return `<tr><td><span class="task-name" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</span><div class="task-subtitle">${escapeHtml(task.description || 'No description')}</div></td>
                <td><span class="project-name-inline"><i class="project-dot ${projectTone(task.project_id)}"></i>${escapeHtml(task.project_name)}</span></td>
                <td><span class="priority-badge ${priority}">${escapeHtml(priority[0].toUpperCase() + priority.slice(1))}</span></td>
                <td>${statusCell}</td>
                <td><span class="date-text${isOverdue(task) ? ' overdue' : ''}">${icon('calendar')}${escapeHtml(formatDate(task.due_date))}</span></td>
                <td><div class="table-actions"><button type="button" data-action="edit-task" data-id="${escapeHtml(task.id)}" data-project="${escapeHtml(task.project_id)}" title="Edit task" aria-label="Edit ${escapeHtml(task.title)}">${icon('edit')}</button><button type="button" class="delete-action" data-action="delete-task" data-id="${escapeHtml(task.id)}" data-project="${escapeHtml(task.project_id)}" title="Delete task" aria-label="Delete ${escapeHtml(task.title)}">${icon('trash')}</button></div></td></tr>`;
        }).join('')}</tbody></table></div>`;
    }

    function progressCard(stats) {
        const percentage = stats.total ? Math.round(stats.done / stats.total * 100) : 0;
        return `<section class="surface-card"><div class="card-head"><div><h2>Task completion</h2><p>A snapshot of your progress</p></div>${icon('target')}</div>
            <div class="progress-content"><div class="progress-ring" style="--progress:${percentage}%"><div class="progress-ring-center"><strong>${percentage}%</strong><small>Completed</small></div></div>
            <div class="progress-legend"><div class="legend-row"><span></span>Done<strong>${stats.done}</strong></div><div class="legend-row"><span class="legend-blue"></span>In progress<strong>${stats.inProgress}</strong></div><div class="legend-row"><span class="legend-grey"></span>To do<strong>${stats.todo}</strong></div></div></div>
            <div class="focus-box"><span class="focus-box-icon">${icon('spark')}</span><div><strong>${stats.done ? 'Nice work. Keep it moving.' : 'Every task starts somewhere.'}</strong><p>${stats.done ? `${stats.done} ${stats.done === 1 ? 'task' : 'tasks'} off your list.` : 'Get started by finishing one small thing.'}</p></div></div>
        </section>`;
    }

    function projectShortlist() {
        return `<section class="surface-card"><div class="card-head"><div><h2>Your projects</h2><p>Everything in one place</p></div><button type="button" class="text-button" data-action="navigate" data-view="projects">View all ${icon('arrow-right')}</button></div>
            <div class="project-shortlist">${state.projects.length ? state.projects.slice(0, 5).map((project) => {
                const tasks = state.tasks.filter((task) => String(task.project_id) === String(project.id));
                const complete = tasks.filter((task) => task.status === 'done').length;
                return `<button type="button" class="project-short" data-action="select-project" data-id="${escapeHtml(project.id)}"><span class="project-letter ${projectTone(project.id)}">${escapeHtml(projectInitial(project.name))}</span><span class="project-identity"><strong>${escapeHtml(project.name)}</strong><small>${complete} of ${tasks.length} tasks completed</small></span>${icon('chevron')}</button>`;
            }).join('') : `<div class="empty-table"><strong>No projects yet</strong><p>Create your first project to get started.</p></div>`}</div></section>`;
    }

    function renderOverview() {
        const stats = getStats();
        const recentTasks = [...visibleTasks()].sort((a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0)).slice(0, 6);
        const firstName = (state.user?.name || 'there').trim().split(/\s+/)[0];
        const dateLabel = new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
        return pageHeading(dateLabel.toUpperCase(), `Hello, ${firstName}.`, 'Here’s a clear view of what you’re working on.', `<button class="btn btn-outline" type="button" data-action="new-project">${icon('plus')} Project</button><button class="btn btn-dark" type="button" data-action="new-task">${icon('plus')} New task</button>`)
            + `<div class="stat-grid">
                ${statCard('Total tasks', stats.total, `Across ${state.projects.length} projects`, 'checklist')}
                ${statCard('In progress', stats.inProgress, 'Currently being worked on', 'clock', 'blue')}
                ${statCard('Completed', stats.done, 'Keep up the good work', 'check', 'green')}
                ${statCard('Overdue', stats.overdue, stats.overdue ? 'Tasks needing attention' : 'All caught up', 'alert', 'amber')}
            </div>
            <div class="dashboard-layout"><div class="dashboard-main"><section class="surface-card"><div class="card-head"><div><h2>Recent tasks</h2><p>${state.search ? 'Matching your search' : 'The latest work across your projects'}</p></div><button type="button" class="text-button" data-action="navigate" data-view="tasks">All tasks ${icon('arrow-right')}</button></div>${taskRows(recentTasks)}</section></div>
            <div class="dashboard-side">${progressCard(stats)}${projectShortlist()}</div></div>`;
    }

    function renderProjects() {
        return pageHeading('YOUR PROJECTS', 'Projects', `${state.projects.length} ${state.projects.length === 1 ? 'project' : 'projects'} in your workspace.`, `<button type="button" class="btn btn-dark" data-action="new-project">${icon('plus')} New project</button>`)
            + `<div class="project-grid">${state.projects.length ? state.projects.map((project) => {
                const tasks = state.tasks.filter((task) => String(task.project_id) === String(project.id));
                const done = tasks.filter((task) => task.status === 'done').length;
                const percentage = tasks.length ? Math.round(done / tasks.length * 100) : 0;
                return `<article class="project-card"><div class="project-card-top"><span class="project-letter ${projectTone(project.id)}">${escapeHtml(projectInitial(project.name))}</span><span class="status-badge ${percentage === 100 && tasks.length ? 'done' : 'todo'}">${tasks.length && percentage === 100 ? 'Completed' : 'Active'}</span></div>
                    <h2 title="${escapeHtml(project.name)}">${escapeHtml(project.name)}</h2><p class="project-card-desc">${escapeHtml(project.description || 'No description added yet.')}</p>
                    <div class="project-card-counts"><span><b>${done}</b> / ${tasks.length} tasks completed</span><span>${percentage}%</span></div><div class="project-progress"><span style="width:${percentage}%"></span></div>
                    <div class="project-card-footer"><button class="text-button" type="button" data-action="select-project" data-id="${escapeHtml(project.id)}">Open tasks ${icon('arrow-right')}</button>
                    <div class="project-actions"><button type="button" data-action="edit-project" data-id="${escapeHtml(project.id)}" aria-label="Edit ${escapeHtml(project.name)}" title="Edit project">${icon('edit')}</button>
                    <button type="button" data-action="delete-project" data-id="${escapeHtml(project.id)}" aria-label="Delete ${escapeHtml(project.name)}" title="Delete project">${icon('trash')}</button></div></div></article>`;
            }).join('') : `<div class="empty-projects"><span class="empty-symbol">${icon('layers')}</span><h3>Start with a project</h3><p>Organize your tasks into projects. You can create as many as you need.</p><button type="button" class="btn btn-dark" data-action="new-project">${icon('plus')} Create a project</button></div>`}</div>`;
    }

    function renderTasks() {
        const selected = state.projects.find((project) => String(project.id) === String(state.projectFilter));
        const filtered = visibleTasks();
        const tabs = [ ['all', 'All'], ['todo', 'To do'], ['in_progress', 'In progress'], ['done', 'Completed'] ];
        return pageHeading('STAY ON TOP OF IT', selected ? selected.name : 'All tasks', selected ? `Tasks belonging to ${selected.name}.` : 'A complete view of your work, across every project.', `<button type="button" class="btn btn-dark" data-action="new-task">${icon('plus')} New task</button>`)
            + `<section class="surface-card tasks-surface"><div class="card-head"><div><h2>Task list</h2><p>Update a status directly, or open a task to edit it.</p></div><span class="task-rows-count">${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}</span></div>
                <div class="filter-bar"><div class="filter-chips">${tabs.map(([value, label]) => `<button type="button" class="filter-chip${state.statusFilter === value ? ' is-active' : ''}" data-action="filter-status" data-value="${value}">${label}</button>`).join('')}</div>
                <select class="filter-select" id="task-sort" aria-label="Sort tasks"><option value="priority"${state.sort === 'priority' ? ' selected' : ''}>Priority first</option><option value="due"${state.sort === 'due' ? ' selected' : ''}>Due date</option><option value="recent"${state.sort === 'recent' ? ' selected' : ''}>Recently updated</option></select></div>
                ${taskRows(filtered, true)}</section>
                <p class="helper-line">Tip: use the status menu to move a task from To do → In progress → Done.</p>`;
    }

    function render() {
        renderSidebar();
        $('#page-content').innerHTML = state.view === 'projects' ? renderProjects() : state.view === 'tasks' ? renderTasks() : renderOverview();
    }

    function openSidebar() { $('#app-shell').classList.add('sidebar-open'); }
    function closeSidebar() { $('#app-shell').classList.remove('sidebar-open'); }
    function openModal(content, title, eyebrow) {
        $('#editor-title').textContent = title;
        $('#editor-eyebrow').textContent = eyebrow;
        $('#editor-content').innerHTML = content;
        $('#editor-modal').hidden = false;
        document.body.style.overflow = 'hidden';
        $('#editor-content input:not([type="hidden"])')?.focus();
    }
    function closeModal() {
        $('#editor-modal').hidden = true;
        state.editor = null;
        document.body.style.overflow = '';
    }

    function openProjectEditor(id = null) {
        const project = id === null ? null : state.projects.find((item) => String(item.id) === String(id));
        if (id !== null && !project) return toast('Project not found.', true);
        state.editor = {type: 'project', id: project?.id ?? null};
        openModal(`<form id="editor-form" class="editor-form"><div class="field"><label for="project-name">Project name</label><input id="project-name" name="name" placeholder="e.g. Website redesign" maxlength="255" required value="${escapeHtml(project?.name || '')}"></div>
            <div class="field"><label for="project-description">Description <span class="field-hint">(optional)</span></label><textarea id="project-description" name="description" placeholder="What is this project about?">${escapeHtml(project?.description || '')}</textarea></div>
            <div class="modal-actions"><button type="button" class="btn btn-outline" data-action="close-editor">Cancel</button><button type="submit" class="btn btn-dark">${project ? 'Save changes' : 'Create project'}</button></div></form>`, project ? 'Edit project' : 'New project', 'PROJECT DETAILS');
    }

    function openTaskEditor(id = null, projectId = null) {
        if (!state.projects.length) {
            toast('Create a project first, then add tasks.');
            openProjectEditor();
            return;
        }
        const task = id === null ? null : state.tasks.find((item) => String(item.id) === String(id) && String(item.project_id) === String(projectId));
        if (id !== null && !task) return toast('Task not found.', true);
        const selectedProjectId = task?.project_id ?? (projectId ?? (state.projectFilter !== 'all' ? state.projectFilter : state.projects[0].id));
        state.editor = {type: 'task', id: task?.id ?? null, projectId: selectedProjectId};
        const priority = task?.priority || 'medium';
        const status = task?.status || 'todo';
        openModal(`<form id="editor-form" class="editor-form"><div class="field"><label for="task-title">Task title</label><input id="task-title" name="title" placeholder="e.g. Design landing page" maxlength="255" required value="${escapeHtml(task?.title || '')}"></div>
            <div class="field"><label for="task-project">Project</label><select id="task-project" name="project_id" ${task ? 'disabled' : ''}>${state.projects.map((project) => `<option value="${escapeHtml(project.id)}"${String(project.id) === String(selectedProjectId) ? ' selected' : ''}>${escapeHtml(project.name)}</option>`).join('')}</select>${task ? '<span class="field-hint">A task stays in the project where it was created.</span>' : ''}</div>
            <div class="field"><label for="task-description">Description <span class="field-hint">(optional)</span></label><textarea id="task-description" name="description" placeholder="Add some context to this task...">${escapeHtml(task?.description || '')}</textarea></div>
            <div class="field-row"><div class="field"><label for="task-status">Status</label><select id="task-status" name="status">${Object.entries(statusLabels).map(([value, label]) => `<option value="${value}"${status === value ? ' selected' : ''}>${label}</option>`).join('')}</select></div>
            <div class="field"><label for="task-priority">Priority</label><select id="task-priority" name="priority">${['low', 'medium', 'high'].map((value) => `<option value="${value}"${priority === value ? ' selected' : ''}>${value[0].toUpperCase() + value.slice(1)}</option>`).join('')}</select></div></div>
            <div class="field"><label for="task-date">Due date <span class="field-hint">(optional)</span></label><input id="task-date" name="due_date" type="date" value="${escapeHtml(task?.due_date ? String(task.due_date).slice(0, 10) : '')}"></div>
            <div class="modal-actions"><button type="button" class="btn btn-outline" data-action="close-editor">Cancel</button><button type="submit" class="btn btn-dark">${task ? 'Save changes' : 'Create task'}</button></div></form>`, task ? 'Edit task' : 'New task', 'TASK DETAILS');
    }

    async function saveEditor(form) {
        if (!state.editor) return;
        const editor = {...state.editor};
        const data = Object.fromEntries(new FormData(form));
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
            if (editor.type === 'project') {
                const body = {name: data.name.trim(), description: data.description.trim() || null};
                if (editor.id !== null) await api(projectUrl(editor.id), {method: 'PATCH', body});
                else await api('/api/projects', {method: 'POST', body});
                toast(editor.id !== null ? 'Project updated.' : 'Project created.');
            } else {
                const projectId = editor.id !== null ? editor.projectId : data.project_id;
                const body = {title: data.title.trim(), description: data.description.trim() || null, status: data.status, priority: data.priority, due_date: data.due_date || null};
                if (editor.id !== null) await api(taskUrl(projectId, editor.id), {method: 'PATCH', body});
                else await api(`${projectUrl(projectId)}/tasks`, {method: 'POST', body});
                toast(editor.id !== null ? 'Task updated.' : 'Task created.');
            }
            closeModal();
            await reloadWorkspace();
        } catch (error) {
            toast(error.message, true);
        } finally {
            submit.disabled = false;
        }
    }

    function openDelete(type, id, projectId = null) {
        const item = type === 'project' ? state.projects.find((project) => String(project.id) === String(id)) : state.tasks.find((task) => String(task.id) === String(id) && String(task.project_id) === String(projectId));
        if (!item) return toast('Item not found.', true);
        state.pendingDelete = {type, id, projectId};
        $('#confirm-title').textContent = `Delete ${type}?`;
        $('#confirm-message').textContent = type === 'project' ? `“${item.name}” and all of its tasks will be permanently deleted.` : `“${item.title}” will be permanently deleted.`;
        $('#confirm-modal').hidden = false;
        document.body.style.overflow = 'hidden';
        $('#confirm-delete-button').focus();
    }
    function closeDelete() { $('#confirm-modal').hidden = true; state.pendingDelete = null; document.body.style.overflow = ''; }

    async function confirmDelete() {
        if (!state.pendingDelete) return;
        const pending = {...state.pendingDelete};
        const button = $('#confirm-delete-button');
        button.disabled = true;
        try {
            await api(pending.type === 'project' ? projectUrl(pending.id) : taskUrl(pending.projectId, pending.id), {method: 'DELETE'});
            closeDelete();
            toast(pending.type === 'project' ? 'Project deleted.' : 'Task deleted.');
            await reloadWorkspace();
        } catch (error) { toast(error.message, true); }
        finally { button.disabled = false; }
    }

    async function handleAuth(form, type) {
        const data = Object.fromEntries(new FormData(form));
        const errorBox = $(`#${type}-error`);
        const submit = form.querySelector('[type="submit"]');
        errorBox.hidden = true;
        submit.disabled = true;
        try {
            const response = await api(type === 'login' ? '/api/login' : '/api/register', {method: 'POST', body: data, authenticated: false});
            if (!response.token) throw new Error('The server did not return an authentication token.');
            state.token = response.token;
            sessionStorage.setItem('daymark_token', state.token);
            form.reset();
            state.view = 'overview';
            state.projectFilter = 'all';
            state.statusFilter = 'all';
            state.search = '';
            $('#global-search').value = '';
            await startApp();
        } catch (error) {
            errorBox.textContent = error.message;
            errorBox.hidden = false;
        } finally {
            submit.disabled = false;
        }
    }

    document.addEventListener('submit', (event) => {
        if (event.target.id === 'login-form' || event.target.id === 'register-form') {
            event.preventDefault();
            handleAuth(event.target, event.target.id === 'login-form' ? 'login' : 'register');
        }
        if (event.target.id === 'editor-form') {
            event.preventDefault();
            saveEditor(event.target);
        }
    });

    document.addEventListener('click', async (event) => {
        if (event.target.id === 'editor-modal') return closeModal();
        if (event.target.id === 'confirm-modal') return closeDelete();
        const element = event.target.closest('[data-action]');
        if (!element) return;
        const {action, view, id, project, value} = element.dataset;
        switch (action) {
            case 'show-login': switchAuth('login'); break;
            case 'show-register': switchAuth('register'); break;
            case 'navigate': state.view = view; if (view === 'overview' || view === 'projects') state.projectFilter = 'all'; closeSidebar(); render(); break;
            case 'select-project': state.projectFilter = id; state.statusFilter = 'all'; state.view = 'tasks'; closeSidebar(); render(); break;
            case 'filter-status': state.statusFilter = value; render(); break;
            case 'new-project': closeSidebar(); openProjectEditor(); break;
            case 'edit-project': openProjectEditor(id); break;
            case 'new-task': closeSidebar(); openTaskEditor(); break;
            case 'edit-task': openTaskEditor(id, project); break;
            case 'delete-project': openDelete('project', id); break;
            case 'delete-task': openDelete('task', id, project); break;
            case 'close-editor': closeModal(); break;
            case 'close-confirm': closeDelete(); break;
            case 'confirm-delete': await confirmDelete(); break;
            case 'open-sidebar': openSidebar(); break;
            case 'close-sidebar': closeSidebar(); break;
            case 'reload': try { await reloadWorkspace(); } catch (error) { toast(error.message, true); } break;
            case 'logout':
                try { await api('/api/logout', {method: 'POST'}); } catch {}
                clearSession(); closeSidebar(); showAuth(); switchAuth('login'); toast('Signed out.'); break;
        }
    });

    document.addEventListener('change', async (event) => {
        if (event.target.id === 'task-sort') {
            state.sort = event.target.value;
            render();
        }
        if (event.target.hasAttribute('data-task-status')) {
            const select = event.target;
            select.disabled = true;
            try {
                await api(taskUrl(select.dataset.project, select.dataset.taskStatus), {method: 'PATCH', body: {status: select.value}});
                toast('Status updated.');
                await reloadWorkspace();
            } catch (error) {
                toast(error.message, true);
                try { await reloadWorkspace(); } catch {}
            } finally { select.disabled = false; }
        }
    });

    $('#global-search').addEventListener('input', (event) => {
        state.search = event.target.value;
        render();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') { if (!$('#confirm-modal').hidden) closeDelete(); else if (!$('#editor-modal').hidden) closeModal(); else closeSidebar(); }
        if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !event.ctrlKey && !event.metaKey && !$('#app-shell').hidden) {
            event.preventDefault(); $('#global-search').focus();
        }
    });

    startApp();
})();
