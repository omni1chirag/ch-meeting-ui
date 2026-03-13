"use client";

import { Button } from "@/components/ui/button";
import { getContrastRatio } from "@/components/ui/color-picker";
import { cn } from "@/lib/utils";
import { ChatMessage } from "@/types/meeting";
import { Languages, Send } from "lucide-react";
import { useChatData } from "../_hook/useChatData";

export default function Chat() {
  const {
    messages,
    input,
    setInput,
    messagesEndRef,
    participantId,
    textareaRef,
    sendChat,
  } = useChatData();

  return (
    <section className="flex size-full flex-col gap-4 relative">
      <div className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 py-3 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
            No messages yet. Start the conversation
          </div>
        ) : (
          messages.map((msg) => {
            return (
              <Message
                key={msg.chatId}
                msg={msg}
                userIdentity={participantId}
              />
            );
          })
        )}
        <div ref={messagesEndRef}></div>
      </div>
      <div className="shrink-0 border-t border-border bg-background p-3 flex gap-2 items-center">
        <textarea
          value={input}
          id="mesage"
          ref={textareaRef}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendChat();
            }
          }}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = "auto";

            const lineHeight = 24;
            const maxRows = 5;
            const maxHeight = lineHeight * maxRows;

            el.style.height = Math.min(el.scrollHeight, maxHeight) + "px";
          }}
          rows={1}
          placeholder="Type a message..."
          className="
              w-full resize-none bg-input border border-border rounded-md
              px-3 py-2 text-sm text-foreground leading-6 whitespace-pre-wrap wrap-break-word  overflow-y-auto
              [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <Button size="icon" onClick={sendChat}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </section>
  );
}

export function Message({
  msg,
  userIdentity,
}: {
  msg: ChatMessage;
  userIdentity: string | null;
}) {
  const isMine = msg.senderId === userIdentity;
  const initials = msg.senderName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const translationNeeded = msg.translationNeeded || msg.translatedMessage;
  const isTranslated = msg.isTranslated;

  return (
    <div className={`w-full flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`w-full flex gap-3 ${
          isMine ? "flex-row-reverse text-right" : "flex-row"
        }`}
      >
        <div
          style={{ backgroundColor: msg.chatColor }}
          className={`${cn(
            "w-8 h-8 rounded-full bg-accent flex items-center justify-center text-xs font-bold shrink-0",
            getContrastRatio(msg.chatColor)
          )}`}
        >
          {initials}
        </div>

        <div
          style={{ backgroundColor: msg.chatColor }}
          className={`max-w-[70%] rounded-lg px-3 py-2 text-sm ${
            isMine
              ? `${cn(getContrastRatio(msg.chatColor))}`
              : `${cn(
                  "bg-muted text-foreground",
                  getContrastRatio(msg.chatColor)
                )}`
          }`}
        >
          <div className="text-[12px] font-semibold opacity-80 mb-1">
            {msg.senderName}
          </div>
          <div className="full wrap-break-word whitespace-pre-wrap text-sm">
            {msg.message}
          </div>
          {!isMine && translationNeeded && (
            <div className="flex full mt-1 min-w-32 text-sm  border-t-2 pt-1">
              <Languages className="h-5 w-4 shrink-0" />
              {isTranslated ? (
                <span className="pl-2 ">{msg.translatedMessage}</span>
              ) : (
                <span className="pl-2 opacity-70 typing-dots">Translating</span>
              )}
            </div>
          )}

          <div className="text-[10px] opacity-60 mt-1">
            {new Date(msg.sentAt).toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
}
