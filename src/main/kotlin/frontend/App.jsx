import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:8080";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"];

function cn(...xs) {
    return xs.filter(Boolean).join(" ");
}

function Badge({ status }) {
    const cls = {
        TODO: "bg-pink-100 text-pink-700 border-pink-200",
        IN_PROGRESS: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
        DONE: "bg-emerald-100 text-emerald-700 border-emerald-200",
        CANCELLED: "bg-zinc-100 text-zinc-700 border-zinc-200",
    }[status] || "bg-pink-100 text-pink-700 border-pink-200";

    return (
        <span className={cn("inline-flex items-center px-2 py-0.5 text-xs border rounded-full", cls)}>
      {status}
    </span>
    );
}

export default function App() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const [query, setQuery] = useState("");

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return tasks;
        return tasks.filter(t =>
            (t.title || "").toLowerCase().includes(q) ||
            (t.description || "").toLowerCase().includes(q)
        );
    }, [tasks, query]);

    async function fetchTasks() {
        setLoading(true);
        try {
            const res
        }
    }
}





