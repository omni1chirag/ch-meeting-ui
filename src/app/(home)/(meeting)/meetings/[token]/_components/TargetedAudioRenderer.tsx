"use client";

import { useLivekitContext } from "@/components/context/livekit-context";
import { AudioTrack, useTracks } from "@livekit/components-react";
import { Track } from "livekit-client";

const normalizeLang = (lang?: string | null) => {
  if (!lang) return "en";
  return lang.split("-")[0].toLowerCase().trim();
};

export function TargetedAudioRenderer() {
  const { participantLanguage } = useLivekitContext();
  
  const myLang = normalizeLang(participantLanguage);

  const tracks = useTracks(
    [
      { source: Track.Source.Microphone, withPlaceholder: false },
      { source: Track.Source.ScreenShareAudio, withPlaceholder: false },
    ],
    { onlySubscribed: true }
  );

  return (
    <>
      {tracks.map((trackRef) => {
        const { participant, source, publication } = trackRef;
        const trackIdentity = participant.identity;
        if (!publication) return null;
        if (participant.isLocal) return null;
        if (source === Track.Source.ScreenShareAudio) {
          return <AudioTrack key={publication.trackSid} trackRef={trackRef} />;
        }

        // --- AGENT TTS LOGIC ---
        if (trackIdentity.startsWith("agent-")) {
          const trackName = publication.trackName;
          const targetLang = `agent_tts_${myLang}`;

          if (trackName === targetLang) {
            return <AudioTrack key={publication.trackSid} trackRef={trackRef} />;
          }
          return null;
        }

        let speakerLang = "en";
        try {
          const meta = JSON.parse(participant.metadata || "{}");
          speakerLang = normalizeLang(meta.lang);
        } catch (e) {
          speakerLang = "en";
        }

        // If languages match -> Play Original
        // If languages differ -> Mute Original (Agent TTS will take over)
        if (speakerLang === myLang) {
          return <AudioTrack key={publication.trackSid} trackRef={trackRef} />;
        }

        return null;
      })}
    </>
  );
}
