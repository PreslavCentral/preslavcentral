"use client";

import { createContext, useContext } from "react";
import type english from "./en.json";

export type Messages = typeof english;
const MessagesContext = createContext<Messages | null>(null);
export const MessagesProvider = MessagesContext.Provider;

export function useMessages() {
  const messages = useContext(MessagesContext);
  if (!messages) throw new Error("Missing language provider");
  return messages;
}

export function Heading({ text }: { text: string }) {
  const [start, emphasis] = text.split("*");
  return <h2>{start}<em>{emphasis}</em></h2>;
}
