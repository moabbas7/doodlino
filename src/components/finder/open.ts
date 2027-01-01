"use client";
/** Opens the chat finder from anywhere, optionally with a first message. The finder listens for this event. */
export const FINDER_OPEN = "doodlino:finder";
export const openFinder = (query = "") => window.dispatchEvent(new CustomEvent(FINDER_OPEN, { detail: query }));
