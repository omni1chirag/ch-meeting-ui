"use client";

import { loadChats } from "@/app/actions/chat-action";
import { useLivekitContext } from "@/components/context/livekit-context";
import {
  ChatMessageEvent,
  EVENT_CHAT_MESSAGE,
  EVENT_TRANSLATE_MESSAGE,
  TranslatedMessageEvent,
} from "@/components/event/event-type";
import { useEvent } from "@/components/event/use-event";
import { useThemeColor } from "@/components/themes/theme-color-provider";
import { ChatMessage } from "@/types/meeting";
import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";

export function useChatData() {
  const { chatColorTheme: chatColor } = useThemeColor();

  const {
    room,
    meetingId,
    participantLanguage,
    participantName,
    participantId,
  } = useLivekitContext();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendChat = () => {
    if (!room || !input.trim() || !participantId) return;

    const event: ChatMessage = {
      meetingId: meetingId,
      chatId: uuidv4(),
      senderId: participantId,
      senderName: participantName || "Unknown",
      message: input.trim(),
      sentAt: Date.now(),
      chatColor: chatColor,
      senderLanguage: participantLanguage,
    };

    setMessages((prev) => {
      if (prev.some((m) => m.chatId === event.chatId)) return prev;
      return [...prev, event];
    });

    room.localParticipant.publishData(
      new TextEncoder().encode(
        JSON.stringify({ type: "CHAT_MESSAGE", data: { ...event } })
      ),
      { reliable: true }
    );
    setInput("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  useEffect(() => {
    if (!meetingId || !participantId) return;
    const loadHistory = async () => {
      try {
        const history = await loadChats(meetingId, participantId);
        history.sort((a, b) => a.sentAt - b.sentAt);

        setMessages(history);
      } catch (err) {
        console.error("Failed to load chat history", err);
      }
    };
    loadHistory();
  }, [participantId, meetingId]);

  const handleTranslatedMessageEvent = ({ data }: TranslatedMessageEvent) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.chatId !== data.chatId) return msg;

        return {
          ...msg,
          translatedMessage: data.translatedMessage,
          translatedLanguage: data.translatedLanguage,
          isTranslated: true,
        };
      })
    );
  };

  useEvent<TranslatedMessageEvent>(
    EVENT_TRANSLATE_MESSAGE,
    handleTranslatedMessageEvent
  );

  const handleChatMessageEvent = ({ data }: ChatMessageEvent) => {
    const sourceLang = data.senderLanguage ?? "en";
    const translationNeeded = participantLanguage != sourceLang;
    const newMsg: ChatMessage = { ...data, translationNeeded };

    setMessages((prev) => [...prev, newMsg]);
  };

  useEvent<ChatMessageEvent>(EVENT_CHAT_MESSAGE, handleChatMessageEvent);
  return {
    meetingId,
    messages,
    setMessages,
    input,
    setInput,
    messagesEndRef,
    chatColor,
    participantId,
    participantName,
    participantLanguage,
    textareaRef,
    sendChat,
  };
}
