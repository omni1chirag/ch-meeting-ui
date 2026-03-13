"use client";

import { SearchableSelect } from "@/components/fields/searchableSelect";
import { fetchMasterOptions } from "@/services/master-data.service";
import { useEffect, useState } from "react";
import { useParticipantLanguage } from "../_hook/useParticipantLanguage";

export function LanguageSelector({
  defaultLang,
}: {
  defaultLang?: string | null;
}) {
  const { language, changeLanguage } = useParticipantLanguage(defaultLang);

  const [languages, setLanguages] = useState<MasterOption[]>([]);
  const [loadingLanguages, setLoadingLanguages] = useState(true);

  useEffect(() => {
    async function loadLanguages() {
      try {
        const data = await fetchMasterOptions("LANGUAGE");
        setLanguages(data);
      } catch (err) {
        console.error("Failed to load languages", err);
      } finally {
        setLoadingLanguages(false);
      }
    }

    loadLanguages();
  }, []);

  return (
    <div className="flex items-center gap-2 p-1.5 rounded-lg ">
      <span className="text-xs text-muted-foreground uppercase px-1 font-bold">
        LN:
      </span>
      <span>
        <SearchableSelect
          value={language}
          disabled={loadingLanguages}
          side="top"
          placeholder={
            loadingLanguages ? "Loading languages..." : "Select language"
          }
          searchPlaceholder="Search language..."
          options={languages.map((lang) => ({
            value: lang.value,
            label: lang.label,
            icon: undefined,
            search: [
              lang.label,
              lang.value,
              lang.metadata?.nativeName, // 中文 / हिन्दी / Español
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase(),
          }))}
          onChange={(e: string) => changeLanguage(e)}
        />
      </span>
    </div>
  );
}
