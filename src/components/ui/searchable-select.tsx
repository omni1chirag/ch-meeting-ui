"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
  /** shown as secondary line under label */
  hint?: string;
  icon?: React.ReactNode;
}

interface BaseProps {
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  emptyText?: string;
}

interface SingleProps extends BaseProps {
  multiple?: false;
  value: string;
  onValueChange: (value: string) => void;
}

interface MultiProps extends BaseProps {
  multiple: true;
  value: string[];
  onValueChange: (value: string[]) => void;
}

type Props = SingleProps | MultiProps;

export function SearchableSelect(props: Props) {
  const {
    options,
    placeholder = "Select…",
    disabled,
    className,
    emptyText = "No options found",
  } = props;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus search input when popover opens; clear query on close
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setTimeout(() => setQuery(""), 0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) || o.hint?.toLowerCase().includes(q),
    );
  }, [options, query]);

  /* ── MULTI ─────────────────────────────────────────────────────────────── */

  if (props.multiple === true) {
    const { value, onValueChange } = props;
    const selected = options.filter((o) => value.includes(o.value));

    const toggle = (v: string) =>
      onValueChange(
        value.includes(v) ? value.filter((x) => x !== v) : [...value, v],
      );

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              "w-full justify-between font-normal h-auto min-h-10 py-1.5",
              className,
            )}
          >
            <div className="flex flex-wrap gap-1 flex-1 text-left">
              {selected.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : selected.length <= 3 ? (
                selected.map((o) => (
                  <Badge
                    key={o.value}
                    variant="secondary"
                    className="text-xs gap-1 h-5"
                  >
                    {o.label}
                    <button
                      type="button"
                      className="hover:text-foreground"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggle(o.value);
                      }}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </Badge>
                ))
              ) : (
                <Badge variant="secondary" className="text-xs h-5">
                  {selected.length} selected
                </Badge>
              )}
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>

        {/* KEY FIX: p-0 + no overflow-hidden so scroll works */}
        <PopoverContent
          className="p-0"
          align="start"
          style={{ width: "var(--radix-popover-trigger-width)", overflow: "visible" }}
        >
          <div className="flex flex-col" style={{ maxHeight: "320px" }}>
            <SearchBar ref={inputRef} value={query} onChange={setQuery} />
            {/* Scrollable options container — explicit overflow-y-auto here */}
            <div className="overflow-y-auto flex-1 py-1 min-h-0">
              <OptionList
                options={filtered}
                selected={value}
                onToggle={toggle}
                multi
                emptyText={emptyText}
              />
            </div>
            {value.length > 0 && (
              <div className="border-t shrink-0 px-3 py-1.5">
                <button
                  type="button"
                  className="w-full text-xs text-muted-foreground hover:text-foreground text-center"
                  onClick={() => onValueChange([])}
                >
                  Clear all ({value.length})
                </button>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  /* ── SINGLE ─────────────────────────────────────────────────────────────── */

  const { value, onValueChange } = props;
  const selectedOpt = options.find((o) => o.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span
            className={cn("truncate", !selectedOpt && "text-muted-foreground")}
          >
            {selectedOpt?.label ?? placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="p-0 w-72"
        align="start"
        style={{ overflow: "visible" }}
      >
        <div className="flex flex-col" style={{ maxHeight: "320px" }}>
          <SearchBar ref={inputRef} value={query} onChange={setQuery} />
          <div className="overflow-y-auto flex-1 py-1 min-h-0">
            <OptionList
              options={filtered}
              selected={value ? [value] : []}
              onToggle={(v) => {
                onValueChange(v === value ? "" : v);
                setOpen(false);
              }}
              emptyText={emptyText}
            />
          </div>
          {value && (
            <div className="border-t shrink-0 px-3 py-1.5">
              <button
                type="button"
                className="w-full text-xs text-muted-foreground hover:text-foreground text-center"
                onClick={() => {
                  onValueChange("");
                  setOpen(false);
                }}
              >
                Clear selection
              </button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ── internals ────────────────────────────────────────────────────────────── */

// Using a stable ref callback pattern to avoid null-ref race condition
const SearchBar = ({
  ref,
  value,
  onChange,
}: {
  ref: React.RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (v: string) => void;
}) => (
  /* shrink-0 so it never collapses when options overflow */
  <div className="flex items-center border-b px-3 shrink-0">
    <Search className="h-4 w-4 shrink-0 text-muted-foreground mr-2" />
    <input
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search…"
      className={cn(
        "flex h-9 w-full bg-transparent py-3 text-sm outline-none",
        "placeholder:text-muted-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50",
      )}
    />
  </div>
);

function OptionList({
  options,
  selected,
  onToggle,
  multi,
  emptyText,
}: {
  options: SelectOption[];
  selected: string[];
  onToggle: (v: string) => void;
  multi?: boolean;
  emptyText: string;
}) {
  if (options.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6 px-3">
        {emptyText}
      </p>
    );
  }

  return (
    <>
      {options.map((opt) => {
        const isSelected = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            className={cn(
              "w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm",
              "hover:bg-muted transition-colors",
              isSelected && "bg-muted/60",
            )}
            onClick={() => onToggle(opt.value)}
          >
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center border",
                multi ? "rounded" : "rounded-full",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-muted-foreground/40",
              )}
            >
              {isSelected && <Check className="h-3 w-3" />}
            </span>

            {opt.icon && (
              <span className="text-muted-foreground shrink-0">{opt.icon}</span>
            )}

            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium leading-5">
                {opt.label}
              </span>
              {opt.hint && (
                <span className="block truncate text-xs text-muted-foreground leading-4">
                  {opt.hint}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </>
  );
}
