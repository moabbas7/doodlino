"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Bookmark, Heart, MessageCircle, MoreHorizontal, Repeat2, Share } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface GradientPost {
  author: string;
  handle: string;
  avatar: string;
  verified?: boolean;
  content: string;
  image?: { src: string; alt: string };
  timestamp: string;
  views?: number;
  replies: number;
  reposts: number;
  likes: number;
}

export type PostAction = "reply" | "repost" | "like" | "bookmark" | "share" | "more";

export interface GradientPostCardProps {
  post?: GradientPost;
  /** Two or three CSS colours for the gradient frame. */
  gradient?: string[];
  defaultLiked?: boolean;
  defaultReposted?: boolean;
  defaultBookmarked?: boolean;
  onAction?: (action: PostAction, active?: boolean) => void;
  className?: string;
}

const DEFAULT_POST: GradientPost = {
  author: "Maya Okafor",
  handle: "mayabuilds",
  avatar: "https://i.pravatar.cc/96?img=47",
  verified: true,
  content:
    "Shipped dark mode for our whole design system today. 214 components, zero hard-coded colours. The trick was treating every surface as a token from day one. #designsystems",
  timestamp: "9:42 AM · Mar 14, 2026",
  views: 48210,
  replies: 86,
  reposts: 312,
  likes: 2480,
};

function compact(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

function renderContent(text: string) {
  return text.split(/(\s+)/).map((part, i) =>
    /^[#@]\w+/.test(part) ? (
      <span key={i} className="font-medium text-sky-600 dark:text-sky-400">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function Count({ value }: { value: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-flex h-5 min-w-[2ch] overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduce ? { opacity: 0 } : { y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: -12, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {compact(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function GradientPostCard({
  post = DEFAULT_POST,
  gradient = ["#f472b6", "#a78bfa", "#38bdf8"],
  defaultLiked = false,
  defaultReposted = false,
  defaultBookmarked = false,
  onAction,
  className,
}: GradientPostCardProps) {
  const reduce = useReducedMotion();
  const [liked, setLiked] = useState(defaultLiked);
  const [reposted, setReposted] = useState(defaultReposted);
  const [saved, setSaved] = useState(defaultBookmarked);

  const likes = post.likes + (liked ? 1 : 0);
  const reposts = post.reposts + (reposted ? 1 : 0);

  const btn =
    "group inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm text-muted-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

  return (
    <article
      className={cn("relative w-full max-w-lg rounded-[1.75rem] p-[1.5px] shadow-xl shadow-black/5", className)}
      style={{ backgroundImage: `linear-gradient(135deg, ${gradient.join(", ")})` }}
      aria-label={`Post by ${post.author}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] opacity-40 blur-2xl"
        style={{ backgroundImage: `linear-gradient(135deg, ${gradient.join(", ")})` }}
      />
      <div className="relative overflow-hidden rounded-[calc(1.75rem-1.5px)] bg-card p-5 text-card-foreground sm:p-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-[0.12]"
          style={{ backgroundImage: `linear-gradient(180deg, ${gradient[0]}, transparent)` }}
        />
        <header className="relative flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.avatar} alt={post.author} width={44} height={44} className="size-11 rounded-full object-cover ring-2 ring-background" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="truncate font-semibold">{post.author}</span>
              {post.verified && <BadgeCheck className="size-4 shrink-0 fill-sky-500 text-white dark:text-card" aria-label="Verified" />}
            </div>
            <span className="text-sm text-muted-foreground">@{post.handle}</span>
          </div>
          <button type="button" aria-label="More options" onClick={() => onAction?.("more")} className={cn(btn, "hover:bg-muted hover:text-foreground")}>
            <MoreHorizontal className="size-4" />
          </button>
        </header>

        <p className="relative mt-4 text-[15px] leading-relaxed whitespace-pre-line sm:text-base">{renderContent(post.content)}</p>

        {post.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image.src} alt={post.image.alt} width={800} height={450} className="mt-4 aspect-video w-full rounded-2xl border border-border object-cover" />
        )}

        <p className="mt-4 text-sm text-muted-foreground">
          <time>{post.timestamp}</time>
          {post.views != null && (
            <>
              {" · "}
              <span className="font-medium text-foreground tabular-nums">{compact(post.views)}</span> views
            </>
          )}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-2" role="group" aria-label="Post actions">
          <button type="button" aria-label={`Reply, ${post.replies} replies`} onClick={() => onAction?.("reply")} className={cn(btn, "hover:bg-sky-500/10 hover:text-sky-500")}>
            <MessageCircle className="size-[18px]" />
            <Count value={post.replies} />
          </button>
          <button
            type="button"
            aria-pressed={reposted}
            aria-label={`Repost, ${reposts} reposts`}
            onClick={() => {
              setReposted((v) => !v);
              onAction?.("repost", !reposted);
            }}
            className={cn(btn, "hover:bg-emerald-500/10 hover:text-emerald-500", reposted && "text-emerald-500")}
          >
            <motion.span animate={reduce ? undefined : { rotate: reposted ? 180 : 0 }} transition={{ duration: 0.35 }} className="inline-flex">
              <Repeat2 className="size-[18px]" />
            </motion.span>
            <Count value={reposts} />
          </button>
          <button
            type="button"
            aria-pressed={liked}
            aria-label={`Like, ${likes} likes`}
            onClick={() => {
              setLiked((v) => !v);
              onAction?.("like", !liked);
            }}
            className={cn(btn, "hover:bg-rose-500/10 hover:text-rose-500", liked && "text-rose-500")}
          >
            <motion.span
              animate={reduce ? undefined : liked ? { scale: [1, 1.35, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              className="inline-flex"
            >
              <Heart className={cn("size-[18px]", liked && "fill-current")} />
            </motion.span>
            <Count value={likes} />
          </button>
          <div className="flex items-center">
            <button
              type="button"
              aria-pressed={saved}
              aria-label={saved ? "Remove bookmark" : "Bookmark"}
              onClick={() => {
                setSaved((v) => !v);
                onAction?.("bookmark", !saved);
              }}
              className={cn(btn, "hover:bg-sky-500/10 hover:text-sky-500", saved && "text-sky-500")}
            >
              <Bookmark className={cn("size-[18px]", saved && "fill-current")} />
            </button>
            <button type="button" aria-label="Share" onClick={() => onAction?.("share")} className={cn(btn, "hover:bg-sky-500/10 hover:text-sky-500")}>
              <Share className="size-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
