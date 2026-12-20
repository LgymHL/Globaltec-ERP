import { useState, type ReactNode } from "react";
import { Search, Inbox, LayoutGrid, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Show on mobile card? Default true. */
  mobile?: boolean;
  /** Mark as the primary title in mobile cards (rendered large at top). */
  primary?: boolean;
};

export function ResponsiveDataView<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  search,
  onSearchChange,
  searchPlaceholder = "Buscar...",
  filters,
  activeFilter,
  onFilterChange,
  emptyText = "Nenhum registro encontrado.",
  mobileCard,
  actions,
  viewToggle,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T, i: number) => string | number;
  onRowClick?: (row: T) => void;
  search?: string;
  onSearchChange?: (v: string) => void;
  searchPlaceholder?: string;
  filters?: string[];
  activeFilter?: string;
  onFilterChange?: (f: string) => void;
  emptyText?: string;
  mobileCard?: (row: T) => ReactNode;
  actions?: ReactNode;
  /** When provided, shows a Table/Cards segmented control and forces the view. */
  viewToggle?: { mode: "table" | "cards"; onChange: (m: "table" | "cards") => void };
}) {
  const [internalSearch, setInternalSearch] = useState("");
  const showSearch = onSearchChange !== undefined;
  const searchValue = search ?? internalSearch;
  const forcedMode = viewToggle?.mode;

  return (
    <div className="space-y-3 w-full min-w-0">
      {(showSearch || filters || actions || viewToggle) && (
        <div className="flex flex-wrap items-center gap-2">
          {filters && filters.map((f) => (
            <button
              key={f}
              onClick={() => onFilterChange?.(f)}
              className={cn(
                "text-xs sm:text-sm rounded-lg px-3 py-1.5 border transition-colors",
                activeFilter === f
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/30"
              )}
            >
              {f}
            </button>
          ))}
          {viewToggle && (
            <div
              role="tablist"
              aria-label="Modo de visualização"
              className="inline-flex items-center gap-0.5 rounded-xl border border-border bg-background/40 p-0.5 h-9"
            >
              {([
                { id: "table", label: "Tabela", Icon: Table2 },
                { id: "cards", label: "Cards", Icon: LayoutGrid },
              ] as const).map(({ id, label, Icon }) => {
                const active = viewToggle.mode === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => viewToggle.onChange(id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 h-8 text-xs font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)]"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          )}
          {showSearch && (
            <div className="relative ml-auto w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                value={searchValue}
                onChange={(e) => (onSearchChange ? onSearchChange(e.target.value) : setInternalSearch(e.target.value))}
                placeholder={searchPlaceholder}
                className="w-full h-9 rounded-lg border border-border bg-card pl-9 pr-3 text-sm text-foreground focus:outline-none focus:border-primary/50"
              />
            </div>
          )}
          {actions}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/40 p-10 text-center">
          <Inbox className="size-8 text-muted-foreground/60 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        </div>
      ) : (
        <>
          {/* Desktop / tablet table */}
          <div className={cn(
            "rounded-xl border border-border bg-card overflow-hidden",
            forcedMode === "table" ? "block" : forcedMode === "cards" ? "hidden" : "hidden lg:block"
          )}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm table-auto">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {columns.map((c) => (
                      <th
                        key={c.key}
                        className={cn(
                          "px-3 lg:px-4 py-3 text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap",
                          c.className
                        )}
                      >
                        {c.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr
                      key={rowKey(row, i)}
                      onClick={() => onRowClick?.(row)}
                      className={cn(
                        "border-b border-border/60 last:border-0 hover:bg-muted/30 transition-colors",
                        onRowClick && "cursor-pointer"
                      )}
                    >
                      {columns.map((c) => (
                        <td
                          key={c.key}
                          className={cn(
                            "px-3 lg:px-4 py-3 text-foreground/90 align-middle",
                            c.className
                          )}
                        >
                          <div className="max-w-[260px] truncate">{c.cell(row)}</div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className={cn(
            "space-y-3",
            forcedMode === "cards" ? "block" : forcedMode === "table" ? "hidden" : "lg:hidden"
          )}>
            {rows.map((row, i) => (
              <div
                key={rowKey(row, i)}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "rounded-xl border border-border bg-card p-4 shadow-sm",
                  onRowClick && "cursor-pointer active:bg-muted/30 transition-colors"
                )}
              >
                {mobileCard ? (
                  mobileCard(row)
                ) : (
                  <DefaultMobileCard columns={columns} row={row} />
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function DefaultMobileCard<T>({ columns, row }: { columns: Column<T>[]; row: T }) {
  const visible = columns.filter((c) => c.mobile !== false);
  const primary = visible.find((c) => c.primary) ?? visible[0];
  const rest = visible.filter((c) => c !== primary);
  return (
    <div className="space-y-2 min-w-0">
      <div className="text-base font-semibold text-foreground break-words">{primary.cell(row)}</div>
      <dl className="grid grid-cols-1 gap-1.5">
        {rest.map((c) => (
          <div
            key={c.key}
            className="flex items-start justify-between gap-3 text-xs border-t border-border/40 pt-1.5 first:border-0 first:pt-0"
          >
            <dt className="text-muted-foreground uppercase tracking-wider text-[10px] font-medium shrink-0">{c.header}</dt>
            <dd className="text-foreground/90 text-right break-words min-w-0">{c.cell(row)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}