// Shared by every preview frame: React, Motion and the small runtime that mounts a demo.
import * as motionReact from "motion/react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const React = require("react");
const ReactDOM = require("react-dom");
const ReactDOMClient = require("react-dom/client");
const jsx = require("react/jsx-runtime");

const V = (window.__V = {});
V["react"] = React;
V["react-dom"] = ReactDOM;
V["react-dom/client"] = ReactDOMClient;
V["react/jsx-runtime"] = jsx;
V["motion/react"] = motionReact;
V["framer-motion"] = motionReact;
V["clsx"] = { clsx, default: clsx };
V["tailwind-merge"] = { twMerge };
V["@/lib/utils"] = { cn: (...inputs) => twMerge(clsx(inputs)) };

const report = (message) => {
  (window.__errors ||= []).push(String(message));
  document.documentElement.setAttribute("data-error", "1");
  try { parent.postMessage({ type: "doodlino:error", message: String(message) }, "*"); } catch {}
};

class Boundary extends React.Component {
  constructor(p) { super(p); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { report("render: " + (error && error.message ? error.message : error)); }
  render() {
    if (this.state.failed) return React.createElement("p", { style: { font: "14px system-ui", color: "#71717a", padding: 24 } }, "This preview could not start.");
    return this.props.children;
  }
}

V.mount = (Demo, Wrapper) => {
  const el = document.getElementById("root");
  if (typeof Demo !== "function" && !(Demo && Demo.$$typeof)) { report("demo has no default export"); return; }
  // Before the first paint: does the demo fill the whole frame (a hero, a full page)? Then it gets no stage padding.
  const measure = () => {
    const first = el.firstElementChild;
    if (!first) return;
    const full = first.offsetHeight >= window.innerHeight - 2 || Array.from(el.children).some((c) => getComputedStyle(c).position === "fixed" && c.offsetHeight >= window.innerHeight - 2);
    if (full) document.documentElement.setAttribute("data-full", "1");
  };
  const mo = new MutationObserver(() => { mo.disconnect(); measure(); });
  mo.observe(el, { childList: true });
  let tree = React.createElement(Demo);
  if (Wrapper) tree = React.createElement(Wrapper, null, tree);
  ReactDOMClient.createRoot(el, { onUncaughtError: (e) => report("uncaught: " + (e && e.message)) }).render(
    React.createElement(Boundary, null, tree),
  );
  requestAnimationFrame(() => { try { parent.postMessage({ type: "doodlino:ready" }, "*"); } catch {} });
};
