"use client";

import * as React from "react";
import { X, ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Participant } from "@/lib/validations/meeting";
import { v4 as uuidv4 } from "uuid";
import { useUser } from "../context/user-context";

interface ParticipantsSelectProps {
    readonly participants: Participant[];
    readonly value: Participant[];
    readonly onChange: (value: Participant[]) => void;
    readonly search: string;
    readonly onSearchChange: (value: string) => void;
    readonly error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ParticipantsSelect({
    participants,
    value,
    onChange,
    search,
    onSearchChange,
    error,
}: ParticipantsSelectProps) {

    const loggedInUserId = useUser()?.user?.userId;
    const [open, setOpen] = React.useState(false);

    const getParticipantKey = (p: Participant) =>
        p.uniqueId || p.participantId || p.userId || p.email;


    const selectedIds = React.useMemo(
        () => new Set(value.map((p) => getParticipantKey(p))),
        [value]
    );

    const toggleSelect = React.useCallback(
    (participant: Participant) => {
        const key = getParticipantKey(participant);
        const exists = selectedIds.has(key);

        if (exists) {
        onChange(value.filter((p) => getParticipantKey(p) !== key));
        } else {
        onChange([...value, participant]);
        onSearchChange("");
        }
    },
    [selectedIds, value, onChange, onSearchChange]
    );


    const handleCreateIfValidEmail = React.useCallback(() => {
        const trimmed = search.trim();
        if (!EMAIL_REGEX.test(trimmed)) return;

        const already = value.find((p) => p.email === trimmed);
        if (already) return;

        const newParticipant: Participant = {
            uniqueId: uuidv4(),
            name: trimmed,
            email: trimmed,
            isGuest: true,
        };

        onChange([...value, newParticipant]);
        onSearchChange("");
    }, [search, value, onChange, onSearchChange]);

    const filtered = React.useMemo(() => {
        const s = search.toLowerCase();
        if (!s) return participants;
        return participants.filter((p) => {
            return (
                p.name.toLowerCase().includes(s) ||
                p.email?.toLowerCase().includes(s) ||
                p.mobileNumber?.toLowerCase().includes(s) ||
                p.userName?.toLowerCase().includes(s)
            );
        });
    }, [participants, search]);

    const showCreateOption = React.useMemo(() => {
        const trimmed = search.trim();
        return (
            trimmed.length > 0 &&
            EMAIL_REGEX.test(trimmed) &&
            !participants.some((p) => p.email === trimmed) &&
            !value.some((p) => p.email === trimmed)
        );
    }, [search, participants, value]);

    return (
        <div className="space-y-2">
            {value.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {value.map((p) => (
                        p.userId !== loggedInUserId ?
                        <Badge
                            key={getParticipantKey(p)}
                            variant="secondary"
                            className="flex items-center gap-1 pl-2.5 pr-1.5 py-1"
                        >
                            <span className="text-xs">{p.userId ? p.name : p.email }</span>
                            <button
                                type="button"
                                onClick={() => toggleSelect(p)}
                                className="ml-1 rounded-full hover:bg-muted p-0.5 transition-colors"
                                aria-label={`Remove ${p.name}`}
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                        : <></>))}
                </div>
            )}

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className={cn(
                            "w-full justify-between font-normal",
                            error && "border-red-500 focus-visible:ring-red-500"
                        )}
                    >
                        {value.length === 0
                            ? "Search by email, phone, or username..."
                            : "Add more participants"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
                    <Command shouldFilter={false}>
                        <CommandInput
                            placeholder="Type email, phone, or username..."
                            value={search}
                            onValueChange={onSearchChange}
                        />
                        <CommandList>
                            <CommandEmpty>
                                {showCreateOption
                                    ? "Press Enter or click below to add this email."
                                    : "No participants found."}
                            </CommandEmpty>
                            <CommandGroup>
                                {filtered.map((p) => {
                                    const isSelected = selectedIds.has(p.uniqueId);
                                    const key = getParticipantKey(p);

                                    return (
                                        <CommandItem
                                            key={key}
                                            value={key}
                                            onSelect={() => toggleSelect(p)}
                                            className="cursor-pointer"
                                        >
                                            <div className="flex flex-col flex-1">
                                                <span className="font-medium">{p.name}</span>
                                                {(p.email || p.mobileNumber) && (
                                                    <span className="text-xs text-foreground/70">
                                                        {p.email || p.mobileNumber}
                                                    </span>
                                                )}
                                            </div>
                                            <Check
                                                className={cn(
                                                    "ml-auto h-4 w-4",
                                                    isSelected ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                        </CommandItem>
                                    );
                                })}

                                {showCreateOption && (
                                    <CommandItem
                                        value={`create-${search}`}
                                        onSelect={handleCreateIfValidEmail}
                                        className="cursor-pointer text-primary"
                                    >
                                        Add {search.trim()} as new email
                                    </CommandItem>
                                )}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {error && (
                <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
        </div>
    );
}