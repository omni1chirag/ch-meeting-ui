"use client";

import { useEffect, useRef } from "react";
import { JoinMediaPreferences } from "../_type/invite.types";

interface UseMediaPreviewProps {
  preferences: JoinMediaPreferences;
  onChange: (prefs: JoinMediaPreferences) => void;
}

export function useMediaPreview({
  preferences,
  onChange,
}: UseMediaPreviewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (!active) return;

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        onChange({ micEnabled: false, camEnabled: false });
      }
    }

    init();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [onChange]);

  async function startCamera() {
    if (streamRef.current?.getVideoTracks().length) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });

    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }

  function stopCamera() {
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.stop();
    });

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    const audioTracks = streamRef.current?.getAudioTracks() ?? [];
    streamRef.current = audioTracks.length
      ? new MediaStream(audioTracks)
      : null;
  }

  const toggleCam = () => {
    if (preferences.camEnabled) {
      stopCamera();
    } else {
      startCamera();
    }

    onChange({
      ...preferences,
      camEnabled: !preferences.camEnabled,
    });
  };
  async function startMic() {
    if (streamRef.current?.getAudioTracks().length) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: false,
    });

    const tracks = [
      ...(streamRef.current?.getVideoTracks() ?? []),
      ...stream.getAudioTracks(),
    ];

    streamRef.current = new MediaStream(tracks);
  }

  function stopMic() {
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.stop();
    });

    const videoTracks = streamRef.current?.getVideoTracks() ?? [];
    streamRef.current = videoTracks.length
      ? new MediaStream(videoTracks)
      : null;
  }

  const toggleMic = () => {
    if (preferences.micEnabled) {
      stopMic();
    } else {
      startMic();
    }

    onChange({
      ...preferences,
      micEnabled: !preferences.micEnabled,
    });
  };

  return { videoRef, toggleCam, toggleMic };
}
