export const TASK_STATUSES = [
    { value: "TODO", label: "To-do", emoji: "📝" },
    { value: "IN_PROGRESS", label: "In progress", emoji: "🐾" },
    { value: "SENT_FOR_REVISION", label: "Revision", emoji: "🧸" },
    { value: "DEFERRED", label: "Deferred", emoji: "🫧" },
    { value: "COMPLETED", label: "Completed", emoji: "✅" },
    { value: "CANCELED", label: "Canceled", emoji: "🗑️" },
];

export function statusMeta(status) {
    return TASK_STATUSES.find((s) => s.value === status) ?? TASK_STATUSES[0];
}
