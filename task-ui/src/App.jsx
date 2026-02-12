import React, { useEffect, useMemo, useState } from "react";
import { TasksAPI, UsersAPI } from "./api";
import { TASK_STATUSES, statusMeta } from "./constants";

function cn(...xs) {
    return xs.filter(Boolean).join(" ");
}

export default function App() {
    // tasks
    const [tasks, setTasks] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(true);
    const [tasksErr, setTasksErr] = useState("");

    // users
    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [usersErr, setUsersErr] = useState("");

    // UI
    const [tab, setTab] = useState("tasks"); // tasks | users
    const [q, setQ] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [drawer, setDrawer] = useState({ open: false, mode: "create", task: null });
    const [toast, setToast] = useState(null);

    // load tasks
    useEffect(() => {
        (async () => {
            try {
                setLoadingTasks(true);
                setTasksErr("");
                const data = await TasksAPI.list();
                setTasks(Array.isArray(data) ? data : []);
            } catch (e) {
                setTasksErr(String(e.message || e));
            } finally {
                setLoadingTasks(false);
            }
        })();
    }, []);

    // load users
    useEffect(() => {
        (async () => {
            try {
                setLoadingUsers(true);
                setUsersErr("");
                const data = await UsersAPI.list();
                setUsers(Array.isArray(data) ? data : []);
            } catch (e) {
                setUsersErr(String(e.message || e));
            } finally {
                setLoadingUsers(false);
            }
        })();
    }, []);

    const filteredTasks = useMemo(() => {
        let out = [...tasks];
        const query = q.trim().toLowerCase();
        if (query) {
            out = out.filter((t) => {
                const hay = `${t.title ?? ""} ${t.description ?? ""}`.toLowerCase();
                return hay.includes(query);
            });
        }
        if (statusFilter !== "ALL") out = out.filter((t) => t.status === statusFilter);
        out.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
        return out;
    }, [tasks, q, statusFilter]);

    const stats = useMemo(() => {
        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === "COMPLETED").length;
        const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
        return { total, completed, inProgress };
    }, [tasks]);

    async function refreshTasks() {
        const data = await TasksAPI.list();
        setTasks(Array.isArray(data) ? data : []);
    }

    async function createTask(payload) {
        try {
            const created = await TasksAPI.create(payload);
            setTasks((prev) => [created, ...prev]);
            toastOk(setToast, "Задача создана 🍡");
        } catch (e) {
            toastErr(setToast, `Не создалось: ${e.message}`);
        }
    }

    async function patchTask(id, payload) {
        try {
            const updated = await TasksAPI.patch(id, payload);
            setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
            toastOk(setToast, "Обновлено ✨");
        } catch (e) {
            toastErr(setToast, `Не обновилось: ${e.message}`);
        }
    }

    async function deleteTask(id) {
        const ok = confirm("Удалить задачу?");
        if (!ok) return;
        const prev = tasks;
        setTasks((p) => p.filter((t) => t.id !== id));
        try {
            await TasksAPI.remove(id);
            toastOk(setToast, "Удалено 🗑️");
        } catch (e) {
            setTasks(prev);
            toastErr(setToast, `Не удалилось: ${e.message}`);
        }
    }

    async function createUser(payload) {
        try {
            const created = await UsersAPI.create(payload);
            setUsers((prev) => [created, ...prev]);
            toastOk(setToast, "Пользователь создан 🌸");
        } catch (e) {
            toastErr(setToast, `Не создалось: ${e.message}`);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-sky-50 text-slate-900">
            <BgBlobs />

            <header className="mx-auto max-w-6xl px-4 pt-8 pb-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 shadow-sm ring-1 ring-pink-100">
                            <span className="text-lg">🌸</span>
                            <span className="text-sm font-medium text-slate-700">TaskManager UI</span>
                            <span className="text-xs text-slate-400">для твоего Spring API</span>
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
                            Кавайный фронт под твой бэк ✨
                        </h1>
                        <p className="mt-1 text-slate-600">
                            /tasks (CRUD + PATCH статус) и /users (создание + список).
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Pill label="Всего" value={stats.total} emoji="📦" />
                        <Pill label="В процессе" value={stats.inProgress} emoji="🐾" />
                        <Pill label="Готово" value={stats.completed} emoji="✅" />
                    </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                    <TabButton active={tab === "tasks"} onClick={() => setTab("tasks")}>
                        🧁 Tasks
                    </TabButton>
                    <TabButton active={tab === "users"} onClick={() => setTab("users")}>
                        🐣 Users
                    </TabButton>

                    <div className="ml-auto flex flex-wrap items-center gap-2">
                        {tab === "tasks" && (
                            <>
                                <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-3 py-2 ring-1 ring-slate-200">
                                    <span className="text-slate-400">🔎</span>
                                    <input
                                        value={q}
                                        onChange={(e) => setQ(e.target.value)}
                                        placeholder="поиск по title/description…"
                                        className="w-64 max-w-[60vw] bg-transparent text-sm outline-none placeholder:text-slate-300"
                                    />
                                    {q && (
                                        <button
                                            className="rounded-full px-2 py-1 text-xs text-slate-500 hover:bg-slate-100"
                                            onClick={() => setQ("")}
                                        >
                                            очистить
                                        </button>
                                    )}
                                </div>

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="rounded-2xl bg-white/80 px-4 py-2 text-sm ring-1 ring-slate-200"
                                >
                                    <option value="ALL">Все статусы</option>
                                    {TASK_STATUSES.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.emoji} {s.label}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    onClick={() => setDrawer({ open: true, mode: "create", task: null })}
                                    className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:-translate-y-0.5 transition"
                                >
                                    ＋ Новая задача
                                </button>

                                <button
                                    onClick={() => refreshTasks().catch(() => {})}
                                    className="rounded-2xl bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                                >
                                    ↻ Обновить
                                </button>
                            </>
                        )}

                        {tab === "users" && (
                            <button
                                onClick={() => setDrawer({ open: true, mode: "createUser", task: null })}
                                className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:-translate-y-0.5 transition"
                            >
                                ＋ Новый пользователь
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 pb-16">
                {tab === "tasks" ? (
                    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        {loadingTasks ? (
                            <>
                                <Skeleton />
                                <Skeleton />
                                <Skeleton />
                            </>
                        ) : tasksErr ? (
                            <ErrorCard title="Не удалось загрузить /tasks" text={tasksErr} />
                        ) : filteredTasks.length === 0 ? (
                            <EmptyCard
                                title="Тут пока пусто"
                                text="Создай задачку через POST /tasks — и она появится здесь ✨"
                            />
                        ) : (
                            filteredTasks.map((t) => (
                                <TaskCard
                                    key={t.id}
                                    task={t}
                                    onEdit={() => setDrawer({ open: true, mode: "edit", task: t })}
                                    onDelete={() => deleteTask(t.id)}
                                    onQuickStatus={(status) => patchTask(t.id, { status })}
                                />
                            ))
                        )}
                    </section>
                ) : (
                    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {loadingUsers ? (
                            <>
                                <Skeleton />
                                <Skeleton />
                            </>
                        ) : usersErr ? (
                            <ErrorCard title="Не удалось загрузить /users" text={usersErr} />
                        ) : users.length === 0 ? (
                            <EmptyCard title="Пользователей нет" text="Создай первого через POST /users 🌸" />
                        ) : (
                            users.map((u) => <UserCard key={u.id} user={u} />)
                        )}
                    </section>
                )}
            </main>

            <Drawer
                open={drawer.open}
                onClose={() => setDrawer({ open: false, mode: "create", task: null })}
            >
                {drawer.mode === "create" && (
                    <TaskForm
                        title="Новая задача 🍬"
                        initial={{ title: "", description: "" }}
                        submitLabel="Создать"
                        onCancel={() => setDrawer({ open: false, mode: "create", task: null })}
                        onSubmit={(v) => createTask(v)}
                    />
                )}

                {drawer.mode === "edit" && drawer.task && (
                    <TaskEditForm
                        task={drawer.task}
                        onCancel={() => setDrawer({ open: false, mode: "create", task: null })}
                        onPatch={(payload) => patchTask(drawer.task.id, payload)}
                    />
                )}

                {drawer.mode === "createUser" && (
                    <UserForm
                        onCancel={() => setDrawer({ open: false, mode: "create", task: null })}
                        onSubmit={(v) => createUser(v)}
                    />
                )}
            </Drawer>

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}

function TaskCard({ task, onEdit, onDelete, onQuickStatus }) {
    const meta = statusMeta(task.status);
    return (
        <div className="relative overflow-hidden rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-slate-200 backdrop-blur">
            <div className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-gradient-to-br from-pink-200 to-sky-200 blur-2xl opacity-60" />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {meta.emoji} {meta.label}
          </span>

                    <h3 className="mt-3 truncate text-lg font-semibold tracking-tight">{task.title}</h3>
                    {task.description && (
                        <p className="mt-1 line-clamp-3 text-sm text-slate-600">{task.description}</p>
                    )}

                    <div className="mt-3 text-xs text-slate-500">
            <span className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">
              🕒 {task.createdAt}
            </span>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <button
                        onClick={onEdit}
                        className="rounded-2xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:-translate-y-0.5 transition"
                    >
                        ✏️ Edit
                    </button>
                    <button
                        onClick={onDelete}
                        className="rounded-2xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 transition"
                    >
                        🗑️ Delete
                    </button>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Быстрый статус:</span>
                {TASK_STATUSES.map((s) => (
                    <button
                        key={s.value}
                        onClick={() => onQuickStatus(s.value)}
                        className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold ring-1 transition",
                            task.status === s.value
                                ? "bg-slate-900 text-white ring-slate-900"
                                : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"
                        )}
                        title={s.label}
                    >
                        {s.emoji}
                    </button>
                ))}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-pink-200 via-sky-200 to-emerald-200 opacity-70" />
        </div>
    );
}

function UserCard({ user }) {
    return (
        <div className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-slate-200">
            <div className="text-sm font-semibold text-slate-800">👤 {user.userName}</div>
            <div className="mt-2 text-xs text-slate-500">
                <span className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">id: {user.id}</span>
                <span className="ml-2 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">
          🕒 {user.createdAt}
        </span>
            </div>
        </div>
    );
}

function TaskForm({ title, initial, submitLabel, onCancel, onSubmit }) {
    const [t, setT] = useState(initial.title ?? "");
    const [d, setD] = useState(initial.description ?? "");

    return (
        <div className="p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold">{title}</h2>
                    <p className="mt-1 text-sm text-slate-600">POST /tasks → title + description (optional)</p>
                </div>
                <button
                    onClick={onCancel}
                    className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                >
                    ✖
                </button>
            </div>

            <div className="mt-5 grid gap-4">
                <div>
                    <label className="text-xs font-medium text-slate-500">Title *</label>
                    <input
                        value={t}
                        onChange={(e) => setT(e.target.value)}
                        className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-slate-300"
                        placeholder="Например: Добавить PATCH для статуса"
                    />
                </div>

                <div>
                    <label className="text-xs font-medium text-slate-500">Description</label>
                    <textarea
                        value={d}
                        onChange={(e) => setD(e.target.value)}
                        rows={4}
                        className="mt-1 w-full resize-none rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-slate-300"
                        placeholder="Детали…"
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        onClick={onCancel}
                        className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                    >
                        Отмена
                    </button>
                    <button
                        onClick={() => {
                            const titleTrim = t.trim();
                            if (!titleTrim) return alert("Title обязателен ✨");
                            onSubmit({ title: titleTrim, description: d.trim() || null });
                        }}
                        className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:-translate-y-0.5 transition"
                    >
                        {submitLabel} ✨
                    </button>
                </div>
            </div>
        </div>
    );
}

function TaskEditForm({ task, onCancel, onPatch }) {
    const [title, setTitle] = useState(task.title ?? "");
    const [description, setDescription] = useState(task.description ?? "");
    const [status, setStatus] = useState(task.status ?? "TODO");

    return (
        <div className="p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold">Редактировать ✨</h2>
                    <p className="mt-1 text-sm text-slate-600">PATCH /tasks/{task.id}</p>
                </div>
                <button
                    onClick={onCancel}
                    className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                >
                    ✖
                </button>
            </div>

            <div className="mt-5 grid gap-4">
                <div>
                    <label className="text-xs font-medium text-slate-500">Title</label>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-slate-300"
                    />
                </div>

                <div>
                    <label className="text-xs font-medium text-slate-500">Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        className="mt-1 w-full resize-none rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-slate-300"
                    />
                </div>

                <div>
                    <label className="text-xs font-medium text-slate-500">Status</label>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 outline-none"
                    >
                        {TASK_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                                {s.emoji} {s.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        onClick={onCancel}
                        className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                    >
                        Отмена
                    </button>
                    <button
                        onClick={() => {
                            // PATCH supports partial, но мы отправим всё, чтобы было проще
                            const payload = {
                                title: title.trim() || null,
                                description: description.trim() || null,
                                status,
                            };
                            // уберём null, чтобы PATCH был “чистым”
                            Object.keys(payload).forEach((k) => payload[k] == null && delete payload[k]);
                            onPatch(payload);
                            onCancel();
                        }}
                        className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:-translate-y-0.5 transition"
                    >
                        Сохранить ✨
                    </button>
                </div>
            </div>
        </div>
    );
}

function UserForm({ onCancel, onSubmit }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    return (
        <div className="p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold">Новый пользователь 🐣</h2>
                    <p className="mt-1 text-sm text-slate-600">POST /users → username + password</p>
                </div>
                <button
                    onClick={onCancel}
                    className="rounded-2xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                >
                    ✖
                </button>
            </div>

            <div className="mt-5 grid gap-4">
                <div>
                    <label className="text-xs font-medium text-slate-500">Username *</label>
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-slate-300"
                        placeholder="veronika"
                    />
                </div>

                <div>
                    <label className="text-xs font-medium text-slate-500">Password *</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-slate-300"
                        placeholder="••••••••"
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        onClick={onCancel}
                        className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                    >
                        Отмена
                    </button>
                    <button
                        onClick={() => {
                            const u = username.trim();
                            const p = password;
                            if (!u || !p) return alert("username и password обязательны ✨");
                            onSubmit({ username: u, password: p });
                            onCancel();
                        }}
                        className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 hover:-translate-y-0.5 transition"
                    >
                        Создать 🌸
                    </button>
                </div>
            </div>
        </div>
    );
}

function Drawer({ open, onClose, children }) {
    if (!open) return null;
    return (
        <>
            <div onClick={onClose} className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" />
            <div className="fixed right-0 top-0 z-50 h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl">
                {children}
            </div>
        </>
    );
}

function TabButton({ active, onClick, children }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "rounded-2xl px-4 py-2 text-sm font-semibold ring-1 transition",
                active ? "bg-slate-900 text-white ring-slate-900" : "bg-white/80 text-slate-700 ring-slate-200 hover:bg-slate-50"
            )}
        >
            {children}
        </button>
    );
}

