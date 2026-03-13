"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PreJoinState = {
  micEnabled: boolean;
  camEnabled: boolean;
  audioInputId?: string;
  videoInputId?: string;
  audioOutputId?: string;

  displayName: string;

  set: (patch: Partial<PreJoinState>) => void;
  reset: () => void;
};

const initialState: Omit<PreJoinState, "set" | "reset"> = {
  micEnabled: true,
  camEnabled: true,
  displayName: "",
};

export const usePreJoinStore = create<PreJoinState>()(
  persist(
    (set) => ({
      ...initialState,

      set: (patch) =>
        set((state) => ({
          ...state,
          ...patch,
        })),

      reset: () => set(initialState),
    }),
    {
      name: "prejoin-config",
      version: 1,
    },
  ),
);
