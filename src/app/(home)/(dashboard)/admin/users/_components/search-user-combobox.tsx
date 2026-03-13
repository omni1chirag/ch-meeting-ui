"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useDebounce } from "@/hooks/use-debounce";
import { adminService } from "@/services/admin.service";
import { UserSearchResult } from "@/types/admin.types";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Loader2, Search, User } from "lucide-react";
import { useState } from "react";

interface UserSearchComboboxProps {
  value: string; // selected userId
  onChange: (userId: string, user: UserSearchResult | null) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function UserSearchCombobox({
  value,
  onChange,
  placeholder = "Search users by name or email...",
  disabled,
}: UserSearchComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(
    null,
  );
  const debouncedQuery = useDebounce(query, 300);

  const { data: results, isLoading } = useQuery({
    queryKey: ["user-search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery || debouncedQuery.length < 2) return [];
      const response = await adminService.searchUsers(debouncedQuery);
      return response;
    },
    enabled: debouncedQuery.length >= 2,
  });

  const handleSelect = (user: UserSearchResult) => {
    setSelectedUser(user);
    onChange(user.userId, user);
    setOpen(false);
    setQuery("");
  };

  const handleClear = () => {
    setSelectedUser(null);
    onChange("", null);
    setQuery("");
  };

  const initials = selectedUser
    ? `${selectedUser.firstName?.[0] ?? ""}${selectedUser.lastName?.[0] ?? ""}`.toUpperCase()
    : "?";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal h-auto min-h-10"
          disabled={disabled}
          onClick={() => setOpen(true)}
        >
          {selectedUser ? (
            <div className="flex items-center gap-2 text-left">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={selectedUser.avatarUrl} />
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                  {selectedUser.firstName} {selectedUser.lastName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {selectedUser.email}
                </p>
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[400px] p-0" align="start">
        {/* Search input */}
        <div className="flex items-center border-b px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground mr-2" />
          <Input
            placeholder="Type a name or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-10 px-0"
            autoFocus
          />
          {isLoading && (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />
          )}
        </div>

        {/* Results */}
        <div className="max-h-60 overflow-y-auto">
          {debouncedQuery.length < 2 ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              Type at least 2 characters to search
            </div>
          ) : isLoading ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              Searching...
            </div>
          ) : results && results.length > 0 ? (
            results.map((user) => {
              const userInitials =
                `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();
              return (
                <button
                  key={user.userId}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted text-left transition-colors"
                  onClick={() => handleSelect(user)}
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={user.avatarUrl} />
                    <AvatarFallback className="text-xs">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                  {value === user.userId && (
                    <Check className="h-4 w-4 text-primary shrink-0" />
                  )}
                </button>
              );
            })
          ) : (
            <div className="px-4 py-6 text-center">
              <User className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-40" />
              <p className="text-sm text-muted-foreground">
                No users found for &quot;{debouncedQuery}&quot;
              </p>
            </div>
          )}
        </div>

        {/* Clear selection if one exists */}
        {selectedUser && (
          <div className="border-t p-2">
            <button
              className="w-full text-xs text-muted-foreground hover:text-foreground text-center py-1"
              onClick={handleClear}
            >
              Clear selection
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
