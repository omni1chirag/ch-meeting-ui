import { SessionUser } from "@/types/user";

export interface GuestFormState {
  firstName: string;
  lastName: string;
  setFirstName: (value: string) => void;
  setLastName: (value: string) => void;
}

export interface InviteHandlers {
  joinUser: () => Promise<void>;
  joinGuest: () => Promise<void>;
  login: () => void;
  signUp: () => void;
}

export interface JoinPanelProps {
  user: SessionUser | null;
  setUser: (user: SessionUser | null) => void;
  guestState: GuestFormState;
  handlers: InviteHandlers;
}

export interface JoinMediaPreferences {
  micEnabled: boolean;
  camEnabled: boolean;
}

export enum InviteMode {
  STRICT = "STRICT",
  OPEN = "OPEN",
}

export enum SessionState {
  SAME = "SAME",
  DIFFERENT = "DIFFERENT",
  NONE = "NONE",
}
export type InviteUIState = {
  canJoinAsUser: boolean;
  canJoinAsGuest: boolean;
  showLogin: boolean;
  showSignup: boolean;
  autoJoinAllowed: boolean;
  error?: "SESSION_MISMATCH";
};

export const INVITE_POLICY_MAP: Record<
  InviteMode,
  Record<SessionState, InviteUIState>
> = {
  [InviteMode.STRICT]: {
    [SessionState.SAME]: {
      canJoinAsUser: true,
      canJoinAsGuest: false,
      showLogin: false,
      showSignup: false,
      autoJoinAllowed: true,
    },
    [SessionState.DIFFERENT]: {
      canJoinAsUser: false,
      canJoinAsGuest: false,
      showLogin: true,
      showSignup: false,
      autoJoinAllowed: false,
      error: "SESSION_MISMATCH",
    },
    [SessionState.NONE]: {
      canJoinAsUser: false,
      canJoinAsGuest: false,
      showLogin: true,
      showSignup: false,
      autoJoinAllowed: false,
    },
  },

  [InviteMode.OPEN]: {
    [SessionState.SAME]: {
      canJoinAsUser: true,
      canJoinAsGuest: true,
      showLogin: true,
      showSignup: true,
      autoJoinAllowed: true,
    },
    [SessionState.DIFFERENT]: {
      canJoinAsUser: true,
      canJoinAsGuest: true,
      showLogin: true,
      showSignup: true,
      autoJoinAllowed: false,
    },
    [SessionState.NONE]: {
      canJoinAsUser: false,
      canJoinAsGuest: true,
      showLogin: true,
      showSignup: true,
      autoJoinAllowed: false,
    },
  },
};
