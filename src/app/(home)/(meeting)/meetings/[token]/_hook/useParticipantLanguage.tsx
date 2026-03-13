import { useLivekitContext } from "@/components/context/livekit-context";
import { useCallback, useEffect, useRef } from "react";

export function useParticipantLanguage(defaultLang?: string | null) {
  const { localParticipant, updateMetadata, participantLanguage } =
    useLivekitContext();

  const defaultAppliedRef = useRef(false);

  useEffect(() => {
    if (!localParticipant || !defaultLang || defaultAppliedRef.current) return;
    updateMetadata({ lang: defaultLang });
    defaultAppliedRef.current = true;
  }, [defaultLang, localParticipant, updateMetadata]);

  const changeLanguage = useCallback(
    async (langCode: string) => {
      if (!localParticipant) return;

      await updateMetadata({ lang: langCode });
    },
    [localParticipant, updateMetadata],
  );

  return {
    language: participantLanguage,
    changeLanguage,
  };
}
