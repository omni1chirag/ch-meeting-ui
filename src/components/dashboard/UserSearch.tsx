'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronsUpDown, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

import { User } from '@/types/dashboard';
import { DashboardAPI } from '@/services/dashboard.service';

interface UserSearchProps {
  readonly selectedUser: User | null;
  readonly onSelectUser: (user: User | null) => void;
}

export function UserSearch({ selectedUser, onSelectUser }: UserSearchProps) {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [dropdownWidth, setDropdownWidth] = useState<number | undefined>();
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (triggerRef.current) {
      setDropdownWidth(triggerRef.current.offsetWidth);
    }
  }, [selectedUser]);

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const data = await DashboardAPI.getUsers();
        setUsers(data ?? []);
      } catch {
        setUsers([]);
      }
      setIsLoading(false);
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email ?? ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground"
        >
          {selectedUser ? (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {selectedUser.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </AvatarFallback>
              </Avatar>

              <span className="truncate text-foreground">{selectedUser.name}</span>

              {/* Clear selection - FIXED: Changed from span to button */}
              <button
                type="button"
                aria-label="Remove selected user"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectUser(null)
                  setSearch('')
                }}
                className="
                  ml-1 inline-flex items-center justify-center
                  rounded-sm p-1
                  hover:bg-muted
                  text-muted-foreground hover:text-foreground
                  cursor-pointer
                  transition-colors
                "
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <span className="text-muted-foreground">Select user</span>
          )}

          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      {/* FIXED: Added proper background and text colors */}
      <PopoverContent
        style={{ width: dropdownWidth }}
        className="p-0 bg-popover text-popover-foreground border border-border shadow-md"
      >
        <Command className="bg-transparent">
          <CommandInput
            placeholder="Search user..."
            className="h-10 border-0 focus:ring-0 text-foreground placeholder:text-muted-foreground"
            value={search}
            onValueChange={setSearch}
          />

          <CommandList className="max-h-[300px] overflow-y-auto">
            <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
              {isLoading ? 'Loading users...' : 'No user found.'}
            </CommandEmpty>

            <CommandGroup>
              {filteredUsers.map((user) => (
                <CommandItem
                  key={user.id}
                  value={`${user.name} ${user.email ?? ''}`}
                  onSelect={() => {
                    onSelectUser(user);
                    setOpen(false);
                  }}
                  className="cursor-pointer px-2 py-3 hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-medium truncate text-foreground">
                      {user.name}
                    </span>
                    {user.email && (
                      <span className="text-xs text-foreground/70 truncate">
                        {user.email}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