function Pill({ label, value, emoji }) {
    return (
        <div className="hidden sm:flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-slate-200">
            <span className="text-base">{emoji}</span>
            <div className="leading-tight">
                <div className="text-[11px] font-medium text-slate-500">{label}</div>
                <div className="text-sm font-semibold text-slate-800">{value}</div>
            </div>
        </div>
    );
}

function ErrorCard({ title, text }) {
    return (
        <div className="lg:col-span-3 rounded-3xl bg-rose-50/80 p-8 ring-1 ring-rose-200">
            <div className="text-lg font-semibold text-rose-800">{title}</div>
            <pre className="mt-3 whitespace-pre-wrap text-sm text-rose-700">{text}</pre>
            <div className="mt-4 text-sm text-rose-700">
                Проверь, что backend запущен (и proxy в Vite настроен).
            </div>
        </div>
    );
}

function EmptyCard({ title, text }) {
    return (
        <div className="lg:col-span-3 rounded-3xl bg-white/80 p-10 text-center ring-1 ring-slate-200">
            <div className="text-4xl">૮ ˶ᵔ ᵕ ᵔ˶ ა</div>
            <h3 className="mt-4 text-xl font-semibold">{title}</h3>
            <p className="mt-1 text-slate-600">{text}</p>
        </div>
    );
}

