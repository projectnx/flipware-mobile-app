import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

export type Column = {
    key: string;
    label: string;
    align?: "left" | "right" | "center";
    sortable?: boolean;
    render?: (row: Record<string, unknown>) => React.ReactNode;
};

type Props = {
    columns: Column[];
    rows: Record<string, unknown>[];
    pageSize?: number;
    loading?: boolean;
    emptyMessage?: string;
};

const SkeletonTable = ({ cols }: { cols: number }) => (
    <>
        {Array.from({ length: 6 }).map((_, r) => (
            <tr key={r} className="border-b border-gray-100">
                {Array.from({ length: cols }).map((_, c) => (
                    <td key={c} className="px-4 py-3">
                        <div className="h-3 bg-gray-200 rounded animate-pulse" style={{ width: `${50 + ((r + c) % 4) * 12}%` }} />
                    </td>
                ))}
            </tr>
        ))}
    </>
);

const DataTable = ({ columns, rows, pageSize = 8, loading, emptyMessage = "No records found" }: Props) => {
    const [query, setQuery] = useState("");
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        if (!query.trim()) return rows;
        const q = query.toLowerCase();
        return rows.filter((r) =>
            columns.some((c) => String(r[c.key] ?? "").toLowerCase().includes(q))
        );
    }, [rows, query, columns]);

    const sorted = useMemo(() => {
        if (!sortKey) return filtered;
        return [...filtered].sort((a, b) => {
            const av = a[sortKey];
            const bv = b[sortKey];
            if (typeof av === "number" && typeof bv === "number") {
                return sortDir === "asc" ? av - bv : bv - av;
            }
            return sortDir === "asc"
                ? String(av ?? "").localeCompare(String(bv ?? ""))
                : String(bv ?? "").localeCompare(String(av ?? ""));
        });
    }, [filtered, sortKey, sortDir]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const paged = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const toggleSort = (col: Column) => {
        if (!col.sortable) return;
        if (sortKey === col.key) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortKey(col.key);
            setSortDir("asc");
        }
    };

    return (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-800 gap-3">
                <div className="relative flex-1 max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />          <input
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search records..."
                        className="
    w-full
    pl-9 pr-3 py-2
    text-sm
    rounded-lg
    border border-gray-200 dark:border-slate-700
    bg-white dark:bg-slate-900
    text-gray-800 dark:text-slate-100
    placeholder:text-gray-400 dark:placeholder:text-slate-500
    focus:outline-none
    focus:ring-2 focus:ring-blue-500/30
    focus:border-blue-500
    transition-colors
  "
                    />
                </div>
                <span className="text-xs text-gray-500">
                    {sorted.length} record{sorted.length !== 1 ? "s" : ""}
                </span>
            </div>

            {/* Mobile Card View */}
            <div className="block md:hidden divide-y divide-gray-100 dark:divide-slate-800">
                {loading ? (
                    <div className="p-4 space-y-3 animate-pulse">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-20 rounded-xl bg-gray-100 dark:bg-slate-800" />
                        ))}
                    </div>
                ) : paged.length === 0 ? (
                    <div className="px-4 py-12 text-center text-gray-400 text-sm">
                        {emptyMessage}
                    </div>
                ) : (
                    paged.map((row, i) => (
                        <div key={i} className="p-4 space-y-2">
                            {columns.map((c) => (
                                <div key={c.key} className="flex items-start justify-between gap-3 text-xs">
                                    <span className="font-medium text-gray-500 dark:text-slate-400 shrink-0">{c.label}</span>
                                    <span className="text-gray-800 dark:text-slate-100 font-medium text-right break-words min-w-0">
                                        {c.render ? c.render(row) : String(row[c.key] ?? "--")}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ))
                )}
            </div>

            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            {columns.map((c) => (
                                <th
                                    key={c.key}
                                    onClick={() => toggleSort(c)}
                                    className={`px-4 py-3 font-semibold text-gray-600 whitespace-nowrap ${c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left"
                                        } ${c.sortable ? "cursor-pointer select-none hover:text-gray-900" : ""}`}
                                >
                                    <span className="inline-flex items-center gap-1">
                                        {c.label}
                                        {c.sortable && (
                                            <span className="text-gray-400">
                                                {sortKey === c.key ? (
                                                    sortDir === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
                                                ) : (
                                                    <ArrowUpDown className="w-3 h-3" />
                                                )}
                                            </span>
                                        )}
                                    </span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <SkeletonTable cols={columns.length} />
                        ) : paged.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-4 py-12 text-center text-gray-400">
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            paged.map((row, i) => (
                                <tr key={i} className="border-b border-gray-50 hover:bg-blue-50/40 transition">
                                    {columns.map((c) => (
                                        <td
                                            key={c.key}
                                            className={`px-4 py-3 text-gray-700 ${c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left"
                                                }`}
                                        >
                                            {c.render ? c.render(row) : String(row[c.key] ?? "--")}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                    <span className="text-xs text-gray-500">
                        Page {currentPage} of {totalPages}
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DataTable;
