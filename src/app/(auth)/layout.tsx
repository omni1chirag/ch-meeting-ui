import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Communication Hub | Centralized Messaging",
  description:
    "A unified platform for managing all your communication channels in one place.",
};
const layout = ({ children }: { children: React.ReactNode }) => {
  return <div>{children}</div>;
};

export default layout;
