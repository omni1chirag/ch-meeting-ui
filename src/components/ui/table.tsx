"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

function Table({
  className,
  container,
  ...props
}: React.ComponentProps<"table"> & { container?: string }) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "relative w-full min-w-150 h-full overflow-x-auto flex-1 min-h-0 overflow-y-auto border rounded-md scroll-area",
        container,
      )}
    >
      <table
        data-slot="table"
        className={cn(
          "caption-bottom text-sm w-full border-separate border-spacing-0",
          className,
        )}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "sticky top-0 z-10 w-full bg-blue-100 dark:bg-gray-900",
        className,
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "text-foreground h-10 px-3 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 *:[[role=checkbox]]:translate-y-0.5",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap wrap-break-word [&:has([role=checkbox])]:pr-0 *:[[role=checkbox]]:translate-y-0.5",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  );
}

function LoadingTableRow({ colSpan }: { colSpan: number }) {
  return (
    <TableRow className="text-center">
      <TableCell colSpan={colSpan} className="p-0">
        <div className="flex min-h-[60vh] w-full items-center justify-center">
          <span className="text-l text-muted-foreground  typing-dots">
            Loading.
          </span>
        </div>
      </TableCell>
    </TableRow>
  );
}

function EmptyTableRow({
  colSpan,
  message,
}: {
  colSpan: number;
  message?: string;
}) {
  return (
    <TableRow className="text-center">
      <TableCell colSpan={colSpan} className="p-0">
        <div className="flex min-h-[60vh] w-full items-center justify-center">
          <span className="text-l text-muted-foreground">
            {message || "No result found"}
          </span>
        </div>
      </TableCell>
    </TableRow>
  );
}

function Pagination({
  className,
  page,
  totalPages,
  onPageChange,
}: {
  className?: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages == 0) {
    return null;
  }
  return (
    <div
      className={cn(
        "mt-4 shrink-0 flex items-center justify-between",
        className,
      )}
    >
      <span className="text-sm text-muted-foreground">
        Page {page + 1} of {totalPages}
      </span>

      <div className="space-x-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function TruncatedWithTooltip({ text, lineClamp = 2 }: { text: string; lineClamp?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [isOverflow, setIsOverflow] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    setIsOverflow(el.scrollHeight > el.clientHeight);
  }, [text]);

  const clampedContent = (
    <div
      ref={ref}
      className="wrap-break-word w-full"
      style={{
        display: "-webkit-box",
        WebkitBoxOrient: "vertical",
        WebkitLineClamp: lineClamp,
        overflow: "hidden",
        whiteSpace: "normal",
        alignContent: "center",
      }}
    >
      {text}
    </div>
  );

  if (!isOverflow) {
    return clampedContent;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className="cursor-pointer wrap-break-word w-full"
            style={{
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: lineClamp,
              overflow: "hidden",
              whiteSpace: "normal",
              alignContent: "center",
            }}
          >
            {text}
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-sm wrap-break-word">
          {text}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}


export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  LoadingTableRow,
  EmptyTableRow,
  Pagination,
  TruncatedWithTooltip
};
