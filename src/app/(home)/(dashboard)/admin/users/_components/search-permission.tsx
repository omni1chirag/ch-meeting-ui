"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Permission } from "@/types/admin.types";

interface Props {
  permissions: Permission[];
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
}

export function SearchablePermissionSelect({ permissions, value, onChange, isLoading }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = permissions.filter(
    (p) =>
      p.permissionKey.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
  );

  const selected = permissions.find((p) => p.permissionId === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className={cn("truncate text-sm", !selected && "text-muted-foreground")}>
            {selected ? selected.permissionKey : isLoading ? "Loading..." : "Select permission..."}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <div className="flex items-center border-b border-border px-3">
          <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
          <Input
            placeholder="Search permissions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-0 focus-visible:ring-0 h-9 px-0"
          />
        </div>
        <div className="max-h-64 overflow-y-auto py-1 scroll-area">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No permissions found
            </div>
          ) : (
            filtered.slice(0, 50).map((perm) => (
              <button
                key={perm.permissionId}
                type="button"
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-muted/50 text-sm",
                  value === perm.permissionId && "bg-muted"
                )}
                onClick={() => {
                  onChange(perm.permissionId);
                  setOpen(false);
                  setSearch("");
                }}
              >
                <Check
                  className={cn(
                    "h-4 w-4 shrink-0",
                    value === perm.permissionId ? "opacity-100 text-primary" : "opacity-0"
                  )}
                />
                <div className="min-w-0">
                  <p className="font-mono text-xs truncate">{perm.permissionKey}</p>
                  {perm.description && (
                    <p className="text-muted-foreground text-xs truncate">{perm.description}</p>
                  )}
                </div>
                {perm.category && (
                  <span className="ml-auto text-xs text-muted-foreground shrink-0">
                    {perm.category}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}