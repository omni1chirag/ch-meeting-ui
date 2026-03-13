"use client";

import {
  EVENT_REFERENCE_PANEL,
  ReferencePanelEvent,
} from "@/components/event/event-type";
import { useEvent } from "@/components/event/use-event";
import {
  BookOpen,
  History,
  KeyRound,
  ListChecks,
  MessageCircleQuestion,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { JSX, useState } from "react";

type ReferenceSection = {
  id: string;
  title: string;
  items: string[];
  icon?: JSX.Element;
};

type ContextCardProps = {
  title: string;
  contexts: string[];
  icon?: JSX.Element;
};
export function ReferenceContextPanel() {
  const [sectionMap, setSectionMap] = useState<Map<string, ReferenceSection>>(
    new Map(),
  );

  const SECTION_ICONS: Record<string, JSX.Element> = {
    documentation_and_faqs: <BookOpen className="h-4 w-4" />,
    best_practices: <ShieldCheck className="h-4 w-4" />,
    organizational_rules: <ListChecks className="h-4 w-4" />,
    past_meeting_insights: <History className="h-4 w-4" />,
    suggested_qa_responses: <MessageCircleQuestion className="h-4 w-4" />,
    keyword_triggered_knowledge: <KeyRound className="h-4 w-4" />,
    related_policies: <ScrollText className="h-4 w-4" />,
  };

  function prettifyTitle(key: string) {
    return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }

  const handleReferenceEvent = ({ data }: ReferencePanelEvent) => {
    setSectionMap((prev) => {
      const next = new Map(prev);

      Object.entries(data).forEach(([key, value]) => {
        if (!value || !Array.isArray(value)) return;

        switch (key) {
          case "documentation_and_faqs":
            next.set(key, {
              id: key,
              title: prettifyTitle(key),
              icon: SECTION_ICONS[key],
              items: value.map(
                (v: Record<string, string>) => `
                <div class="rounded-md border bg-muted/30 p-2 space-y-2">
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-semibold text-foreground">
                      ${v.title}
                    </span>
                  </div>

                  <p class="text-xs text-muted-foreground leading-relaxed">
                    ${v.summary}
                  </p>

                  <div class="text-[8px] tracking-wide text-muted-foreground/70">
                    Source: ${v.source}
                  </div>
                </div>
              `,
              ),
            });
            break;

          case "best_practices":
          case "past_meeting_insights":
            next.set(key, {
              id: key,
              title: prettifyTitle(key),
              icon: SECTION_ICONS[key],
              items: value.map(
                (v: Record<string, string>) => `
                <div class="rounded-md border bg-muted/30 p-2 text-sm leading-relaxed">
                  <span>${v.insight}</span>
                </div>
              `,
              ),
            });
            break;

          case "organizational_rules":
            next.set(key, {
              id: key,
              title: prettifyTitle(key),
              icon: SECTION_ICONS[key],
              items: value.map(
                (v: Record<string, string>) => `
                <div class="flex items-start gap-2 rounded-md border bg-muted/30 p-2 text-sm">
                  <span>✔</span>
                  <span>${v.rule}</span>
                </div>
              `,
              ),
            });
            break;
          case "related_policies":
            next.set(key, {
              id: key,
              title: prettifyTitle(key),
              icon: SECTION_ICONS[key],
              items: value.map(
                (v: Record<string, string>) => `
                <div class="flex items-start gap-2 rounded-md border bg-muted/30 p-2 text-sm">
                  <span>${v.policies}</span>
                </div>
              `,
              ),
            });
            break;

          case "suggested_qa_responses":
            next.set(key, {
              id: key,
              title: prettifyTitle(key),
              icon: SECTION_ICONS[key],
              items: value.map(
                (v: Record<string, string>) => `
                <div class="rounded-md border bg-muted/30 p-2 text-sm space-y-1">
                  <div class="font-medium">
                    Q: ${v.question}
                  </div>
                  <div class="text-muted-foreground pl-1">
                    – ${v.response}
                  </div>
                </div>
              `,
              ),
            });
            break;

          case "keyword_triggered_knowledge":
            next.set(key, {
              id: key,
              title: prettifyTitle(key),
              icon: SECTION_ICONS[key],
              items: value.map(
                (v: Record<string, string>) => `
                <div class="rounded-md border bg-muted/30 p-2 text-sm">
                  <span class="font-medium">${v.keyword}:</span>
                  <span class="ml-1 text-muted-foreground">
                    ${v.explanation}
                  </span>
                </div>
              `,
              ),
            });
            break;

          default:
            next.set(key, {
              id: key,
              title: prettifyTitle(key),
              icon: SECTION_ICONS[key],
              items: value.map(
                (v: unknown) =>
                  `<div class="rounded-md border bg-muted/30 p-2 text-sm space-y-1">${JSON.stringify(
                    v,
                  )}</div>`,
              ),
            });
        }
      });

      return next;
    });
  };

  useEvent<ReferencePanelEvent>(EVENT_REFERENCE_PANEL, handleReferenceEvent);

  const sections = Array.from(sectionMap.values());

  return (
    <div className="space-y-4">
      {sections?.map((section) => (
        <ContextCard
          key={section.id}
          title={section.title}
          icon={section.icon}
          contexts={section.items}
        />
      ))}
    </div>
  );
}

export function ContextCard({ title, contexts, icon }: ContextCardProps) {
  if (!contexts.length) return null;

  return (
    <div className="rounded-lg border bg-background p-2.5">
      <div className="mb-2 flex items-center gap-2">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <ul className="space-y-3 pl-0.5 text-sm text-muted-foreground">
        {contexts.map((ctx, idx) => (
          <li
            key={`${title}-${idx}`}
            dangerouslySetInnerHTML={{ __html: ctx }}
          ></li>
        ))}
      </ul>
    </div>
  );
}