function Skeleton() {
    return (
        <div className="rounded-3xl bg-white/70 p-5 ring-1 ring-slate-200">
            <div className="h-4 w-28 rounded bg-slate-200/80" />
            <div className="mt-4 h-5 w-3/4 rounded bg-slate-200/80" />
            <div className="mt-2 h-4 w-full rounded bg-slate-200/70" />
            <div className="mt-2 h-4 w-2/3 rounded bg-slate-200/70" />
            <div className="mt-4 h-8 w-full rounded-2xl bg-slate-200/60" />
        </div>
    );
}

function Toast({ toast, onClose }) {
    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(onClose, 2200);
        return () => clearTimeout(t);
    }, [toast, onClose]);

    if (!toast) return null;

    return (
        <div className="fixed bottom-5 left-1/2 z-[60] w-[92%] max-w-md -translate-x-1/2">
            <div
                className={cn(
                    "rounded-3xl px-4 py-3 shadow-lg ring-1 backdrop-blur",
                    toast.kind === "error"
                        ? "bg-rose-50/90 text-rose-800 ring-rose-200"
                        : "bg-emerald-50/90 text-emerald-800 ring-emerald-200"
                )}
            >
                <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold">{toast.text}</div>
                    <button onClick={onClose} className="rounded-full px-2 py-1 text-xs font-semibold hover:bg-white/60">
                        ✖
                    </button>
                </div>
            </div>
        </div>
    );
}

function toastOk(setToast, text) {
    setToast({ kind: "ok", text, id: Math.random().toString(16).slice(2) });
}
function toastErr(setToast, text) {
    setToast({ kind: "error", text, id: Math.random().toString(16).slice(2) });
}

function BgBlobs() {
    return (
        <div className="pointer-events-none fixed inset-0 -z-10">
            <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-pink-200/40 blur-3xl" />
            <div className="absolute right-[-120px] top-[80px] h-[360px] w-[360px] rounded-full bg-sky-200/40 blur-3xl" />
            <div className="absolute left-[20%] bottom-[-160px] h-[420px] w-[420px] rounded-full bg-emerald-200/30 blur-3xl" />
        </div>
    );
}
