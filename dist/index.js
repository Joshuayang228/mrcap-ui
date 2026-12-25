import React, { forwardRef, createContext, useRef, useImperativeHandle, useState, useCallback, useId, useLayoutEffect, useEffect, useContext, useMemo, Fragment as Fragment$1 } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, Check, Search, ArrowLeft, X, AlertCircle, Copy, Download, Loader2, Info, CircleAlert, XCircle, MousePointerClick, Save, ExternalLink, Plus } from 'lucide-react';

// src/components/ActionButton.tsx
var SIZE_CLASSES = {
  sm: { height: "min-h-7", pad: "px-2.5", text: "text-[length:var(--type-meta)]" },
  md: { height: "min-h-8", pad: "px-3", text: "text-[length:var(--type-caption)]" },
  lg: { height: "min-h-9", pad: "px-4", text: "text-[length:var(--type-body)]" },
  xl: { height: "min-h-[var(--mobile-button)] min-w-[var(--mobile-touch)]", pad: "px-5", text: "text-[length:var(--type-title)]" }
};
var ActionButton = forwardRef(function ActionButton2({
  children,
  tone = "neutral",
  size = "md",
  variant = "default",
  padding = "default",
  busy = false,
  busyLabel = "\u5904\u7406\u4E2D\u2026",
  className = "",
  style,
  disabled,
  ...props
}, ref) {
  const colors = variant === "solid" ? tone === "accent" ? { color: "var(--bg-primary)", background: "var(--accent-emphasis)", borderColor: "transparent" } : tone === "danger" ? { color: "var(--bg-primary)", background: "var(--danger)", borderColor: "transparent" } : { color: "var(--bg-primary)", background: "var(--text-primary)", borderColor: "transparent" } : tone === "accent" ? { color: "var(--accent-fg)", background: "var(--accent-subtle)", borderColor: "transparent" } : tone === "danger" ? {
    color: "var(--danger)",
    background: "color-mix(in srgb, var(--danger) 10%, transparent)",
    borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)"
  } : variant === "plain" ? { color: "var(--text-secondary)", borderColor: "transparent" } : { color: "var(--text-secondary)", borderColor: "var(--border-color)" };
  const interactiveHover = variant === "solid" ? "hover:brightness-95" : tone === "neutral" ? "bg-transparent hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)] focus-visible:bg-[var(--hover-overlay)]" : "hover:brightness-95";
  const sz = SIZE_CLASSES[size];
  return /* @__PURE__ */ jsx(
    "button",
    {
      ...props,
      "data-action-size": size,
      "data-action-padding": padding,
      ref,
      type: props.type ?? "button",
      disabled: disabled || busy,
      "aria-busy": props["aria-busy"] ?? (busy || void 0),
      className: `foundation-action-button inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded border font-normal transition ${sz.text} ${sz.height} ${padding === "none" ? "p-0" : sz.pad} ${interactiveHover} disabled:cursor-not-allowed disabled:opacity-45 ${className}`.trim(),
      style: { ...colors, ...style },
      children: busy ? /* @__PURE__ */ jsxs("span", { className: "grid", children: [
        /* @__PURE__ */ jsx("span", { className: "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 opacity-0", "aria-hidden": "true", children }),
        /* @__PURE__ */ jsx("span", { className: "col-start-1 row-start-1", children: busyLabel })
      ] }) : children
    }
  );
});
var OverlayParent = createContext(null);
var stack = [];
var lockCount = 0;
var previousOverflow = "";
var focusable = "button:enabled, input:enabled, textarea:enabled, select:enabled, a[href], [tabindex]";
function handleKey(event) {
  const top = stack.at(-1);
  if (!top || event.defaultPrevented || event.isComposing) return;
  if (event.key === "Escape") {
    event.preventDefault();
    if (!event.repeat) top.dismiss?.();
  } else if (event.key === "Tab" && top.dialog) {
    const targets = Array.from(top.dialog.querySelectorAll(focusable)).filter((el) => el.tabIndex >= 0 && !el.matches(":disabled") && !el.closest('[hidden], [inert], [aria-hidden="true"]') && el.getClientRects().length);
    const first = targets[0] ?? top.dialog;
    const last = targets.at(-1) ?? top.dialog;
    if (!targets.includes(document.activeElement) || document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      const target = event.shiftKey ? last : first;
      target.focus();
    }
  }
}
function useOverlay(open, dismiss, modal = false, contained = false) {
  const parent = useContext(OverlayParent);
  const ref = useRef(null);
  const layer = useMemo(() => ({ parent, dialog: null }), [parent]);
  const previousRef = useRef(null);
  const committedOpenRef = useRef(false);
  const strictFocusRef = useRef(null);
  if (open && !committedOpenRef.current && typeof document !== "undefined") {
    const active = document.activeElement;
    if (!ref.current?.contains(active)) previousRef.current = active;
  }
  useLayoutEffect(() => {
    layer.dismiss = dismiss;
  }, [layer, dismiss]);
  useLayoutEffect(() => {
    if (!open) {
      committedOpenRef.current = false;
      previousRef.current = null;
      strictFocusRef.current = null;
      return;
    }
    committedOpenRef.current = true;
    const previous = previousRef.current ?? document.activeElement;
    const resumeFocus = strictFocusRef.current;
    strictFocusRef.current = null;
    const lock = modal && !contained;
    if (lock && lockCount++ === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    const child = stack.findIndex((item) => item.parent === layer);
    if (!stack.length) window.addEventListener("keydown", handleKey);
    stack.splice(child < 0 ? stack.length : child, 0, layer);
    layer.dialog = modal ? ref.current : null;
    if (layer.dialog && child < 0) {
      if (resumeFocus && layer.dialog.contains(resumeFocus)) {
        resumeFocus.focus({ preventScroll: true });
      } else if (!layer.dialog.contains(document.activeElement)) {
        layer.dialog.focus({ preventScroll: true });
      }
    }
    return () => {
      committedOpenRef.current = false;
      const innerFocused = layer.dialog && document.activeElement instanceof HTMLElement && layer.dialog.contains(document.activeElement) ? document.activeElement : null;
      if (lock && --lockCount === 0) document.body.style.overflow = previousOverflow;
      const wasTop = stack.at(-1) === layer;
      stack.splice(stack.indexOf(layer), 1);
      if (!stack.length) window.removeEventListener("keydown", handleKey);
      if (wasTop && modal && previous instanceof HTMLElement && previous.isConnected) {
        strictFocusRef.current = innerFocused;
        previous.focus({ preventScroll: true });
      }
      layer.dialog = null;
    };
  }, [layer, open, modal, contained]);
  let depth = 0;
  if (!contained) {
    let cursor = parent;
    while (cursor) {
      depth += 1;
      cursor = cursor.parent;
    }
  }
  const raised = depth > 0;
  const modalZIndex = raised ? `calc(var(--z-modal) + ${Math.min(depth, 9)})` : void 0;
  return { layer, ref, raised, modalZIndex };
}
function ActionSheet({
  open,
  onClose,
  title,
  description,
  actions,
  cancelLabel = "\u53D6\u6D88",
  contained = false
}) {
  const { layer, ref, modalZIndex } = useOverlay(open, onClose, true, contained);
  if (!open || !contained && typeof document === "undefined") return null;
  const sheet = /* @__PURE__ */ jsx(OverlayParent.Provider, { value: layer, children: /* @__PURE__ */ jsx(
    "div",
    {
      className: `${contained ? "absolute" : "fixed"} inset-0 z-[var(--z-drawer)] flex items-end justify-center bg-black/35 px-2.5`,
      style: {
        paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))",
        zIndex: modalZIndex
      },
      onMouseDown: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
      "data-foundation": "action-sheet-backdrop",
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          ref,
          tabIndex: -1,
          role: "dialog",
          "aria-modal": "true",
          "aria-label": typeof title === "string" ? title : "\u64CD\u4F5C\u83DC\u5355",
          "data-foundation": "action-sheet",
          className: "flex max-h-full w-full max-w-md flex-col gap-[var(--mobile-group-gap)]",
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                className: "min-h-0 overflow-y-auto overscroll-contain rounded-[var(--radius-card)] backdrop-blur-xl",
                style: { background: "color-mix(in srgb, var(--card-bg) 94%, transparent)" },
                children: [
                  title || description ? /* @__PURE__ */ jsxs("div", { className: "space-y-1 px-[var(--mobile-inset)] py-3.5 text-center", children: [
                    title ? /* @__PURE__ */ jsx("div", { className: "text-[length:var(--type-caption)] font-semibold", style: { color: "var(--text-muted)" }, children: title }) : null,
                    description ? /* @__PURE__ */ jsx("div", { className: "text-[length:var(--type-meta)] leading-relaxed", style: { color: "var(--text-muted)" }, children: description }) : null
                  ] }) : null,
                  actions.map((action, idx) => {
                    const showDivider = idx > 0 || Boolean(title || description);
                    return /* @__PURE__ */ jsxs(
                      "button",
                      {
                        type: "button",
                        disabled: action.disabled,
                        onClick: () => {
                          if (action.disabled) return;
                          onClose();
                          action.onSelect();
                        },
                        className: "relative flex min-h-[var(--mobile-action)] w-full cursor-pointer items-center justify-center gap-2 px-[var(--mobile-inset)] py-3 text-center transition hover:bg-[var(--hover-overlay)] active:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45",
                        style: {
                          color: action.tone === "danger" ? "var(--danger)" : "var(--text-primary)"
                        },
                        children: [
                          showDivider ? /* @__PURE__ */ jsx(
                            "span",
                            {
                              className: "pointer-events-none absolute top-0 right-0 left-0 h-[0.5px]",
                              style: { background: "color-mix(in srgb, var(--border-color) 55%, transparent)" },
                              "aria-hidden": "true"
                            }
                          ) : null,
                          action.icon ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0", "aria-hidden": "true", children: action.icon }) : null,
                          /* @__PURE__ */ jsxs("span", { className: "min-w-0 break-words", children: [
                            /* @__PURE__ */ jsx("span", { className: "block text-[length:var(--type-title)] font-normal leading-[1.5]", children: action.label }),
                            action.description ? /* @__PURE__ */ jsx("span", { className: "mt-[var(--mobile-text-gap)] block text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: action.description }) : null
                          ] })
                        ]
                      },
                      action.id
                    );
                  })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "flex min-h-[var(--mobile-action)] w-full cursor-pointer items-center shrink-0 justify-center rounded-[var(--radius-card)] text-[length:var(--type-title)] font-semibold transition hover:bg-[var(--hover-overlay)] active:bg-[var(--hover-overlay)]",
                style: {
                  background: "var(--card-bg)",
                  color: "var(--text-primary)"
                },
                children: cancelLabel
              }
            )
          ]
        }
      )
    }
  ) });
  return contained ? sheet : createPortal(sheet, document.body);
}
var SIZE_STYLES = {
  xs: { box: 24, text: "text-[length:var(--type-meta)]", dot: 6 },
  sm: { box: 32, text: "text-[length:var(--type-caption)]", dot: 8 },
  md: { box: 38, text: "text-[length:var(--type-control)]", dot: 9 },
  lg: { box: 48, text: "text-[length:calc(var(--type-title)*16/15)]", dot: 10 },
  xl: { box: 64, text: "text-[length:calc(var(--type-title)*20/15)]", dot: 12 }
};
var STATUS_COLOR = {
  online: "var(--success)",
  busy: "var(--warning)",
  offline: "var(--text-muted)"
};
function Avatar({ src, name, size = "md", status, className = "" }) {
  const [failed, setFailed] = useState(false);
  const sz = SIZE_STYLES[size];
  const initial = Array.from(name.trim())[0]?.toUpperCase() || "?";
  return /* @__PURE__ */ jsxs(
    "span",
    {
      "data-foundation": "avatar",
      className: `relative inline-flex shrink-0 items-center justify-center rounded-full border font-medium select-none ${sz.text} ${className}`.trim(),
      style: {
        width: sz.box,
        height: sz.box,
        borderColor: "var(--border-subtle)",
        background: "var(--accent-subtle)",
        color: "var(--accent-fg)"
      },
      "aria-label": name,
      children: [
        src && !failed ? /* @__PURE__ */ jsx(
          "img",
          {
            src,
            alt: name,
            onError: () => setFailed(true),
            className: "h-full w-full rounded-full object-cover"
          }
        ) : /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: initial }),
        status ? /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: "absolute right-0 bottom-0 rounded-full border-2",
            style: {
              width: sz.dot,
              height: sz.dot,
              background: STATUS_COLOR[status],
              borderColor: "var(--card-bg)"
            }
          }
        ) : null
      ]
    }
  );
}
function Badge({ children, tone = "neutral", className = "" }) {
  const colors = tone === "accent" ? { background: "var(--accent-subtle)", color: "var(--accent-fg)" } : tone === "success" || tone === "warning" || tone === "danger" ? { background: `color-mix(in srgb, var(--${tone}) 15%, transparent)`, color: `var(--${tone})` } : { background: "var(--bg-tertiary)", color: "var(--text-secondary)" };
  return /* @__PURE__ */ jsx(
    "span",
    {
      "data-foundation": "badge",
      className: `inline-flex min-h-5 max-w-full items-center rounded-full px-2 py-0.5 text-[length:var(--type-meta)] font-medium leading-[var(--line-height-meta)] ${className}`.trim(),
      style: colors,
      children
    }
  );
}
function BottomTabBar({
  items,
  activeId,
  onSelect,
  ariaLabel = "\u5E95\u90E8\u5BFC\u822A",
  fixed = false,
  className = ""
}) {
  return /* @__PURE__ */ jsx(
    "nav",
    {
      "aria-label": ariaLabel,
      "data-foundation": "bottom-tab-bar",
      className: `${fixed ? "fixed inset-x-0 bottom-0" : "sticky bottom-0"} z-[var(--z-sticky)] w-full shrink-0 border-t backdrop-blur-md ${className}`.trim(),
      style: {
        paddingBottom: "env(safe-area-inset-bottom)",
        background: "color-mix(in srgb, var(--card-bg) 94%, transparent)",
        borderColor: "var(--border-subtle)"
      },
      children: /* @__PURE__ */ jsx(
        "div",
        {
          className: "grid min-h-[var(--mobile-tabs)] items-stretch",
          style: { gridTemplateColumns: `repeat(${Math.max(1, items.length)}, minmax(0, 1fr))` },
          children: items.map((item) => {
            const active = item.id === activeId;
            return /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                disabled: item.disabled,
                "aria-current": active ? "page" : void 0,
                onClick: () => !item.disabled && onSelect(item.id),
                className: "relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 px-1 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40",
                style: { color: active ? "var(--accent-fg)" : "var(--text-muted)" },
                children: [
                  /* @__PURE__ */ jsxs("span", { className: "relative flex h-6 w-6 items-center justify-center", "aria-hidden": "true", children: [
                    item.icon,
                    item.badge === true ? /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "absolute top-0 right-0 h-2 w-2 rounded-full",
                        style: { background: "var(--danger)" }
                      }
                    ) : typeof item.badge === "number" && item.badge > 0 ? /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "absolute -top-1 -right-2.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[length:var(--type-meta)] font-semibold leading-4 text-white",
                        style: { background: "var(--danger)" },
                        children: item.badge > 99 ? "99+" : item.badge
                      }
                    ) : null
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: `max-w-full truncate text-[length:var(--type-meta)] leading-tight ${active ? "font-semibold" : "font-normal"}`, children: item.label })
                ]
              },
              item.id
            );
          })
        }
      )
    }
  );
}
var Button = forwardRef(function Button2(props, ref) {
  return /* @__PURE__ */ jsx(ActionButton, { ...props, ref });
});
var CheckboxField = forwardRef(function CheckboxField2({ label, wrapperClassName = "", className = "", style, disabled, ...props }, ref) {
  const input = /* @__PURE__ */ jsx(
    "input",
    {
      ...props,
      ref,
      type: "checkbox",
      disabled,
      className: `h-[16px] w-[16px] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 ${className}`.trim(),
      style: { accentColor: "var(--accent-emphasis)", ...style }
    }
  );
  if (label !== void 0 && label !== null) {
    return /* @__PURE__ */ jsxs(
      "label",
      {
        "data-foundation": "checkbox-label",
        className: `inline-flex items-center gap-2 text-[length:var(--type-control)] leading-[var(--line-height-control)] ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${wrapperClassName}`.trim(),
        style: { color: "var(--text-primary)" },
        children: [
          input,
          /* @__PURE__ */ jsx("span", { children: label })
        ]
      }
    );
  }
  return input;
});
function computeViewportSafePosition(anchor, options) {
  const vw = options.viewport?.width ?? (typeof window !== "undefined" ? window.innerWidth : 1280);
  const vh = options.viewport?.height ?? (typeof window !== "undefined" ? window.innerHeight : 800);
  const gap = options.gap ?? 6;
  const margin = options.margin ?? 12;
  const preferredSide = options.preferredSide ?? "right";
  const clampX = (raw) => Math.max(margin, Math.min(Math.max(margin, vw - options.width - margin), Math.round(raw)));
  const clampY = (raw) => Math.max(margin, Math.min(Math.max(margin, vh - options.estimatedHeight - margin), Math.round(raw)));
  if (preferredSide === "right" || preferredSide === "left") {
    const fitsRight = anchor.right + gap + options.width <= vw - margin;
    const fitsLeft = anchor.left - gap - options.width >= margin;
    const side2 = preferredSide === "right" ? fitsRight || !fitsLeft ? "right" : "left" : fitsLeft || !fitsRight ? "left" : "right";
    const rawLeft = side2 === "right" ? anchor.right + gap : anchor.left - options.width - gap;
    return {
      side: side2,
      left: clampX(rawLeft),
      top: clampY(anchor.top - 4)
    };
  }
  const fitsBottom = anchor.bottom + gap + options.estimatedHeight <= vh - margin;
  const fitsTop = anchor.top - gap - options.estimatedHeight >= margin;
  const side = preferredSide === "bottom" ? fitsBottom || !fitsTop ? "bottom" : "top" : fitsTop || !fitsBottom ? "top" : "bottom";
  const rawTop = side === "bottom" ? anchor.bottom + gap : anchor.top - options.estimatedHeight - gap;
  return {
    side,
    top: clampY(rawTop),
    left: clampX(anchor.left)
  };
}
var PLACEMENT_CLASSES = {
  "top-left": "absolute bottom-full left-0 mb-1.5",
  "top-right": "absolute bottom-full right-0 mb-1.5",
  "bottom-left": "absolute top-full left-0 mt-1",
  "bottom-right": "absolute top-full right-0 mt-1",
  fixed: "fixed"
};
function PopoverSurface({
  open,
  onClose,
  containerRef,
  placement = "bottom-left",
  portal = false,
  anchorRect,
  preferredSide = "right",
  width = 240,
  estimatedHeight = 260,
  gap = 6,
  role,
  ariaLabel,
  ariaBusy,
  closeOnOutsideClick = true,
  closeOnEscape = true,
  stopPropagation = true,
  testId,
  className = "",
  style,
  onMouseEnter,
  onMouseLeave,
  onKeyDown,
  children
}) {
  const panelRef = useRef(null);
  const { layer, raised } = useOverlay(open && Boolean(onClose), closeOnEscape ? onClose : void 0);
  useEffect(() => {
    if (!open || !onClose) return;
    const handleMouseDown = (event) => {
      if (!closeOnOutsideClick) return;
      const target = event.target;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (containerRef?.current?.contains(target)) return;
      onClose();
    };
    if (closeOnOutsideClick) document.addEventListener("mousedown", handleMouseDown);
    return () => {
      if (closeOnOutsideClick) document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [open, onClose, containerRef, closeOnOutsideClick]);
  if (!open) return null;
  const computedPortalPos = portal && anchorRect ? computeViewportSafePosition(anchorRect, { width, estimatedHeight, gap, preferredSide }) : null;
  const placementClass = portal ? PLACEMENT_CLASSES.fixed : PLACEMENT_CLASSES[placement];
  const content = /* @__PURE__ */ jsx(OverlayParent.Provider, { value: layer, children: /* @__PURE__ */ jsx(
    "div",
    {
      ref: panelRef,
      role,
      "aria-label": ariaLabel,
      "aria-busy": ariaBusy,
      "data-testid": testId,
      onMouseEnter,
      onMouseLeave,
      onKeyDown,
      onMouseDown: (event) => {
        if (stopPropagation) event.stopPropagation();
      },
      onClick: (event) => {
        if (stopPropagation) event.stopPropagation();
      },
      className: `${placementClass} motion-popover ${raised ? "z-[var(--z-overlay-select)]" : "z-[var(--z-popover)]"} rounded-lg border p-1 shadow-lg ${className}`,
      style: {
        borderColor: "var(--border-color)",
        background: "var(--dropdown-bg)",
        ...computedPortalPos ? { top: computedPortalPos.top, left: computedPortalPos.left, width } : {},
        ...style
      },
      children
    }
  ) });
  if (portal && typeof document !== "undefined") {
    return createPortal(content, document.body);
  }
  return content;
}
var FloatingMenuItem = forwardRef(function FloatingMenuItem2({
  active = false,
  danger = false,
  disabled = false,
  icon,
  trailing,
  title,
  description,
  role = "menuitem",
  ariaChecked,
  ariaExpanded,
  ariaHasPopup,
  autoFocus,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  testId,
  className = "",
  children
}, ref) {
  const color = danger ? "var(--danger)" : active ? "var(--accent-fg)" : "var(--text-secondary)";
  const background = active ? danger ? "color-mix(in srgb, var(--danger) 12%, transparent)" : "var(--accent-subtle)" : void 0;
  return /* @__PURE__ */ jsxs(
    "button",
    {
      ref,
      type: "button",
      role,
      "data-foundation": "floating-menu-item",
      "aria-checked": ariaChecked,
      "aria-expanded": ariaExpanded,
      "aria-haspopup": ariaHasPopup,
      disabled,
      autoFocus,
      "data-testid": testId,
      title,
      onClick,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      className: `flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[length:var(--type-caption)] transition focus-visible:bg-[var(--hover-overlay)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${active ? "" : "hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)]"} ${className}`,
      style: { color, background },
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 items-center gap-2", children: [
          icon && /* @__PURE__ */ jsx("span", { className: "shrink-0", children: icon }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("div", { className: "truncate font-medium", children }),
            description && /* @__PURE__ */ jsx("div", { className: "truncate text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: description })
          ] })
        ] }),
        trailing && /* @__PURE__ */ jsx("span", { className: "shrink-0", children: trailing })
      ]
    }
  );
});
function Combobox({
  options,
  value,
  onChange,
  placeholder = "\u8BF7\u9009\u62E9\u2026",
  searchPlaceholder = "\u641C\u7D22\u9009\u9879\u2026",
  emptyText = "\u65E0\u5339\u914D\u9879",
  disabled = false,
  ariaLabel,
  className = ""
}) {
  const [requested, setOpen] = useState(false);
  const open = requested && !disabled;
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const [query, setQuery] = useState("");
  const [activeValue, setActiveValue] = useState();
  const [rect, setRect] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const selectedOption = useMemo(() => options.find((o) => o.value === value), [options, value]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q) || (o.description?.toLowerCase().includes(q) ?? false)
    );
  }, [options, query]);
  const enabled = filtered.filter((opt) => !opt.disabled);
  const activeIdx = Math.max(0, enabled.findIndex((opt) => opt.value === activeValue));
  const active = enabled[activeIdx];
  const closeAndFocus = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };
  useOverlay(open, closeAndFocus);
  useEffect(() => {
    if (open) panelRef.current?.querySelector("[data-highlighted]")?.scrollIntoView?.({ block: "nearest" });
  }, [open, rect, active, filtered]);
  useEffect(() => {
    if (!open) {
      setActiveValue(void 0);
      setQuery("");
      return;
    }
    const el = triggerRef.current;
    if (el) {
      const box = el.getBoundingClientRect();
      const width = Math.max(box.width, 220);
      const pos = computeViewportSafePosition(box, {
        width,
        estimatedHeight: 260,
        preferredSide: "bottom",
        gap: 6
      });
      setRect({ top: pos.top, left: pos.left, width });
    }
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    const onDown = (e) => {
      const target = e.target;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);
  const commit = (opt) => {
    if (disabled || opt.disabled) return;
    closeAndFocus();
    onChange(opt.value);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        ref: triggerRef,
        type: "button",
        role: "combobox",
        "aria-expanded": open,
        "aria-haspopup": "listbox",
        "aria-label": ariaLabel,
        disabled,
        onClick: () => !disabled && setOpen((v) => !v),
        "data-foundation": "combobox",
        className: `foundation-text-field foundation-text-field-outlined inline-flex min-h-8 w-full min-w-0 cursor-pointer items-center justify-between gap-2 px-3 text-left text-[length:var(--type-caption)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim(),
        style: { color: selectedOption ? "var(--text-primary)" : "var(--text-muted)" },
        children: [
          /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: selectedOption?.label ?? placeholder }),
          /* @__PURE__ */ jsx(
            ChevronDown,
            {
              size: 14,
              className: `shrink-0 transition-transform ${open ? "rotate-180" : ""}`,
              style: { color: "var(--text-muted)" },
              "aria-hidden": "true"
            }
          )
        ]
      }
    ),
    open && rect && typeof document !== "undefined" ? createPortal(
      /* @__PURE__ */ jsxs(
        "div",
        {
          ref: panelRef,
          className: "motion-popover fixed z-[var(--z-overlay-select)] overflow-hidden rounded-lg border p-1 shadow-lg",
          style: {
            top: rect.top,
            left: rect.left,
            width: rect.width,
            background: "var(--dropdown-bg)",
            borderColor: "var(--border-color)"
          },
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                className: "mb-1 flex items-center gap-2 border-b px-2 py-1.5",
                style: { borderColor: "var(--border-subtle)" },
                children: [
                  /* @__PURE__ */ jsx(Search, { size: 13, style: { color: "var(--text-muted)" }, "aria-hidden": "true" }),
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      ref: inputRef,
                      type: "text",
                      value: query,
                      onChange: (e) => {
                        setActiveValue(void 0);
                        setQuery(e.target.value);
                      },
                      onKeyDown: (e) => {
                        if (e.nativeEvent.isComposing) return;
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          if (enabled[activeIdx + 1]) setActiveValue(enabled[activeIdx + 1].value);
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          if (activeIdx > 0) setActiveValue(enabled[activeIdx - 1].value);
                        } else if (e.key === "Enter" && active) {
                          e.preventDefault();
                          commit(active);
                        }
                      },
                      placeholder: searchPlaceholder,
                      className: "min-w-0 flex-1 bg-transparent text-[length:var(--type-caption)] outline-none placeholder:text-[var(--text-muted)]",
                      style: { color: "var(--text-primary)" }
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsx("div", { role: "listbox", "data-foundation": "select-options", className: "max-h-56 overflow-y-auto scrollbar-hover", children: filtered.length === 0 ? /* @__PURE__ */ jsx("div", { className: "px-2.5 py-4 text-center text-[length:var(--type-caption)]", style: { color: "var(--text-muted)" }, children: emptyText }) : filtered.map((opt) => {
              const selected = opt.value === value;
              const highlighted = opt === active;
              return /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  role: "option",
                  "aria-selected": selected,
                  disabled: opt.disabled,
                  "data-highlighted": highlighted || void 0,
                  onMouseEnter: () => !opt.disabled && setActiveValue(opt.value),
                  onClick: () => commit(opt),
                  className: "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[length:var(--type-caption)] transition disabled:cursor-not-allowed disabled:opacity-45",
                  style: {
                    background: selected ? "var(--accent-subtle)" : highlighted ? "var(--hover-overlay)" : void 0,
                    color: selected ? "var(--accent-fg)" : "var(--text-primary)"
                  },
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
                      /* @__PURE__ */ jsx("div", { className: "truncate font-medium", children: opt.label }),
                      opt.description ? /* @__PURE__ */ jsx("div", { className: "truncate text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: opt.description }) : null
                    ] }),
                    selected ? /* @__PURE__ */ jsx(Check, { size: 13, className: "shrink-0", "aria-hidden": "true" }) : null
                  ]
                },
                opt.value
              );
            }) })
          ]
        }
      ),
      document.body
    ) : null
  ] });
}
function ModalShell({
  open,
  onClose,
  ariaLabel,
  closeOnBackdrop = true,
  closeOnEscape = true,
  backdropTone = "subtle",
  barePanel = false,
  testId,
  className = "",
  panelClassName = "",
  panelStyle,
  children
}) {
  const { layer, ref, modalZIndex } = useOverlay(open, closeOnEscape ? onClose : void 0, true);
  if (!open) return null;
  const backdropStyle = backdropTone === "dim" ? { background: "rgba(0, 0, 0, 0.56)" } : { background: "color-mix(in srgb, #000 38%, transparent)" };
  const modal = /* @__PURE__ */ jsx(OverlayParent.Provider, { value: layer, children: /* @__PURE__ */ jsx(
    "div",
    {
      className: `fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 backdrop-blur-sm ${className}`,
      style: {
        paddingTop: "max(1rem, env(safe-area-inset-top))",
        paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
        zIndex: modalZIndex,
        ...backdropStyle
      },
      "data-testid": testId,
      onMouseDown: (event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      },
      children: barePanel ? /* @__PURE__ */ jsx("div", { ref, tabIndex: -1, role: "dialog", "aria-modal": "true", "aria-label": ariaLabel, className: panelClassName, style: panelStyle, children }) : /* @__PURE__ */ jsx(
        "div",
        {
          ref,
          tabIndex: -1,
          role: "dialog",
          "aria-modal": "true",
          "aria-label": ariaLabel,
          className: `w-full rounded-[var(--radius-card)] border shadow-2xl ${panelClassName}`,
          style: {
            borderColor: "var(--border-color)",
            background: "var(--card-bg)",
            color: "var(--text-primary)",
            ...panelStyle
          },
          children
        }
      )
    }
  ) });
  if (typeof document !== "undefined") {
    return createPortal(modal, document.body);
  }
  return modal;
}
function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  icon,
  tone = "accent",
  confirmLabel = "\u786E\u8BA4",
  cancelLabel = "\u53D6\u6D88",
  confirmIcon,
  confirmDisabled = false,
  closeOnBackdrop = true,
  closeOnEscape = true,
  footerLeft,
  testId,
  maxWidthClassName = "max-w-[440px]",
  children
}) {
  const iconColor = tone === "danger" ? "var(--danger)" : tone === "warning" ? "var(--warning)" : "var(--accent)";
  return /* @__PURE__ */ jsx(
    ModalShell,
    {
      open,
      onClose,
      ariaLabel: title,
      closeOnBackdrop,
      closeOnEscape,
      testId,
      panelClassName: `${maxWidthClassName} p-5 shadow-xl`,
      children: /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
          icon && /* @__PURE__ */ jsx(
            "span",
            {
              className: "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
              style: {
                background: `color-mix(in srgb, ${iconColor} 12%, transparent)`,
                color: iconColor
              },
              "aria-hidden": "true",
              children: icon
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("h3", { className: "text-[length:var(--type-body)] font-semibold leading-snug", style: { color: "var(--text-primary)" }, children: title }),
            description && /* @__PURE__ */ jsx("div", { className: "mt-1.5 text-[length:var(--type-control)] leading-5", style: { color: "var(--text-secondary)" }, children: description })
          ] })
        ] }),
        children,
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 pt-1", children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-0 text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: footerLeft }),
          /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-2", children: [
            /* @__PURE__ */ jsx(ActionButton, { variant: "default", onClick: onClose, children: cancelLabel }),
            /* @__PURE__ */ jsxs(
              ActionButton,
              {
                variant: "solid",
                tone: tone === "danger" ? "danger" : "accent",
                disabled: confirmDisabled,
                onClick: onConfirm,
                children: [
                  confirmIcon,
                  /* @__PURE__ */ jsx("span", { children: confirmLabel })
                ]
              }
            )
          ] })
        ] })
      ] })
    }
  );
}
function Kbd({ children, className = "" }) {
  return /* @__PURE__ */ jsx(
    "kbd",
    {
      className: `rounded px-1.5 py-0.5 font-mono text-[length:var(--type-meta)] ${className}`,
      style: { background: "var(--bg-secondary)", color: "var(--text-secondary)" },
      children
    }
  );
}
var POSITION_MAP = {
  bottom: {
    start: "left-0 top-full mt-1.5",
    center: "left-1/2 top-full mt-1.5 -translate-x-1/2",
    end: "right-0 top-full mt-1.5"
  },
  top: {
    start: "bottom-full left-0 mb-1.5",
    center: "bottom-full left-1/2 mb-1.5 -translate-x-1/2",
    end: "bottom-full right-0 mb-1.5"
  },
  right: {
    start: "left-full top-0 ml-2",
    center: "left-full top-1/2 ml-2 -translate-y-1/2",
    end: "bottom-0 left-full ml-2"
  },
  left: {
    start: "right-full top-0 mr-2",
    center: "right-full top-1/2 mr-2 -translate-y-1/2",
    end: "bottom-0 right-full mr-2"
  }
};
function Tooltip({
  label,
  shortcut,
  side = "bottom",
  align = "start",
  disabled = false,
  className = "",
  children
}) {
  const posClass = POSITION_MAP[side][align];
  return /* @__PURE__ */ jsxs("div", { className: `group/tooltip relative inline-flex items-center ${className}`, children: [
    children,
    !disabled && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "tooltip",
        className: `pointer-events-none absolute z-[var(--z-popover)] hidden items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-sm)] border px-2 py-1 text-[length:var(--type-meta)] font-medium shadow-md backdrop-blur-md group-hover/tooltip:inline-flex group-focus-within/tooltip:inline-flex ${posClass}`,
        style: {
          borderColor: "var(--border-color)",
          background: "color-mix(in srgb, var(--dropdown-bg, var(--card-bg)) 96%, transparent)",
          color: "var(--text-primary)"
        },
        children: [
          /* @__PURE__ */ jsx("span", { children: label }),
          shortcut && /* @__PURE__ */ jsx(Kbd, { children: shortcut })
        ]
      }
    )
  ] });
}
function CommandPalette({
  open,
  onClose,
  items,
  placeholder = "\u8F93\u5165\u547D\u4EE4\u6216\u641C\u7D22\u52A8\u4F5C\u2026",
  emptyText = "\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u547D\u4EE4",
  ariaLabel = "\u547D\u4EE4\u9762\u677F"
}) {
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState();
  const listId = useId();
  const inputRef = useRef(null);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const haystack = [item.label, item.group, item.description, ...item.keywords ?? []].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query]);
  const activeIdx = Math.max(0, filtered.findIndex((item) => item.id === activeId));
  const currentId = filtered[activeIdx]?.id;
  useEffect(() => {
    setActiveId(open ? currentId : void 0);
  }, [open, currentId, activeId]);
  useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    } else {
      setQuery("");
    }
  }, [open]);
  useEffect(() => {
    if (open && currentId !== void 0) {
      document.getElementById(listId + "-" + activeIdx)?.scrollIntoView?.({ block: "nearest" });
    }
  }, [open, currentId, activeIdx, listId]);
  const execute = (item) => {
    onClose();
    item.onSelect();
  };
  return /* @__PURE__ */ jsxs(
    ModalShell,
    {
      open,
      onClose,
      ariaLabel,
      panelClassName: "w-full max-w-lg overflow-hidden p-0",
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: "flex items-center gap-2.5 border-b px-4 py-3",
            style: { borderColor: "var(--border-subtle)" },
            "data-foundation": "command-palette",
            children: [
              /* @__PURE__ */ jsx(Search, { size: 15, style: { color: "var(--text-muted)" }, "aria-hidden": "true" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref: inputRef,
                  type: "text",
                  value: query,
                  "aria-label": ariaLabel,
                  "aria-controls": listId,
                  "aria-activedescendant": currentId === void 0 ? void 0 : listId + "-" + activeIdx,
                  onChange: (e) => {
                    setQuery(e.target.value);
                    setActiveId(void 0);
                  },
                  onKeyDown: (e) => {
                    if (e.nativeEvent.isComposing) return;
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setActiveId(filtered[Math.min(filtered.length - 1, activeIdx + 1)]?.id);
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setActiveId(filtered[Math.max(0, activeIdx - 1)]?.id);
                    } else if (e.key === "Enter" && filtered[activeIdx]) {
                      e.preventDefault();
                      execute(filtered[activeIdx]);
                    }
                  },
                  placeholder,
                  className: "min-w-0 flex-1 bg-transparent text-[length:var(--type-body)] outline-none placeholder:text-[var(--text-muted)]",
                  style: { color: "var(--text-primary)" }
                }
              ),
              /* @__PURE__ */ jsx(Kbd, { children: "Esc" })
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "max-h-80 overflow-y-auto p-1.5 scrollbar-hover", role: "listbox", id: listId, "aria-label": ariaLabel, children: filtered.length === 0 ? /* @__PURE__ */ jsx("div", { className: "py-8 text-center text-[length:var(--type-caption)]", style: { color: "var(--text-muted)" }, children: emptyText }) : filtered.map((item, idx) => {
          const active = idx === activeIdx;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              role: "option",
              "aria-selected": active,
              id: listId + "-" + idx,
              tabIndex: -1,
              onMouseEnter: () => setActiveId(item.id),
              onClick: () => execute(item),
              className: "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition",
              style: {
                background: active ? "var(--accent-subtle)" : void 0,
                color: active ? "var(--accent-fg)" : "var(--text-primary)"
              },
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2.5", children: [
                  item.icon ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0 opacity-80", "aria-hidden": "true", children: item.icon }) : null,
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsx("div", { className: "truncate text-[length:var(--type-control)] font-medium", children: item.label }),
                    item.description ? /* @__PURE__ */ jsx("div", { className: "truncate text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: item.description }) : null
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-2", children: [
                  item.group ? /* @__PURE__ */ jsx("span", { className: "text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: item.group }) : null,
                  item.shortcut ? /* @__PURE__ */ jsx(Kbd, { children: item.shortcut }) : null
                ] })
              ]
            },
            item.id
          );
        }) })
      ]
    }
  );
}
function ConfirmPanel({ title, description, confirmLabel, cancelLabel = "\u53D6\u6D88", busy = false, icon, onConfirm, onCancel }) {
  const descriptionId = useId();
  return /* @__PURE__ */ jsxs("section", { role: "group", "aria-label": title, "aria-describedby": descriptionId, "aria-busy": busy, className: "rounded-[var(--radius-md)] border p-3", style: { borderColor: "var(--border-subtle)", background: "var(--card-bg)" }, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 gap-3", children: [
      icon && /* @__PURE__ */ jsx("span", { className: "mt-0.5 shrink-0", style: { color: "var(--danger)" }, "aria-hidden": "true", children: icon }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsx("div", { className: "break-words text-[length:var(--type-caption)] font-medium", style: { color: "var(--text-primary)" }, children: title }),
        /* @__PURE__ */ jsx("p", { id: descriptionId, className: "mt-1 whitespace-pre-wrap break-words text-[length:var(--type-meta)] leading-5", style: { color: "var(--text-muted)" }, children: description })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap justify-end gap-2", children: [
      /* @__PURE__ */ jsx(ActionButton, { size: "sm", onClick: onCancel, disabled: busy, children: cancelLabel }),
      /* @__PURE__ */ jsx(ActionButton, { size: "sm", tone: "danger", "aria-label": confirmLabel, onClick: onConfirm, disabled: busy, children: /* @__PURE__ */ jsxs("span", { className: "grid", children: [
        /* @__PURE__ */ jsx("span", { className: "col-start-1 row-start-1", style: { visibility: busy ? "hidden" : "visible" }, children: confirmLabel }),
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "col-start-1 row-start-1", style: { visibility: busy ? "visible" : "hidden" }, children: "\u5904\u7406\u4E2D\u2026" })
      ] }) })
    ] })
  ] });
}
function ContextMenu({
  items,
  children,
  width = 200,
  className = ""
}) {
  const [pos, setPos] = useState(null);
  const menuRef = useRef(null);
  const handleContextMenu = (e) => {
    e.preventDefault();
    const estimatedHeight = Math.min(320, items.length * 36 + 16);
    const left = Math.max(8, Math.min(e.clientX, window.innerWidth - width - 8));
    const top = Math.max(8, Math.min(e.clientY, window.innerHeight - estimatedHeight - 8));
    setPos({ top, left });
  };
  const { raised } = useOverlay(Boolean(pos), () => setPos(null));
  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onDown = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      close();
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);
  return /* @__PURE__ */ jsxs("div", { onContextMenu: handleContextMenu, className, "data-foundation": "context-menu-host", children: [
    children,
    pos && typeof document !== "undefined" ? createPortal(
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: menuRef,
          role: "menu",
          "data-foundation": "context-menu",
          className: `motion-popover fixed ${raised ? "z-[var(--z-overlay-select)]" : "z-[var(--z-popover)]"} rounded-lg border p-1 shadow-lg`,
          style: {
            top: pos.top,
            left: pos.left,
            width,
            background: "var(--dropdown-bg)",
            borderColor: "var(--border-color)"
          },
          children: items.map((item) => /* @__PURE__ */ jsxs("div", { children: [
            item.dividerBefore ? /* @__PURE__ */ jsx("div", { className: "my-1 h-px", style: { background: "var(--border-subtle)" } }) : null,
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                disabled: item.disabled,
                onClick: () => {
                  if (item.disabled) return;
                  setPos(null);
                  item.onSelect();
                },
                className: "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[length:var(--type-control)] transition hover:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45",
                style: {
                  color: item.tone === "danger" ? "var(--danger)" : "var(--text-primary)"
                },
                children: [
                  /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
                    item.icon ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0 opacity-80", "aria-hidden": "true", children: item.icon }) : null,
                    /* @__PURE__ */ jsx("span", { className: "truncate", children: item.label })
                  ] }),
                  item.shortcut ? /* @__PURE__ */ jsx(Kbd, { children: item.shortcut }) : null
                ]
              }
            )
          ] }, item.id))
        }
      ),
      document.body
    ) : null
  ] });
}
function EmptyState({
  title,
  description,
  action,
  icon,
  variant = "card",
  as = "section",
  testId,
  className = "",
  centerWithoutAction = true
}) {
  const Tag2 = as;
  if (variant === "minimal") {
    return /* @__PURE__ */ jsxs(
      Tag2,
      {
        className: `my-auto flex flex-col items-center justify-center px-6 py-10 text-center select-none ${className}`,
        "aria-label": title,
        "data-testid": testId,
        children: [
          icon && /* @__PURE__ */ jsx(
            "div",
            {
              className: "mb-3 flex h-10 w-10 items-center justify-center rounded-full",
              style: {
                background: "color-mix(in srgb, var(--bg-secondary) 85%, transparent)",
                color: "var(--text-muted)"
              },
              "aria-hidden": "true",
              children: icon
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "text-[length:var(--type-body)] font-medium", style: { color: "var(--text-primary)" }, children: title }),
          /* @__PURE__ */ jsx("p", { className: "mt-1.5 max-w-sm whitespace-pre-wrap break-words text-[length:var(--type-caption)] leading-5", style: { color: "var(--text-muted)" }, children: description }),
          action && /* @__PURE__ */ jsx("div", { className: "mt-4 flex min-h-7 items-center justify-center gap-2", children: action })
        ]
      }
    );
  }
  const balanced = centerWithoutAction && !action;
  return /* @__PURE__ */ jsxs(
    Tag2,
    {
      className: `flex min-h-28 flex-col items-center justify-center rounded-xl border px-6 py-8 text-center ${className}`,
      style: { borderColor: "var(--border-color)", background: "var(--bg-secondary)" },
      "aria-label": title,
      "data-testid": testId,
      children: [
        balanced && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "h-[22px] shrink-0" }),
        icon && /* @__PURE__ */ jsx(
          "div",
          {
            className: "mb-2.5 flex h-9 w-9 items-center justify-center rounded-full",
            style: { background: "color-mix(in srgb, var(--bg-tertiary) 75%, transparent)", color: "var(--text-muted)" },
            "aria-hidden": "true",
            children: icon
          }
        ),
        /* @__PURE__ */ jsx("p", { className: "text-sm font-medium", style: { color: "var(--text-primary)" }, children: title }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 max-w-xl whitespace-pre-wrap break-words text-[length:var(--type-caption)] leading-5", style: { color: "var(--text-muted)" }, children: description }),
        balanced ? /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "h-[22px] shrink-0" }) : /* @__PURE__ */ jsx("div", { className: "mt-4 flex min-h-7 items-center justify-center gap-2", children: action })
      ]
    }
  );
}
function DataTable({
  columns,
  data,
  getRowKey,
  onRowClick,
  emptyTitle = "\u6682\u65E0\u8BB0\u5F55",
  emptyDescription = "\u5F53\u524D\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u6570\u636E\u3002",
  compact = false,
  className = ""
}) {
  if (data.length === 0) {
    return /* @__PURE__ */ jsx(EmptyState, { title: emptyTitle, description: emptyDescription });
  }
  const cellPad = compact ? "px-3 py-2" : "px-4 py-2.5";
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-foundation": "data-table",
      className: `w-full overflow-x-auto rounded-[var(--radius-card)] border ${className}`.trim(),
      style: { borderColor: "var(--border-subtle)", background: "var(--card-bg)" },
      children: /* @__PURE__ */ jsxs("table", { className: "w-full border-collapse text-left text-[length:var(--type-control)]", children: [
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { style: { background: "var(--bg-secondary)" }, children: columns.map((col) => /* @__PURE__ */ jsx(
          "th",
          {
            className: `whitespace-nowrap border-b font-medium ${cellPad} ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}`,
            style: {
              width: col.width,
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)"
            },
            children: col.header
          },
          col.key
        )) }) }),
        /* @__PURE__ */ jsx("tbody", { children: data.map((row, rowIdx) => /* @__PURE__ */ jsx(
          "tr",
          {
            tabIndex: onRowClick ? 0 : void 0,
            onKeyDown: onRowClick ? (event) => {
              if (event.target !== event.currentTarget || event.repeat) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onRowClick(row, rowIdx);
              }
            } : void 0,
            onClick: onRowClick ? (event) => {
              const target = event.target;
              if (event.defaultPrevented || !(target instanceof Element) || !event.currentTarget.contains(target)) return;
              const control = target.closest('button,a,input,select,textarea,label,summary,[contenteditable],[tabindex],[role="button"],[role="switch"],[role="checkbox"],[role="link"]');
              if (!control || control === event.currentTarget) onRowClick(row, rowIdx);
            } : void 0,
            className: `border-b last:border-b-0 transition-colors ${onRowClick ? "cursor-pointer hover:bg-[var(--hover-overlay)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]" : ""}`,
            style: { borderColor: "var(--border-subtle)" },
            children: columns.map((col) => /* @__PURE__ */ jsx(
              "td",
              {
                className: `align-middle ${cellPad} ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}`,
                style: { color: "var(--text-primary)" },
                children: col.render(row, rowIdx)
              },
              col.key
            ))
          },
          getRowKey(row, rowIdx)
        )) })
      ] })
    }
  );
}
var IconButton = forwardRef(function IconButton2({ label, children, size = 28, className = "", title, style, ...props }, ref) {
  const dimension = size === 44 ? "var(--mobile-touch)" : size;
  return /* @__PURE__ */ jsx(
    "button",
    {
      ...props,
      type: props.type ?? "button",
      "aria-label": label,
      title: title ?? label,
      ref,
      className: `foundation-icon-button inline-flex shrink-0 cursor-pointer items-center justify-center rounded transition active:bg-[var(--hover-overlay)] hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed ${className}`,
      style: { width: dimension, height: dimension, ...style },
      children
    }
  );
});
var ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
var WEEKDAYS = ["\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u65E5"];
function formatIsoDate(year, month, day) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function parseIsoDate(value) {
  const match = ISO_DATE_RE.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const probe = new Date(year, month - 1, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) {
    return null;
  }
  return { year, month, day };
}
function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(year, month - 1, 1 - startOffset + i);
    const cy = d.getFullYear();
    const cm = d.getMonth() + 1;
    const cd = d.getDate();
    cells.push({
      iso: formatIsoDate(cy, cm, cd),
      day: cd,
      inMonth: cy === year && cm === month
    });
  }
  return cells;
}
function getTodayIso() {
  const now = /* @__PURE__ */ new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
var DateField = forwardRef(function DateField2({
  value,
  onChange,
  id,
  name,
  placeholder = "\u9009\u62E9\u65E5\u671F",
  disabled = false,
  className = "",
  "aria-label": ariaLabel
}, forwardedRef) {
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  useImperativeHandle(forwardedRef, () => inputRef.current);
  const [open, setOpen] = useState(false);
  const [anchorRect, setAnchorRect] = useState(null);
  const todayIso = getTodayIso();
  const initial = parseIsoDate(value) ?? parseIsoDate(todayIso);
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const openPopover = useCallback(() => {
    if (disabled) return;
    const target = parseIsoDate(value) ?? parseIsoDate(getTodayIso());
    setViewYear(target.year);
    setViewMonth(target.month);
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setAnchorRect({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
    }
    setOpen(true);
  }, [disabled, value]);
  const closePopover = useCallback(() => {
    setOpen(false);
  }, []);
  const stepMonth = (delta) => {
    const next = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth() + 1);
  };
  const handleInputChange = (event) => {
    const nextValue = event.target.value;
    onChange(nextValue);
    const parsed = parseIsoDate(nextValue);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  };
  const selectedParsed = parseIsoDate(value);
  const selectedIso = selectedParsed ? formatIsoDate(selectedParsed.year, selectedParsed.month, selectedParsed.day) : "";
  const cells = buildCalendarGrid(viewYear, viewMonth);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: containerRef,
      className: `foundation-date-field relative inline-flex h-8 w-[138px] items-center rounded-[var(--radius-md)] border transition ${disabled ? "cursor-not-allowed opacity-50" : ""} ${className}`,
      style: {
        borderColor: open ? "var(--accent)" : "var(--border-color)",
        background: "transparent"
      },
      children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: inputRef,
            id,
            name,
            type: "text",
            inputMode: "numeric",
            autoComplete: "off",
            value,
            disabled,
            placeholder,
            "aria-label": ariaLabel,
            onChange: handleInputChange,
            onClick: () => {
              if (!open) openPopover();
            },
            onKeyDown: (event) => {
              if (event.key === "ArrowDown" && !open) {
                event.preventDefault();
                openPopover();
              } else if (event.key === "Escape" && open) {
                event.preventDefault();
                closePopover();
              }
            },
            className: "h-full min-w-0 flex-1 bg-transparent pl-2.5 pr-1 text-[length:var(--type-caption)] tabular-nums outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed",
            style: { color: "var(--text-primary)" }
          }
        ),
        /* @__PURE__ */ jsx(
          IconButton,
          {
            label: ariaLabel ? `\u6253\u5F00${ariaLabel}\u65E5\u5386` : "\u6253\u5F00\u65E5\u5386",
            size: 24,
            disabled,
            onMouseDown: (event) => event.preventDefault(),
            onClick: (event) => {
              event.preventDefault();
              if (open) closePopover();
              else openPopover();
            },
            className: "mr-0.5 shrink-0",
            style: { color: open ? "var(--accent-fg)" : "var(--text-muted)" },
            children: /* @__PURE__ */ jsx(Calendar, { size: 13 })
          }
        ),
        /* @__PURE__ */ jsxs(
          PopoverSurface,
          {
            open,
            onClose: closePopover,
            containerRef,
            portal: true,
            anchorRect,
            preferredSide: "bottom",
            width: 260,
            estimatedHeight: 296,
            role: "dialog",
            ariaLabel: ariaLabel ? `${ariaLabel}\u9762\u677F` : "\u9009\u62E9\u65E5\u671F",
            className: "p-3",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center justify-between gap-1", children: [
                /* @__PURE__ */ jsx(IconButton, { label: "\u4E0A\u4E2A\u6708", size: 24, onClick: () => stepMonth(-1), style: { color: "var(--text-secondary)" }, children: /* @__PURE__ */ jsx(ChevronLeft, { size: 14 }) }),
                /* @__PURE__ */ jsxs("span", { className: "text-[length:var(--type-control)] font-semibold", style: { color: "var(--text-primary)" }, children: [
                  viewYear,
                  "\u5E74 ",
                  viewMonth,
                  "\u6708"
                ] }),
                /* @__PURE__ */ jsx(IconButton, { label: "\u4E0B\u4E2A\u6708", size: 24, onClick: () => stepMonth(1), style: { color: "var(--text-secondary)" }, children: /* @__PURE__ */ jsx(ChevronRight, { size: 14 }) })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "mb-1 grid grid-cols-7 gap-0.5 text-center text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: WEEKDAYS.map((day) => /* @__PURE__ */ jsx("span", { className: "py-1", children: day }, day)) }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-7 gap-0.5", children: cells.map((cell) => {
                const isSelected = cell.iso === selectedIso;
                const isToday = cell.iso === todayIso;
                return /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    "aria-label": cell.iso,
                    "aria-pressed": isSelected,
                    onClick: () => {
                      onChange(cell.iso);
                      closePopover();
                    },
                    className: "flex h-8 w-full cursor-pointer items-center justify-center rounded-[var(--radius-md)] text-[length:var(--type-caption)] tabular-nums transition hover:bg-[var(--hover-overlay)] focus-visible:outline-none",
                    style: isSelected ? { background: "var(--accent-emphasis)", color: "var(--bg-primary)", fontWeight: 600 } : isToday ? { background: "var(--accent-subtle)", color: "var(--accent-fg)", fontWeight: 600 } : { color: cell.inMonth ? "var(--text-primary)" : "var(--text-muted)", opacity: cell.inMonth ? 1 : 0.45 },
                    children: cell.day
                  },
                  cell.iso
                );
              }) }),
              /* @__PURE__ */ jsxs("div", { className: "mt-2.5 flex items-center justify-between border-t pt-2", style: { borderColor: "var(--border-subtle)" }, children: [
                /* @__PURE__ */ jsx(
                  ActionButton,
                  {
                    variant: "plain",
                    size: "sm",
                    onClick: () => {
                      onChange(todayIso);
                      closePopover();
                    },
                    style: { color: "var(--accent-fg)" },
                    children: "\u4ECA\u5929"
                  }
                ),
                /* @__PURE__ */ jsx(
                  ActionButton,
                  {
                    variant: "plain",
                    size: "sm",
                    disabled: !value,
                    onClick: () => {
                      onChange("");
                      closePopover();
                    },
                    children: "\u6E05\u9664"
                  }
                )
              ] })
            ]
          }
        )
      ]
    }
  );
});

// src/shared/content-layout.ts
var SPACING = { tight: 8, compact: 12, normal: 16, relaxed: 20, wide: 24, message: 28, spacious: 32 };
var CONTENT_LAYOUT = { gutter: SPACING.normal, readingWidth: 672, sectionGap: SPACING.relaxed };
var Z_INDEX = {
  base: "var(--z-base)",
  sticky: "var(--z-sticky)",
  floating: "var(--z-floating)",
  drawer: "var(--z-drawer)",
  popover: "var(--z-popover)",
  modal: "var(--z-modal)",
  overlaySelect: "var(--z-overlay-select)",
  toast: "var(--z-toast)"
};
var LAYOUT_DENSITIES = {
  compact: { label: "\u7D27\u51D1", gutter: SPACING.compact, section: SPACING.compact, card: SPACING.compact },
  standard: { label: "\u6807\u51C6", gutter: SPACING.normal, section: SPACING.relaxed, card: SPACING.normal },
  relaxed: { label: "\u5BBD\u677E", gutter: SPACING.wide, section: SPACING.wide, card: SPACING.wide }
};
function layoutDensityStyle(id) {
  const density = LAYOUT_DENSITIES[id];
  return {
    "--layout-gutter-small": `${density.gutter}px`,
    "--layout-gutter-large": `${density.gutter}px`,
    "--layout-block": `${density.gutter}px`,
    "--layout-card-small": `${density.card}px`,
    "--layout-card-large": `${density.card}px`,
    "--layout-section": `${density.section}px`
  };
}
var LAYOUT_PROFILES = {
  chat: { label: "Chat", gutterSmall: SPACING.normal, gutterLarge: SPACING.wide, block: SPACING.spacious, section: SPACING.message, cardSmall: SPACING.normal, cardLarge: SPACING.normal, list: SPACING.compact, width: 800 },
  settings: { label: "\u8BBE\u7F6E", gutterSmall: SPACING.normal, gutterLarge: SPACING.wide, block: SPACING.relaxed, section: SPACING.normal, cardSmall: SPACING.normal, cardLarge: SPACING.relaxed, list: SPACING.compact, width: 768 },
  world: { label: "\u4EBA\u7269\u4E16\u754C", gutterSmall: SPACING.normal, gutterLarge: SPACING.normal, block: SPACING.normal, section: SPACING.relaxed, cardSmall: SPACING.normal, cardLarge: SPACING.normal, list: SPACING.compact, width: CONTENT_LAYOUT.readingWidth },
  workspace: { label: "\u5DE5\u4F5C\u533A", gutterSmall: SPACING.compact, gutterLarge: SPACING.normal, block: SPACING.normal, section: SPACING.compact, cardSmall: SPACING.compact, cardLarge: SPACING.compact, list: SPACING.tight, width: null }
};
function layoutProfileStyle(id) {
  const profile = LAYOUT_PROFILES[id];
  return {
    "--layout-gutter-small": `${profile.gutterSmall}px`,
    "--layout-gutter-large": `${profile.gutterLarge}px`,
    "--layout-block": `${profile.block}px`,
    "--layout-section": `${profile.section}px`,
    "--layout-card-small": `${profile.cardSmall}px`,
    "--layout-card-large": `${profile.cardLarge}px`,
    "--layout-list": `${profile.list}px`,
    "--layout-width": profile.width === null ? "none" : `${profile.width}px`,
    "--layout-memory-card": `${SPACING.normal}px`,
    "--layout-post-padding": `${profile.cardSmall}px`
  };
}
var LAYOUT_CLASSES = {
  gutter: "px-[var(--layout-gutter-small,1rem)] sm:px-[var(--layout-gutter-large,1.5rem)]",
  block: "py-[var(--layout-block,1rem)]",
  section: "space-y-[var(--layout-section,1rem)]",
  grid: "gap-[var(--layout-list,0.75rem)]",
  cardGrid: "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(190px,220px))] gap-4",
  portraitGrid: "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(150px,176px))] gap-4",
  list: "space-y-[var(--layout-list,0.75rem)]",
  card: "p-[var(--layout-card-small,1rem)] sm:p-[var(--layout-card-large,1.25rem)]"
};
var LAYOUT_EXCEPTIONS = [
  { key: "navigation", label: "\u4FA7\u680F\u4E0E\u5DE5\u5177\u680F", owner: "Sidebar / TabStrip", reason: "\u56FA\u5B9A\u547D\u4E2D\u533A\uFF0C\u4E0D\u5C5E\u4E8E\u5185\u5BB9\u9875\u8FB9\u8DDD" },
  { key: "media", label: "\u56FE\u7247\u753B\u5ECA", owner: "ImageViewer / \u56FE\u7247\u7F51\u683C", reason: "\u6309\u6BD4\u4F8B\u548C\u5217\u6570\u5360\u4F4D\uFF0C\u4E0D\u4F7F\u7528\u9605\u8BFB\u5BBD\u5EA6" },
  { key: "canvas", label: "\u4EE3\u7801\u4E0E\u7EC8\u7AEF", owner: "CodeBlock / Terminal", reason: "\u4FDD\u6301\u7B49\u5BBD\u5185\u5BB9\u4E0E\u72EC\u7ACB\u6EDA\u52A8" }
];
function contentGutterStyle() {
  return { padding: CONTENT_LAYOUT.gutter, minWidth: 0 };
}
function readingContentStyle(profile) {
  return { width: "100%", maxWidth: profile ? LAYOUT_PROFILES[profile].width ?? "none" : CONTENT_LAYOUT.readingWidth, minWidth: 0, marginInline: "auto" };
}
var MEDIA_FRAME_PRESETS = {
  card: { aspectRatio: "4 / 3" },
  portrait: { aspectRatio: "3 / 4" },
  portraitHero: { aspectRatio: "3 / 4", maxWidth: 200 },
  overview: { aspectRatio: "16 / 9", maxWidth: 460 },
  scene: { aspectRatio: "16 / 9", maxWidth: 300 }
};
function mediaFrameStyle(preset) {
  return { ...MEDIA_FRAME_PRESETS[preset], background: "var(--bg-secondary)" };
}
function DetailHeader({
  backLabel = "\u8FD4\u56DE",
  onBack,
  action,
  alignReading = true,
  className = ""
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: `mb-4 flex flex-wrap items-center justify-between gap-2 ${className}`.trim(),
      style: alignReading ? readingContentStyle() : void 0,
      children: [
        /* @__PURE__ */ jsxs(ActionButton, { variant: "plain", onClick: onBack, children: [
          /* @__PURE__ */ jsx(ArrowLeft, { size: 14, className: "mr-1.5" }),
          backLabel
        ] }),
        action && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1.5", children: action })
      ]
    }
  );
}
function Disclosure({
  summary,
  children,
  variant = "plain",
  defaultOpen = false,
  summaryRight,
  className = "",
  summaryClassName = "",
  contentClassName = "mt-2"
}) {
  const isCard = variant === "card";
  return /* @__PURE__ */ jsxs(
    "details",
    {
      open: defaultOpen || void 0,
      "data-foundation": "disclosure",
      className: `group debug-custom-chevron ${isCard ? "rounded-[var(--radius-md)] border px-3 py-2" : ""} ${className}`.trim(),
      style: isCard ? { borderColor: "var(--border-subtle)", background: "var(--bg-primary)" } : void 0,
      children: [
        /* @__PURE__ */ jsxs(
          "summary",
          {
            className: `flex cursor-pointer list-none items-center justify-between gap-2 text-[length:var(--type-caption)] font-medium [&::-webkit-details-marker]:hidden ${summaryClassName}`.trim(),
            style: { color: "var(--text-secondary)" },
            children: [
              /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-1.5", children: [
                /* @__PURE__ */ jsx(
                  ChevronRight,
                  {
                    size: 12,
                    className: "shrink-0 transition-transform group-open:rotate-90",
                    style: { color: "var(--text-muted)" },
                    "aria-hidden": "true"
                  }
                ),
                /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: summary })
              ] }),
              summaryRight && /* @__PURE__ */ jsx("span", { className: "shrink-0", children: summaryRight })
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { className: `motion-disclosure ${contentClassName}`.trim(), children })
      ]
    }
  );
}
function Divider({
  orientation = "horizontal",
  label,
  className = ""
}) {
  if (orientation === "vertical") {
    return /* @__PURE__ */ jsx(
      "span",
      {
        role: "separator",
        "aria-orientation": "vertical",
        "data-foundation": "divider",
        className: `inline-block h-4 w-px shrink-0 self-center ${className}`.trim(),
        style: { background: "var(--border-subtle)" }
      }
    );
  }
  if (label) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        role: "separator",
        "aria-orientation": "horizontal",
        "data-foundation": "divider",
        className: `flex items-center gap-3 ${className}`.trim(),
        children: [
          /* @__PURE__ */ jsx("span", { className: "h-px flex-1", style: { background: "var(--border-subtle)" } }),
          /* @__PURE__ */ jsx(
            "span",
            {
              className: "shrink-0 text-[length:var(--type-meta)] leading-[var(--line-height-meta)]",
              style: { color: "var(--text-muted)" },
              children: label
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "h-px flex-1", style: { background: "var(--border-subtle)" } })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "hr",
    {
      "data-foundation": "divider",
      className: `m-0 h-px w-full border-0 ${className}`.trim(),
      style: { background: "var(--border-subtle)" }
    }
  );
}
function Drawer({
  open,
  onClose,
  side = "right",
  detent = "half",
  title,
  description,
  footer,
  closeOnBackdrop = true,
  closeOnEscape = true,
  contained = false,
  widthClassName = "w-full max-w-md",
  ariaLabel,
  children
}) {
  const { layer, ref, modalZIndex } = useOverlay(open, closeOnEscape ? onClose : void 0, true, contained);
  if (!open || !contained && typeof document === "undefined") return null;
  const isBottom = side === "bottom";
  const alignClass = isBottom ? "items-end justify-center" : side === "left" ? "items-stretch justify-start" : "items-stretch justify-end";
  const bottomHeightClass = contained ? detent === "tall" ? "h-[82%]" : detent === "compact" ? "max-h-[50%]" : "h-[55%]" : detent === "tall" ? "h-[82dvh]" : detent === "compact" ? "max-h-[50dvh]" : "h-[55dvh]";
  const panelShapeClass = isBottom ? `${contained ? "w-full" : "w-full max-w-2xl"} ${bottomHeightClass} rounded-t-[var(--radius-overlay)] border-t` : `${widthClassName} h-full ${side === "left" ? "border-r" : "border-l"}`;
  const overlay = /* @__PURE__ */ jsx(OverlayParent.Provider, { value: layer, children: /* @__PURE__ */ jsx(
    "div",
    {
      className: `${contained ? "absolute" : "fixed"} inset-0 z-[var(--z-drawer)] flex ${alignClass} backdrop-blur-xs`,
      style: {
        background: "color-mix(in srgb, var(--bg-primary) 42%, rgba(0,0,0,0.34))",
        zIndex: modalZIndex
      },
      onMouseDown: (e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose();
      },
      "data-foundation": "drawer-backdrop",
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          ref,
          tabIndex: -1,
          role: "dialog",
          "aria-modal": "true",
          "aria-label": ariaLabel ?? (typeof title === "string" ? title : "\u62BD\u5C49\u9762\u677F"),
          "data-foundation": "drawer",
          "data-detent": isBottom ? detent : void 0,
          className: `flex flex-col overflow-hidden shadow-2xl ${panelShapeClass}`,
          style: {
            background: "var(--card-bg)",
            borderColor: "var(--border-color)",
            paddingTop: isBottom ? void 0 : "env(safe-area-inset-top)",
            paddingBottom: "env(safe-area-inset-bottom)"
          },
          children: [
            isBottom ? /* @__PURE__ */ jsx("div", { className: "flex justify-center pt-2.5 pb-1", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "h-1 w-9 rounded-full", style: { background: "var(--border-color)" } }) }) : null,
            title || description ? /* @__PURE__ */ jsxs(
              "div",
              {
                className: `flex items-start justify-between gap-3 ${isBottom ? "px-[var(--mobile-inset)] pt-1.5 pb-3" : "border-b px-5 py-4"}`,
                style: { borderColor: isBottom ? void 0 : "var(--border-subtle)" },
                children: [
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0 space-y-0.5", children: [
                    title ? /* @__PURE__ */ jsx("h2", { className: "text-[length:var(--type-title)] font-semibold", style: { color: "var(--text-primary)" }, children: title }) : null,
                    description ? /* @__PURE__ */ jsx("p", { className: "text-[length:var(--type-caption)]", style: { color: "var(--text-secondary)" }, children: description }) : null
                  ] }),
                  /* @__PURE__ */ jsx(IconButton, { "data-foundation": "drawer-close", label: "\u5173\u95ED", size: isBottom ? 44 : 28, onClick: onClose, children: /* @__PURE__ */ jsx(X, { size: 15 }) })
                ]
              }
            ) : null,
            /* @__PURE__ */ jsx("div", { className: `min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-hover ${isBottom ? "px-[var(--mobile-inset)] py-1" : "px-5 py-4"}`, children }),
            footer ? /* @__PURE__ */ jsx(
              "div",
              {
                className: isBottom ? "px-[var(--mobile-inset)] pt-3 pb-5" : "border-t px-5 py-3.5",
                style: isBottom ? void 0 : { borderColor: "var(--border-subtle)", background: "var(--bg-primary)" },
                children: footer
              }
            ) : null
          ]
        }
      )
    }
  ) });
  return contained ? overlay : createPortal(overlay, document.body);
}
function DropdownMenu({
  trigger,
  items,
  align = "start",
  width = 200,
  className = ""
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const updatePos = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = Math.min(320, items.length * 36 + 16);
    const computed = computeViewportSafePosition(rect, {
      width,
      estimatedHeight,
      preferredSide: "bottom",
      gap: 6
    });
    const left = align === "end" ? Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)) : computed.left;
    setPos({ top: computed.top, left });
  };
  const { raised } = useOverlay(open, () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    updatePos();
    const onPointerDown = (e) => {
      const target = e.target;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", updatePos);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, items.length, width, align]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: triggerRef,
      className: `inline-flex ${className}`.trim(),
      onClick: () => setOpen((v) => !v),
      "data-foundation": "dropdown-menu-trigger",
      children: [
        trigger,
        open && pos && typeof document !== "undefined" ? createPortal(
          /* @__PURE__ */ jsx(
            "div",
            {
              ref: menuRef,
              role: "menu",
              "data-foundation": "dropdown-menu",
              className: `motion-popover fixed ${raised ? "z-[var(--z-overlay-select)]" : "z-[var(--z-popover)]"} rounded-lg border p-1 shadow-lg`,
              style: {
                top: pos.top,
                left: pos.left,
                width,
                background: "var(--dropdown-bg)",
                borderColor: "var(--border-color)"
              },
              onClick: (e) => e.stopPropagation(),
              children: items.map((item) => /* @__PURE__ */ jsxs("div", { children: [
                item.dividerBefore ? /* @__PURE__ */ jsx("div", { className: "my-1 h-px", style: { background: "var(--border-subtle)" } }) : null,
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: item.disabled,
                    onClick: () => {
                      if (item.disabled) return;
                      setOpen(false);
                      item.onSelect();
                    },
                    className: "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[length:var(--type-control)] transition hover:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45",
                    style: {
                      color: item.tone === "danger" ? "var(--danger)" : "var(--text-primary)"
                    },
                    children: [
                      /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 items-center gap-2", children: [
                        item.icon ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0 opacity-80", "aria-hidden": "true", children: item.icon }) : null,
                        /* @__PURE__ */ jsx("span", { className: "truncate", children: item.label })
                      ] }),
                      item.shortcut ? /* @__PURE__ */ jsx(Kbd, { children: item.shortcut }) : null
                    ]
                  }
                )
              ] }, item.id))
            }
          ),
          document.body
        ) : null
      ]
    }
  );
}
var ErrorBoundary = class extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error("[ErrorBoundary] Uncaught render error:", error.name);
    this.props.onError?.(error, info);
  }
  handleReload = () => {
    if (this.props.onReload) {
      this.props.onReload();
      this.setState({ hasError: false });
      return;
    }
    window.location.reload();
  };
  render() {
    if (this.state.hasError) {
      return /* @__PURE__ */ jsxs(
        "div",
        {
          role: "alert",
          style: {
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100dvh",
            padding: "24px",
            textAlign: "center",
            background: "var(--bg-primary, #edf3f6)",
            color: "var(--text-primary, #182a33)",
            gap: "12px"
          },
          children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: "18px", fontWeight: 600 }, children: this.props.title ?? "\u754C\u9762\u9047\u5230\u4E86\u610F\u5916\u9519\u8BEF" }),
            /* @__PURE__ */ jsx("div", { style: { fontSize: "13px", opacity: 0.72, maxWidth: "400px", lineHeight: 1.6 }, children: this.props.description ?? "\u4F60\u7684\u672C\u5730\u6570\u636E\u5B89\u5168\u65E0\u635F\uFF0C\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\u5373\u53EF\u91CD\u65B0\u52A0\u8F7D\u6062\u590D\u3002" }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: this.handleReload,
                style: {
                  marginTop: "8px",
                  padding: "8px 18px",
                  borderRadius: "var(--radius-control, 10px)",
                  border: "none",
                  background: "var(--accent, #216f8b)",
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: "pointer"
                },
                children: this.props.reloadLabel ?? "\u91CD\u65B0\u52A0\u8F7D\u754C\u9762"
              }
            )
          ]
        }
      );
    }
    return this.props.children;
  }
};
var RootErrorBoundary = ErrorBoundary;
function ErrorState({ title, description, action, className = "" }) {
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: `flex min-h-28 flex-col items-center justify-center rounded-xl border px-6 py-8 text-center ${className}`,
      style: { borderColor: "color-mix(in srgb, var(--danger) 35%, var(--border-color))", background: "var(--bg-secondary)" },
      children: [
        /* @__PURE__ */ jsx("p", { className: "text-sm font-medium", style: { color: "var(--danger)" }, children: title }),
        /* @__PURE__ */ jsx("p", { role: "alert", className: "mt-1 max-w-xl whitespace-pre-wrap break-words text-[length:var(--type-caption)] leading-5", style: { color: "var(--text-secondary)" }, children: description }),
        /* @__PURE__ */ jsx("div", { className: "mt-4 flex min-h-7 items-center justify-center gap-2", children: action })
      ]
    }
  );
}
function FloatingActionButton({
  icon,
  label,
  extendedLabel,
  onClick,
  disabled = false,
  fixed = true,
  aboveTabBar = false,
  className = ""
}) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      "aria-label": label,
      title: label,
      disabled,
      onClick,
      "data-foundation": "fab",
      className: `${fixed ? "fixed" : "absolute"} right-5 z-[var(--z-floating)] inline-flex min-h-[var(--mobile-fab)] cursor-pointer items-center justify-center gap-2 rounded-full shadow-lg transition hover:brightness-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 ${extendedLabel ? "px-5" : "w-[var(--mobile-fab)]"} ${className}`.trim(),
      style: {
        bottom: aboveTabBar ? "calc(var(--mobile-tabs) + 20px + env(safe-area-inset-bottom))" : "calc(20px + env(safe-area-inset-bottom))",
        background: "var(--accent-emphasis)",
        color: "var(--bg-primary)"
      },
      children: [
        /* @__PURE__ */ jsx("span", { className: "flex shrink-0", "aria-hidden": "true", children: icon }),
        extendedLabel ? /* @__PURE__ */ jsx("span", { className: "text-[length:var(--type-control)] font-medium whitespace-nowrap", children: extendedLabel }) : null
      ]
    }
  );
}
function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  actions,
  children,
  className = ""
}) {
  const autoId = useId();
  const controlId = htmlFor ?? `field-${autoId}`;
  const hintId = hint ? `${controlId}-hint` : void 0;
  const errorId = error ? `${controlId}-error` : void 0;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || void 0;
  return /* @__PURE__ */ jsxs("div", { className: `min-w-0 space-y-1.5 ${className}`.trim(), "data-foundation": "form-field", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxs(
        "label",
        {
          htmlFor: controlId,
          className: "inline-flex items-center gap-1 text-[length:var(--type-control)] font-medium leading-[var(--line-height-control)]",
          style: { color: "var(--text-primary)" },
          children: [
            /* @__PURE__ */ jsx("span", { children: label }),
            required ? /* @__PURE__ */ jsx("span", { style: { color: "var(--danger)" }, "aria-hidden": "true", children: "*" }) : null
          ]
        }
      ),
      actions ? /* @__PURE__ */ jsx("div", { className: "shrink-0", children: actions }) : null
    ] }),
    /* @__PURE__ */ jsx("div", { className: "min-w-0", children: typeof children === "function" ? children({ controlId, hintId, errorId, describedBy }) : children }),
    error ? /* @__PURE__ */ jsx(
      "p",
      {
        id: errorId,
        role: "alert",
        className: "text-[length:var(--type-caption)] leading-[var(--line-height-caption)]",
        style: { color: "var(--danger)" },
        children: error
      }
    ) : null,
    hint && !error ? /* @__PURE__ */ jsx(
      "p",
      {
        id: hintId,
        className: "text-[length:var(--type-caption)] leading-[var(--line-height-caption)]",
        style: { color: "var(--text-muted)" },
        children: hint
      }
    ) : null
  ] });
}
var MIN_SCALE = 0.2;
var MAX_SCALE = 10;
function ImageViewer({ items, initialIndex = 0, open, onClose }) {
  const [index, setIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [copyState, setCopyState] = useState("idle");
  const [downloadState, setDownloadState] = useState("idle");
  const dragRef = useRef(null);
  const hasNavigation = items.length > 1;
  useEffect(() => {
    if (!open) return;
    setIndex(Math.min(Math.max(initialIndex, 0), Math.max(items.length - 1, 0)));
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setCopyState("idle");
    setDownloadState("idle");
  }, [initialIndex, items.length, open]);
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key === "ArrowLeft" && hasNavigation) {
        event.preventDefault();
        event.stopPropagation();
        setIndex((current2) => (current2 - 1 + items.length) % items.length);
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
      if (event.key === "ArrowRight" && hasNavigation) {
        event.preventDefault();
        event.stopPropagation();
        setIndex((current2) => (current2 + 1) % items.length);
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [hasNavigation, items.length, onClose, open]);
  const move = useCallback((offsetValue) => {
    setIndex((current2) => (current2 + offsetValue + items.length) % items.length);
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [items.length]);
  const copy = useCallback(async () => {
    const item = items[index];
    if (!item) return;
    try {
      const response = await fetch(item.src);
      const blob = await response.blob();
      if (!navigator.clipboard || typeof ClipboardItem === "undefined") throw new Error("clipboard unavailable");
      const bitmap = await createImageBitmap(blob);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
      const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      bitmap.close();
      if (!png) throw new Error("image conversion failed");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      setCopyState("success");
    } catch {
      setCopyState("error");
    }
    window.setTimeout(() => setCopyState("idle"), 2e3);
  }, [index, items]);
  const download = useCallback(async () => {
    const item = items[index];
    if (!item) return;
    try {
      const anchor = document.createElement("a");
      anchor.href = item.src;
      anchor.download = item.alt || "image";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setDownloadState("success");
    } catch {
      setDownloadState("error");
    }
    window.setTimeout(() => setDownloadState("idle"), 2e3);
  }, [index, items]);
  const handleWheel = useCallback((event) => {
    event.preventDefault();
    const multiplier = event.deltaY < 0 ? 1.1 : 0.9;
    setScale((current2) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, current2 * multiplier)));
  }, []);
  const handlePointerDown = useCallback((event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, originX: offset.x, originY: offset.y };
    setDragging(true);
  }, [offset.x, offset.y]);
  const handlePointerMove = useCallback((event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setOffset({ x: drag.originX + event.clientX - drag.startX, y: drag.originY + event.clientY - drag.startY });
  }, []);
  const stopDragging = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
  }, []);
  if (!open || !items.length) return null;
  const current = items[index] ?? items[0];
  const viewer = /* @__PURE__ */ jsxs(
    "div",
    {
      className: "fixed inset-0 z-[var(--z-modal)] flex items-center justify-center overflow-hidden bg-black/80 p-6 backdrop-blur-sm",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "\u56FE\u7247\u9884\u89C8",
      "data-testid": "image-viewer",
      onClick: onClose,
      onWheel: handleWheel,
      children: [
        /* @__PURE__ */ jsx(
          IconButton,
          {
            size: 40,
            label: "\u5173\u95ED\u56FE\u7247\u9884\u89C8",
            className: "absolute right-4 top-4 z-10 rounded-full border border-white/15 bg-black/30 text-white transition hover:bg-black/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
            onClick: onClose,
            children: /* @__PURE__ */ jsx(X, { size: 19, "aria-hidden": "true" })
          }
        ),
        hasNavigation && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            IconButton,
            {
              size: 40,
              label: "\u4E0A\u4E00\u5F20\u56FE\u7247",
              className: "absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-black/30 text-white transition hover:bg-black/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
              onClick: (event) => {
                event.stopPropagation();
                move(-1);
              },
              children: /* @__PURE__ */ jsx(ChevronLeft, { size: 23, "aria-hidden": "true" })
            }
          ),
          /* @__PURE__ */ jsx(
            IconButton,
            {
              size: 40,
              label: "\u4E0B\u4E00\u5F20\u56FE\u7247",
              className: "absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-black/30 text-white transition hover:bg-black/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
              onClick: (event) => {
                event.stopPropagation();
                move(1);
              },
              children: /* @__PURE__ */ jsx(ChevronRight, { size: 23, "aria-hidden": "true" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "pointer-events-none relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden", children: [
          /* @__PURE__ */ jsx(
            "img",
            {
              src: current.src,
              alt: current.alt,
              className: "pointer-events-auto max-h-[85vh] max-w-[85vw] select-none rounded-xl object-contain shadow-2xl",
              style: { transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`, transformOrigin: "center center", transition: dragging ? "none" : "transform 100ms ease", cursor: dragging ? "grabbing" : "grab" },
              draggable: false,
              onPointerDown: handlePointerDown,
              onPointerMove: handlePointerMove,
              onPointerUp: stopDragging,
              onPointerCancel: stopDragging,
              onPointerLeave: stopDragging,
              "data-testid": "image-viewer-image",
              onClick: (event) => event.stopPropagation()
            }
          ),
          hasNavigation && /* @__PURE__ */ jsxs("div", { className: "rounded-full bg-black/45 px-2.5 py-1 text-[length:var(--type-meta)] text-white/85", children: [
            index + 1,
            " / ",
            items.length
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2", children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              className: "pointer-events-auto flex items-center gap-2 rounded-full border px-2 py-1.5 shadow-xl",
              style: { borderColor: "rgb(255 255 255 / 0.22)", background: "rgb(24 24 27 / 0.94)" },
              "data-testid": "image-viewer-toolbar",
              onClick: (event) => event.stopPropagation(),
              children: [
                /* @__PURE__ */ jsx("button", { type: "button", onClick: (event) => {
                  event.stopPropagation();
                  void copy();
                }, className: "flex h-8 w-[92px] select-none items-center justify-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs text-white/90 transition hover:bg-white/20 hover:text-white", "data-testid": "image-viewer-copy", children: copyState === "success" ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(Check, { size: 13, "aria-hidden": "true" }),
                  "\u5DF2\u590D\u5236"
                ] }) : copyState === "error" ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(AlertCircle, { size: 13, "aria-hidden": "true" }),
                  "\u590D\u5236\u5931\u8D25"
                ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(Copy, { size: 13, "aria-hidden": "true" }),
                  "\u590D\u5236\u56FE\u7247"
                ] }) }),
                /* @__PURE__ */ jsx("button", { type: "button", onClick: (event) => {
                  event.stopPropagation();
                  void download();
                }, className: "flex h-8 w-[92px] select-none items-center justify-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs text-white/90 transition hover:bg-white/20 hover:text-white", "data-testid": "image-viewer-download", children: downloadState === "success" ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(Check, { size: 13, "aria-hidden": "true" }),
                  "\u5DF2\u4FDD\u5B58"
                ] }) : downloadState === "error" ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(AlertCircle, { size: 13, "aria-hidden": "true" }),
                  "\u4FDD\u5B58\u5931\u8D25"
                ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(Download, { size: 13, "aria-hidden": "true" }),
                  "\u4E0B\u8F7D\u56FE\u7247"
                ] }) })
              ]
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "select-none text-[length:var(--type-meta)] text-white/45", children: "\u6EDA\u8F6E\u7F29\u653E \xB7 \u62D6\u52A8\u79FB\u52A8 \xB7 Esc \u6216\u70B9\u51FB\u80CC\u666F\u5173\u95ED" })
        ] })
      ]
    }
  );
  return typeof document === "undefined" ? null : createPortal(viewer, document.body);
}
function ImagePreviewImage({ src, alt, className = "", buttonClassName = "", style, width, height }) {
  const [open, setOpen] = useState(false);
  const item = { src, alt };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "aria-label": `\u9884\u89C8\u56FE\u7247\uFF1A${alt}`,
        className: `group block min-w-0 appearance-none border-0 bg-transparent p-0 text-left ${buttonClassName}`,
        onClick: () => setOpen(true),
        children: /* @__PURE__ */ jsx("img", { src, alt, width, height, className, style })
      }
    ),
    /* @__PURE__ */ jsx(ImageViewer, { items: [item], open, onClose: () => setOpen(false) })
  ] });
}
var TONE_STYLES = {
  danger: {
    background: "color-mix(in srgb, var(--danger) 10%, transparent)",
    borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
    color: "var(--danger)"
  },
  warning: {
    background: "color-mix(in srgb, var(--warning) 10%, transparent)",
    borderColor: "color-mix(in srgb, var(--warning) 35%, transparent)",
    color: "var(--warning)"
  },
  success: {
    background: "var(--accent-subtle)",
    borderColor: "color-mix(in srgb, var(--accent) 30%, transparent)",
    color: "var(--accent-fg)"
  },
  info: {
    background: "var(--accent-subtle)",
    borderColor: "color-mix(in srgb, var(--accent) 28%, transparent)",
    color: "var(--accent-fg)"
  }
};
function InlineNotice({
  tone = "info",
  role,
  action,
  testId,
  className = "",
  children
}) {
  const resolvedRole = role ?? (tone === "danger" ? "alert" : "status");
  const palette = TONE_STYLES[tone];
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: resolvedRole,
      "data-testid": testId,
      className: `break-words rounded-[var(--radius-md)] border px-3 py-2 text-[length:var(--type-caption)] leading-5 ${action ? "flex flex-wrap items-center justify-between gap-2" : ""} ${className}`,
      style: palette,
      children: [
        /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children }),
        action && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action })
      ]
    }
  );
}
function ListGroup({ title, footer, children, className = "" }) {
  return /* @__PURE__ */ jsxs("section", { className: `space-y-[var(--mobile-group-gap)] ${className}`.trim(), "data-foundation": "list-group", children: [
    title ? /* @__PURE__ */ jsx(
      "div",
      {
        className: "px-[var(--mobile-inset)] text-[length:var(--type-caption)] font-medium tracking-wide",
        style: { color: "var(--text-muted)" },
        children: title
      }
    ) : null,
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "overflow-hidden rounded-[var(--radius-card)] border",
        style: { borderColor: "var(--border-subtle)", background: "var(--card-bg)" },
        children
      }
    ),
    footer ? /* @__PURE__ */ jsx("div", { className: "px-[var(--mobile-inset)] text-[length:var(--type-meta)] leading-5", style: { color: "var(--text-muted)" }, children: footer }) : null
  ] });
}
function ListCell({
  title,
  subtitle,
  icon,
  iconVariant = "plain",
  value,
  trailing,
  current = false,
  showArrow = false,
  onClick,
  disabled = false,
  tone = "default",
  className = ""
}) {
  const interactive = Boolean(onClick) && !disabled;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon ? iconVariant === "tinted" ? /* @__PURE__ */ jsx(
      "span",
      {
        className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)]",
        style: {
          background: tone === "danger" ? "color-mix(in srgb, var(--danger) 12%, transparent)" : "var(--bg-secondary)",
          color: tone === "danger" ? "var(--danger)" : "var(--accent-fg)"
        },
        "aria-hidden": "true",
        children: icon
      }
    ) : /* @__PURE__ */ jsx(
      "span",
      {
        className: "flex h-5 w-5 shrink-0 items-center justify-center",
        style: { color: tone === "danger" ? "var(--danger)" : "var(--text-secondary)" },
        "aria-hidden": "true",
        children: icon
      }
    ) : null,
    /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1 py-[6px] text-left", children: [
      /* @__PURE__ */ jsx(
        "span",
        {
          className: "block break-words text-[length:var(--type-body)] font-medium leading-[1.5]",
          style: { color: tone === "danger" ? "var(--danger)" : "var(--text-primary)" },
          children: title
        }
      ),
      subtitle ? /* @__PURE__ */ jsx("span", { className: "mt-[var(--mobile-text-gap)] block break-words leading-[1.5] text-[length:var(--type-caption)]", style: { color: "var(--text-muted)" }, children: subtitle }) : null
    ] }),
    value ? /* @__PURE__ */ jsx("span", { className: "max-w-[45%] truncate text-[length:var(--type-control)]", style: { color: "var(--text-muted)" }, children: value }) : null,
    trailing ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center", children: trailing }) : null,
    showArrow ? /* @__PURE__ */ jsx(ChevronRight, { size: 16, className: "shrink-0", style: { color: "var(--text-muted)" }, "aria-hidden": "true" }) : null
  ] });
  const sharedClass = `relative flex ${subtitle ? "min-h-[var(--mobile-row-detail)]" : "min-h-[var(--mobile-row)]"} w-full items-center gap-3 px-[var(--mobile-inset)] py-[2px] transition [&:not(:first-child)]:before:pointer-events-none [&:not(:first-child)]:before:absolute [&:not(:first-child)]:before:top-0 [&:not(:first-child)]:before:right-[var(--mobile-inset)] [&:not(:first-child)]:before:left-[var(--mobile-inset)] [&:not(:first-child)]:before:h-px [&:not(:first-child)]:before:bg-[var(--border-subtle)] [&:not(:first-child)]:before:content-[''] ${interactive ? "cursor-pointer hover:bg-[var(--hover-overlay)] active:bg-[var(--hover-overlay)]" : ""} ${disabled ? "cursor-not-allowed opacity-45" : ""} ${className}`.trim();
  if (onClick) {
    return /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        disabled,
        onClick,
        "aria-current": current || void 0,
        style: current ? { background: "var(--accent-subtle)" } : void 0,
        "data-foundation": "list-cell",
        className: sharedClass,
        children: content
      }
    );
  }
  return /* @__PURE__ */ jsx("div", { "data-foundation": "list-cell", className: sharedClass, children: content });
}
var PADDING_CLASSES = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6 sm:p-8"
};
function SurfaceCard({
  as = "div",
  padding = "md",
  interactive = as === "button",
  className = "",
  style,
  onClick,
  "aria-label": ariaLabel,
  "data-testid": testId,
  children
}) {
  const interactiveClass = interactive ? "transition-colors hover:bg-[var(--hover-overlay)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-fg)]" : "";
  const classes = `min-w-0 overflow-hidden rounded-[var(--radius-card)] border ${PADDING_CLASSES[padding]} ${interactiveClass} ${className}`.trim();
  const mergedStyle = {
    borderColor: "var(--border-subtle)",
    background: "var(--card-bg)",
    ...style
  };
  if (as === "button") {
    return /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick,
        "aria-label": ariaLabel,
        "data-testid": testId,
        className: `flex flex-col text-left ${classes}`,
        style: mergedStyle,
        children
      }
    );
  }
  if (as === "article") {
    return /* @__PURE__ */ jsx(
      "article",
      {
        onClick,
        "aria-label": ariaLabel,
        "data-testid": testId,
        className: classes,
        style: mergedStyle,
        children
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      onClick,
      "aria-label": ariaLabel,
      "data-testid": testId,
      className: classes,
      style: mergedStyle,
      children
    }
  );
}
function MediaGalleryCard({
  as = "article",
  interactive = as === "button",
  media,
  children,
  onClick,
  className = "",
  bodyClassName = "",
  "aria-label": ariaLabel,
  "data-testid": testId
}) {
  return /* @__PURE__ */ jsxs(
    SurfaceCard,
    {
      as,
      padding: "none",
      interactive,
      onClick,
      "aria-label": ariaLabel,
      "data-testid": testId,
      className: `flex h-full flex-col ${className}`.trim(),
      children: [
        media,
        /* @__PURE__ */ jsx("div", { className: `flex flex-1 flex-col gap-1.5 p-3 ${bodyClassName}`.trim(), children })
      ]
    }
  );
}
function MediaSceneBanner({
  media,
  children,
  className = "",
  "data-testid": testId
}) {
  return /* @__PURE__ */ jsxs(
    SurfaceCard,
    {
      as: "div",
      padding: "sm",
      "data-testid": testId,
      className: `flex flex-col gap-3 sm:flex-row sm:items-start ${className}`.trim(),
      children: [
        /* @__PURE__ */ jsx("div", { className: "w-full shrink-0 sm:w-[300px]", children: media }),
        children && /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 space-y-2", children })
      ]
    }
  );
}
var VALUE_TONE_COLOR = {
  default: "var(--text-primary)",
  accent: "var(--accent-fg)",
  success: "var(--success)",
  danger: "var(--danger)"
};
function gridColsClass(count, columns) {
  if (columns === 2) return "grid-cols-2";
  if (columns === 3) return "grid-cols-2 sm:grid-cols-3";
  if (columns === 4) return "grid-cols-2 sm:grid-cols-4";
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-2";
  if (count === 3) return "grid-cols-2 sm:grid-cols-3";
  return "grid-cols-2 sm:grid-cols-4";
}
function MetricStrip({
  items,
  variant = "card",
  columns,
  className = "",
  style,
  "aria-label": ariaLabel,
  "data-testid": testId
}) {
  if (items.length === 0) return null;
  const isFlush = variant === "flush";
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: ariaLabel ? "region" : void 0,
      "aria-label": ariaLabel,
      "data-testid": testId,
      className: `grid ${gridColsClass(items.length, columns)} gap-x-6 gap-y-3 ${isFlush ? "border-y py-3.5" : "rounded-[var(--radius-card)] border px-5 py-4"} ${className}`.trim(),
      style: {
        borderColor: "var(--border-subtle)",
        background: isFlush ? "transparent" : "var(--card-bg)",
        ...style
      },
      children: items.map((item) => /* @__PURE__ */ jsxs("div", { className: "min-w-0", title: item.title, children: [
        /* @__PURE__ */ jsx("div", { className: "truncate text-[length:var(--type-caption)]", style: { color: "var(--text-muted)" }, children: item.label }),
        /* @__PURE__ */ jsxs("div", { className: "mt-1 flex flex-wrap items-baseline gap-1.5", children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: "max-w-full truncate text-[length:var(--type-title)] font-semibold tracking-tight tabular-nums",
              style: { color: VALUE_TONE_COLOR[item.tone ?? "default"] },
              children: item.value
            }
          ),
          item.subValue && /* @__PURE__ */ jsx("span", { className: "text-[length:var(--type-caption)] tabular-nums", style: { color: "var(--text-muted)" }, children: item.subValue })
        ] })
      ] }, item.label))
    }
  );
}
function MobileTopBar({
  title,
  subtitle,
  onBack,
  backLabel = "\u8FD4\u56DE",
  leading,
  trailing,
  bordered = true,
  sticky = true,
  className = ""
}) {
  return /* @__PURE__ */ jsx(
    "header",
    {
      "data-foundation": "mobile-top-bar",
      className: `${sticky ? "sticky top-0 z-[var(--z-sticky)]" : ""} w-full shrink-0 backdrop-blur-md ${bordered ? "border-b" : ""} ${className}`.trim(),
      style: {
        paddingTop: "env(safe-area-inset-top)",
        background: "color-mix(in srgb, var(--card-bg) 92%, transparent)",
        borderColor: bordered ? "var(--border-subtle)" : void 0
      },
      children: /* @__PURE__ */ jsxs("div", { className: "grid min-h-[var(--mobile-top)] grid-cols-[minmax(var(--mobile-touch),auto)_1fr_minmax(var(--mobile-touch),auto)] items-center gap-2 px-2.5", children: [
        /* @__PURE__ */ jsx("div", { className: "flex items-center justify-start", children: leading ?? (onBack ? /* @__PURE__ */ jsx(IconButton, { label: backLabel, size: 44, onClick: onBack, children: /* @__PURE__ */ jsx(ChevronLeft, { size: 20 }) }) : null) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 text-center", children: [
          /* @__PURE__ */ jsx("div", { className: "truncate text-[length:var(--type-title)] font-semibold tracking-tight", style: { color: "var(--text-primary)" }, children: title }),
          subtitle ? /* @__PURE__ */ jsx("div", { className: "truncate text-[length:var(--type-meta)]", style: { color: "var(--text-muted)" }, children: subtitle }) : null
        ] }),
        /* @__PURE__ */ jsx("div", { className: "flex items-center justify-end gap-1", children: trailing })
      ] })
    }
  );
}
function PageHeader({
  title,
  subtitle,
  eyebrow,
  leading,
  actions,
  bordered = true,
  className = ""
}) {
  return /* @__PURE__ */ jsxs(
    "header",
    {
      "data-foundation": "page-header",
      className: `flex flex-wrap items-start justify-between gap-3 ${bordered ? "border-b pb-3.5" : ""} ${className}`.trim(),
      style: bordered ? { borderColor: "var(--border-subtle)" } : void 0,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 items-start gap-2.5", children: [
          leading ? /* @__PURE__ */ jsx("div", { className: "mt-0.5 shrink-0", children: leading }) : null,
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 space-y-1", children: [
            eyebrow ? /* @__PURE__ */ jsx(
              "div",
              {
                className: "text-[length:var(--type-meta)] font-medium leading-[var(--line-height-meta)]",
                style: { color: "var(--accent-fg)" },
                children: eyebrow
              }
            ) : null,
            /* @__PURE__ */ jsx(
              "h1",
              {
                className: "text-[length:var(--type-title)] font-semibold leading-[var(--line-height-title)] tracking-tight",
                style: { color: "var(--text-primary)" },
                children: title
              }
            ),
            subtitle ? /* @__PURE__ */ jsx(
              "p",
              {
                className: "text-[length:var(--type-caption)] leading-[var(--line-height-caption)]",
                style: { color: "var(--text-secondary)" },
                children: subtitle
              }
            ) : null
          ] })
        ] }),
        actions ? /* @__PURE__ */ jsx("div", { className: "flex shrink-0 flex-wrap items-center gap-2", children: actions }) : null
      ]
    }
  );
}
var TONE_COLOR = {
  accent: "var(--accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)"
};
function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  tone = "accent",
  size = "md",
  className = ""
}) {
  const safeMax = max > 0 ? max : 100;
  const indeterminate = typeof value !== "number" || Number.isNaN(value);
  const clamped = indeterminate ? 0 : Math.min(safeMax, Math.max(0, value));
  const percent = indeterminate ? 38 : Math.round(clamped / safeMax * 100);
  return /* @__PURE__ */ jsxs("div", { className: `w-full min-w-0 space-y-1.5 ${className}`.trim(), "data-foundation": "progress", children: [
    label || showValue && !indeterminate ? /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 text-[length:var(--type-caption)] leading-[var(--line-height-caption)]", children: [
      /* @__PURE__ */ jsx("span", { style: { color: "var(--text-secondary)" }, children: label }),
      showValue && !indeterminate ? /* @__PURE__ */ jsxs("span", { className: "tabular-nums font-medium", style: { color: "var(--text-primary)" }, children: [
        percent,
        "%"
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ jsx(
      "div",
      {
        role: "progressbar",
        "aria-label": label ?? "\u4EFB\u52A1\u8FDB\u5EA6",
        "aria-valuemin": 0,
        "aria-valuemax": safeMax,
        "aria-valuenow": indeterminate ? void 0 : clamped,
        className: `w-full overflow-hidden rounded-full ${size === "sm" ? "h-1.5" : "h-2"}`,
        style: { background: "color-mix(in srgb, var(--text-muted) 16%, var(--bg-secondary))" },
        children: /* @__PURE__ */ jsx(
          "div",
          {
            className: `h-full rounded-full transition-[width] duration-[var(--motion-normal)] ease-[var(--motion-ease)] ${indeterminate ? "animate-pulse motion-reduce:animate-none" : ""}`,
            style: {
              width: `${percent}%`,
              background: TONE_COLOR[tone]
            }
          }
        )
      }
    )
  ] });
}
function RadioGroup({
  options,
  value,
  onChange,
  variant = "inline",
  ariaLabel,
  className = ""
}) {
  const groupName = useId();
  if (variant === "cards") {
    return /* @__PURE__ */ jsx(
      "div",
      {
        role: "radiogroup",
        "aria-label": ariaLabel,
        "data-foundation": "radio-group",
        className: `grid gap-2.5 sm:grid-cols-2 ${className}`.trim(),
        children: options.map((opt) => {
          const checked = opt.value === value;
          return /* @__PURE__ */ jsxs(
            "label",
            {
              className: `flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-md)] border p-3 transition ${opt.disabled ? "cursor-not-allowed opacity-45" : "hover:bg-[var(--hover-overlay)]"}`,
              style: {
                borderColor: checked ? "var(--accent)" : "var(--border-color)",
                background: checked ? "var(--accent-subtle)" : "var(--card-bg)",
                boxShadow: checked ? "0 0 0 2px var(--accent-subtle)" : void 0
              },
              children: [
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "radio",
                    name: groupName,
                    value: opt.value,
                    checked,
                    disabled: opt.disabled,
                    onChange: () => !opt.disabled && onChange(opt.value),
                    className: "mt-0.5 h-4 w-4 shrink-0 cursor-pointer",
                    style: { accentColor: "var(--accent-emphasis)" }
                  }
                ),
                /* @__PURE__ */ jsxs("span", { className: "min-w-0 space-y-0.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "block text-[length:var(--type-control)] font-medium", style: { color: "var(--text-primary)" }, children: opt.label }),
                  opt.description ? /* @__PURE__ */ jsx("span", { className: "block text-[length:var(--type-caption)]", style: { color: "var(--text-secondary)" }, children: opt.description }) : null
                ] })
              ]
            },
            opt.value
          );
        })
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "radiogroup",
      "aria-label": ariaLabel,
      "data-foundation": "radio-group",
      className: `flex flex-wrap items-center gap-4 ${className}`.trim(),
      children: options.map((opt) => {
        const checked = opt.value === value;
        return /* @__PURE__ */ jsxs(
          "label",
          {
            className: `inline-flex items-center gap-2 text-[length:var(--type-control)] ${opt.disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"}`,
            style: { color: "var(--text-primary)" },
            children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "radio",
                  name: groupName,
                  value: opt.value,
                  checked,
                  disabled: opt.disabled,
                  onChange: () => !opt.disabled && onChange(opt.value),
                  className: "h-4 w-4 shrink-0 cursor-pointer",
                  style: { accentColor: "var(--accent-emphasis)" }
                }
              ),
              /* @__PURE__ */ jsx("span", { children: opt.label })
            ]
          },
          opt.value
        );
      })
    }
  );
}
function ResizeHandle({
  orientation = "vertical",
  onResize,
  onResizeEnd,
  range,
  ariaLabel = "\u8C03\u6574\u5206\u680F\u5927\u5C0F",
  className = ""
}) {
  const [dragging, setDragging] = useState(false);
  const lastPosRef = useRef(0);
  const isVertical = orientation === "vertical";
  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPosRef.current = isVertical ? e.clientX : e.clientY;
    setDragging(true);
  };
  const handlePointerMove = (e) => {
    if (!dragging) return;
    const current = isVertical ? e.clientX : e.clientY;
    const delta = current - lastPosRef.current;
    if (delta !== 0) {
      lastPosRef.current = current;
      onResize(delta);
    }
  };
  const handlePointerUp = (e) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
    onResizeEnd?.();
  };
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "separator",
      "aria-orientation": orientation,
      "aria-label": ariaLabel,
      "aria-valuemin": range?.min,
      "aria-valuemax": range?.max,
      "aria-valuenow": range?.value,
      tabIndex: 0,
      onKeyDown: (event) => {
        if (dragging || event.altKey || event.ctrlKey || event.metaKey) return;
        const decrease = isVertical ? "ArrowLeft" : "ArrowUp";
        const increase = isVertical ? "ArrowRight" : "ArrowDown";
        if (event.key !== decrease && event.key !== increase) return;
        event.preventDefault();
        onResize((event.key === increase ? 1 : -1) * (event.shiftKey ? 1 : 10));
        onResizeEnd?.();
      },
      "data-foundation": "resize-handle",
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerUp,
      className: `group relative shrink-0 select-none touch-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${isVertical ? "w-2 cursor-col-resize" : "h-2 cursor-row-resize"} ${className}`.trim(),
      children: /* @__PURE__ */ jsx(
        "span",
        {
          className: `pointer-events-none absolute rounded-full transition-colors ${isVertical ? "inset-y-0 left-1/2 w-[2px] -translate-x-1/2" : "inset-x-0 top-1/2 h-[2px] -translate-y-1/2"}`,
          style: {
            background: dragging ? "var(--accent)" : "var(--border-subtle)"
          }
        }
      )
    }
  );
}
var ScrollArea = forwardRef(function ScrollArea2({
  stableGutter = true,
  alwaysVisible = false,
  axis = "y",
  className = "",
  children,
  ...props
}, ref) {
  const overflowClass = axis === "x" ? "overflow-x-auto overflow-y-hidden" : axis === "both" ? "overflow-auto" : "overflow-y-auto overflow-x-hidden";
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-foundation": "scroll-area",
      className: `min-h-0 min-w-0 scrollbar-hover ${overflowClass} ${stableGutter ? "scrollbar-stable" : ""} ${alwaysVisible ? "scrollbar-always" : ""} ${className}`.trim(),
      ...props,
      children
    }
  );
});
function SegmentedControl({ items, value, onChange, ariaLabel, className = "" }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "group",
      "aria-label": ariaLabel,
      "data-foundation": "segmented-control",
      className: `inline-flex shrink-0 items-center rounded-full border p-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`,
      style: {
        borderColor: "color-mix(in srgb, var(--border-color) 65%, transparent)",
        background: "color-mix(in srgb, var(--card-bg) 94%, transparent)"
      },
      children: items.map((item) => {
        const selected = item.id === value;
        return /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            "aria-pressed": selected,
            disabled: item.disabled,
            className: `inline-flex min-h-7 cursor-pointer items-center justify-center gap-1 rounded-full px-2.5 text-[length:var(--type-caption)] font-normal transition disabled:cursor-not-allowed disabled:opacity-40 ${selected ? "" : "hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)]"}`,
            style: { color: selected ? "var(--accent-fg)" : "var(--text-muted)", background: selected ? "var(--accent-subtle)" : void 0 },
            onClick: () => onChange(item.id),
            children: [
              item.icon && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex shrink-0", children: item.icon }),
              item.label
            ]
          },
          item.id
        );
      })
    }
  );
}

// src/shared/design-asset-registry.ts
var TOKEN_GROUPS = ["structure", "text", "accent", "semantic", "motion", "radius"];
var theme = (id, labelZh, descriptionZh, material, isDark, colors) => ({ id, labelZh, descriptionZh, material, isDark, representativeColor: colors.accent, colors, tokenGroups: TOKEN_GROUPS });
var DESIGN_THEME_ASSETS = [
  theme("porcelain-blue", "\u74F7\u9752", "\u51B7\u767D\u3001\u9752\u74F7\u3001\u975B\u84DD", "\u6E05\u4EAE\u7684\u74F7\u9762", false, { app: "#edf3f6", panel: "#dfe9ee", card: "#fbfcfd", text: "#182a33", muted: "#586a73", accent: "#216f8b", accentFg: "#216f8b", accentHover: "#17586f", border: "#c7d8df", success: "#2b806f", warning: "#9a6b2e", danger: "#b34e58" }),
  theme("yao-stone", "\u66DC\u77F3", "\u6DF1\u58A8\u3001\u7070\u84DD\u3001\u4F4E\u9971\u548C\u91D1", "\u5B89\u9759\u7684\u54D1\u5149\u77F3\u9762", true, { app: "#111318", panel: "#1a1d24", card: "#222631", text: "#f1eee8", muted: "#9b9da5", accent: "#c6a878", accentFg: "#c6a878", accentHover: "#dfc18a", border: "#343946", success: "#67b58a", warning: "#d39a57", danger: "#e27d76" }),
  theme("song-smoke", "\u677E\u70DF", "\u7070\u7EFF\u3001\u9752\u7070\u3001\u81EA\u7136\u611F", "\u6709\u547C\u5438\u7684\u7EA4\u7EF4\u7EB8\u9762", false, { app: "#f2f5f1", panel: "#e5ece6", card: "#fafcf9", text: "#24332d", muted: "#5c6c63", accent: "#317b66", accentFg: "#2b745e", accentHover: "#256653", border: "#cbd9cf", success: "#2e8061", warning: "#a87539", danger: "#b94e48" }),
  theme("deep-plum", "\u7EDB\u7D2B", "\u6DF1\u8393\u3001\u70DF\u7D2B\u3001\u73AB\u7470\u94DC", "\u67D4\u8F6F\u7684\u591C\u8272\u7ED2\u9762", true, { app: "#201922", panel: "#2b2130", card: "#382839", text: "#f4edf4", muted: "#bca8bc", accent: "#c26b8e", accentFg: "#d67c9e", accentHover: "#dc7fa4", border: "#50384f", success: "#79b89d", warning: "#d3a163", danger: "#e4888d" })
];
var FONT_SCALE_ASSETS = [
  { id: "sm", labelZh: "\u504F\u5C0F", descriptionZh: "14px \u57FA\u51C6" },
  { id: "md", labelZh: "\u6807\u51C6", descriptionZh: "15px \u57FA\u51C6" },
  { id: "lg", labelZh: "\u504F\u5927", descriptionZh: "16px \u57FA\u51C6" }
];
var DESIGN_THEME_REGISTRY = Object.fromEntries(
  DESIGN_THEME_ASSETS.map((asset) => [asset.id, asset])
);
var FONT_SCALE_REGISTRY = Object.fromEntries(
  FONT_SCALE_ASSETS.map((asset) => [asset.id, asset])
);
function isLightTheme(themeId) {
  return DESIGN_THEME_REGISTRY[themeId]?.isDark === false;
}
function normalizeThemeId(themeId) {
  return DESIGN_THEME_REGISTRY[themeId] ? themeId : "porcelain-blue";
}
function ThemePicker({ value, onChange, compact, ariaLabel = "\u754C\u9762\u4E3B\u9898", className = "" }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "group",
      "aria-label": ariaLabel,
      "data-foundation": "theme-picker",
      "data-compact": compact || void 0,
      className,
      children: /* @__PURE__ */ jsx("div", { children: DESIGN_THEME_ASSETS.map((theme2) => /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          "aria-pressed": value === theme2.id,
          onClick: () => onChange(theme2.id),
          children: [
            /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxs(
                "span",
                {
                  "aria-hidden": "true",
                  className: "flex h-5 w-5 shrink-0 overflow-hidden rounded-full border",
                  style: { borderColor: "var(--border-color)" },
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "w-1/2", style: { background: theme2.colors.app } }),
                    /* @__PURE__ */ jsx("span", { className: "w-1/2", style: { background: theme2.colors.accent } })
                  ]
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap font-medium", children: theme2.labelZh }),
              /* @__PURE__ */ jsx(
                Check,
                {
                  "aria-hidden": "true",
                  size: 14,
                  className: "ml-auto shrink-0",
                  style: { visibility: value === theme2.id ? "visible" : "hidden", color: "var(--accent-fg)" }
                }
              )
            ] }),
            !compact && /* @__PURE__ */ jsx(
              "span",
              {
                className: "mt-1.5 block text-[length:var(--type-label)]",
                style: { color: "var(--text-muted)" },
                children: theme2.descriptionZh
              }
            )
          ]
        },
        theme2.id
      )) })
    }
  );
}
var SelectField = forwardRef(
  function SelectField2({
    className = "",
    style,
    onMouseDown,
    onClick,
    onChange,
    disabled,
    required,
    autoFocus,
    tabIndex,
    title,
    children,
    value,
    defaultValue,
    id,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    "aria-required": ariaRequired,
    ...props
  }, forwardedRef) {
    const innerRef = useRef(null);
    const triggerRef = useRef(null);
    useImperativeHandle(forwardedRef, () => innerRef.current);
    const listId = useId();
    const [active, setActive] = useState(-1);
    const menuRef = useRef(null);
    const [requested, setOpen] = useState(false);
    const open = requested && !disabled;
    useLayoutEffect(() => {
      if (disabled) setOpen(false);
    }, [disabled]);
    useOverlay(open, () => setOpen(false));
    const [options, setOptions] = useState([]);
    const [currentValue, setCurrentValue] = useState("");
    const [selectedLabel, setSelectedLabel] = useState("");
    const [menuRect, setMenuRect] = useState(null);
    const syncSelectedLabel = useCallback(() => {
      const el = innerRef.current;
      if (!el) return;
      const activeOpt = el.options[el.selectedIndex];
      setCurrentValue(el.value);
      setSelectedLabel(activeOpt?.text ?? "");
    }, []);
    useLayoutEffect(() => {
      syncSelectedLabel();
    }, [value, defaultValue, children, syncSelectedLabel]);
    useEffect(() => {
      const el = innerRef.current;
      const form = el?.form;
      if (!form || !el) return;
      const reset = (event) => queueMicrotask(() => {
        if (event.defaultPrevented || innerRef.current !== el) return;
        if (value != null && !Array.isArray(value)) el.value = String(value);
        setOpen(false);
        syncSelectedLabel();
      });
      form.addEventListener("reset", reset);
      return () => form.removeEventListener("reset", reset);
    }, [props.form, value, syncSelectedLabel]);
    useLayoutEffect(() => {
      if (open && active >= 0) document.getElementById(listId + "-" + active)?.scrollIntoView?.({ block: "nearest" });
    }, [active, open, listId]);
    const parseDomOptions = useCallback((el) => {
      return Array.from(el.options).map((opt) => {
        const parent = opt.parentElement;
        const group = parent && parent.tagName === "OPTGROUP" ? parent.label || void 0 : void 0;
        return {
          value: opt.value,
          label: opt.text,
          disabled: opt.disabled || parent?.tagName === "OPTGROUP" && parent.disabled,
          group
        };
      });
    }, []);
    const syncFromDom = useCallback(() => {
      const el = innerRef.current;
      const triggerEl = triggerRef.current;
      if (!el || !triggerEl) return;
      const list = parseDomOptions(el);
      setOptions(list);
      setActive(list[el.selectedIndex]?.disabled ? -1 : el.selectedIndex);
      setCurrentValue(el.value);
      setSelectedLabel(el.options[el.selectedIndex]?.text ?? "");
      const rect = triggerEl.getBoundingClientRect();
      const groupCount = new Set(list.map((o) => o.group).filter(Boolean)).size;
      const estimatedHeight = Math.min(340, Math.max(44, list.length * 32 + groupCount * 24 + 12));
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
      const maxHeight = Math.max(120, Math.min(340, openUpward ? spaceAbove : spaceBelow));
      setMenuRect({
        top: openUpward ? rect.top - 4 : rect.bottom + 4,
        left: Math.max(8, Math.min(rect.left, window.innerWidth - Math.max(rect.width, 160) - 8)),
        width: Math.max(rect.width, 160),
        openUpward,
        maxHeight
      });
    }, [parseDomOptions]);
    useLayoutEffect(() => {
      if (!open) return;
      const el = innerRef.current;
      if (!el) return;
      const list = parseDomOptions(el);
      const highlighted = options[active]?.value;
      const next = list.findIndex((opt) => opt.value === highlighted && !opt.disabled);
      setOptions(list);
      setActive(next >= 0 ? next : list[el.selectedIndex]?.disabled ? -1 : el.selectedIndex);
    }, [open, children, parseDomOptions]);
    const toggleOpen = useCallback(() => {
      if (disabled) return;
      if (open) {
        setOpen(false);
      } else {
        syncFromDom();
        setOpen(true);
      }
    }, [disabled, open, syncFromDom]);
    const handleTriggerMouseDown = (e) => {
      onMouseDown?.(e);
    };
    const handleTriggerClick = (e) => {
      onClick?.(e);
      if (e.defaultPrevented || disabled) return;
      toggleOpen();
    };
    const handleTriggerKeyDown = (e) => {
      if (disabled) return;
      if (open && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        if (options[active] && !options[active].disabled) selectValue(options[active].value);
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
        e.preventDefault();
        if (!open) {
          syncFromDom();
          setOpen(true);
          return;
        }
        const step = e.key === "ArrowUp" || e.key === "End" ? -1 : 1;
        const start = e.key === "Home" ? -1 : e.key === "End" || active < 0 && step < 0 ? options.length : active;
        for (let i = start + step; i >= 0 && i < options.length; i += step) {
          if (!options[i].disabled) {
            setActive(i);
            break;
          }
        }
      }
    };
    const selectValue = (nextVal) => {
      const el = innerRef.current;
      setOpen(false);
      if (disabled || !el || el.value === nextVal) return;
      const nativeSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
      if (nativeSetter) {
        nativeSetter.call(el, nextVal);
      } else {
        el.value = nextVal;
      }
      el.dispatchEvent(new Event("change", { bubbles: true }));
      triggerRef.current?.focus();
    };
    useEffect(() => {
      if (!open) return;
      const handlePointerDown = (e) => {
        const target = e.target;
        if (!target) return;
        if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
        setOpen(false);
      };
      const handleKeyDown = (e) => {
        if (e.key === "Tab") {
          setOpen(false);
        }
      };
      const handleScrollOrResize = (e) => {
        if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) return;
        setOpen(false);
      };
      document.addEventListener("mousedown", handlePointerDown, true);
      document.addEventListener("keydown", handleKeyDown);
      window.addEventListener("resize", handleScrollOrResize);
      window.addEventListener("scroll", handleScrollOrResize, true);
      return () => {
        document.removeEventListener("mousedown", handlePointerDown, true);
        document.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("resize", handleScrollOrResize);
        window.removeEventListener("scroll", handleScrollOrResize, true);
      };
    }, [open]);
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          ref: triggerRef,
          id,
          type: "button",
          role: "combobox",
          "aria-expanded": open,
          "aria-controls": open ? listId : void 0,
          "aria-activedescendant": open && active >= 0 ? listId + "-" + active : void 0,
          "aria-haspopup": "listbox",
          "aria-label": ariaLabel,
          "aria-labelledby": ariaLabelledBy,
          "aria-describedby": ariaDescribedBy,
          "aria-invalid": ariaInvalid,
          "aria-required": ariaRequired ?? (required ? true : void 0),
          title,
          tabIndex,
          autoFocus,
          disabled,
          onMouseDown: handleTriggerMouseDown,
          onClick: handleTriggerClick,
          onKeyDown: handleTriggerKeyDown,
          className: `foundation-select-field theme-input inline-flex min-h-8 min-w-0 w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 text-left text-[length:var(--type-caption)] outline-none transition disabled:cursor-not-allowed disabled:opacity-50 ${className}`,
          style,
          children: [
            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: selectedLabel }),
            /* @__PURE__ */ jsx(
              ChevronDown,
              {
                size: 14,
                className: `shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`,
                style: { color: "var(--text-muted)" }
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        "select",
        {
          ...props,
          ref: innerRef,
          value,
          defaultValue,
          disabled,
          required,
          onChange: (e) => {
            onChange?.(e);
            if (value === void 0) syncSelectedLabel();
            else queueMicrotask(syncSelectedLabel);
          },
          tabIndex: -1,
          "aria-hidden": "true",
          className: "sr-only",
          children
        }
      ),
      open && menuRect && typeof document !== "undefined" ? createPortal(
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: menuRef,
            role: "listbox",
            id: listId,
            "data-foundation": "select-options",
            "aria-label": ariaLabel || (ariaLabelledBy ? void 0 : "\u4E0B\u62C9\u9009\u9879"),
            "aria-labelledby": ariaLabel ? void 0 : ariaLabelledBy,
            "data-testid": "select-field-popover",
            onMouseDown: (e) => {
              e.stopPropagation();
            },
            className: "scrollbar-hover fixed z-[var(--z-overlay-select)] overflow-y-auto rounded-[var(--radius-md)] border p-1 shadow-lg backdrop-blur-md",
            style: {
              top: menuRect.openUpward ? void 0 : menuRect.top,
              bottom: menuRect.openUpward ? window.innerHeight - menuRect.top : void 0,
              left: menuRect.left,
              width: menuRect.width,
              maxHeight: menuRect.maxHeight,
              background: "color-mix(in srgb, var(--dropdown-bg, var(--card-bg)) 97%, transparent)",
              borderColor: "var(--border-color)"
            },
            children: options.map((opt, idx) => {
              const selected = opt.value === currentValue;
              const prevGroup = idx > 0 ? options[idx - 1].group : void 0;
              const showGroupHeader = Boolean(opt.group && opt.group !== prevGroup);
              return /* @__PURE__ */ jsxs("div", { children: [
                showGroupHeader && /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: `px-2.5 pb-1 text-[length:var(--type-meta)] font-medium ${idx > 0 ? "mt-2 pt-1" : "pt-1"}`,
                    style: { color: "var(--text-muted)" },
                    children: opt.group
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    role: "option",
                    id: listId + "-" + idx,
                    tabIndex: -1,
                    "aria-selected": selected,
                    disabled: opt.disabled,
                    onMouseDown: (e) => {
                      e.preventDefault();
                    },
                    onClick: () => {
                      if (!opt.disabled) selectValue(opt.value);
                    },
                    className: "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-[length:var(--type-caption)] transition hover:bg-[var(--hover-overlay)] disabled:cursor-not-allowed disabled:opacity-45",
                    style: {
                      background: idx === active ? "var(--accent-subtle)" : void 0,
                      color: selected ? "var(--accent-fg)" : "var(--text-primary)",
                      fontWeight: selected ? 600 : 400
                    },
                    children: [
                      /* @__PURE__ */ jsx("span", { className: "truncate", children: opt.label }),
                      selected && /* @__PURE__ */ jsx(
                        Check,
                        {
                          size: 13,
                          strokeWidth: 2.3,
                          className: "shrink-0",
                          style: { color: "var(--accent-fg)" }
                        }
                      )
                    ]
                  }
                )
              ] }, `${opt.value}-${idx}`);
            })
          }
        ),
        document.body
      ) : null
    ] });
  }
);
function Skeleton({
  variant = "block",
  width,
  height,
  lines = 1,
  className = "",
  style
}) {
  const baseStyle = {
    background: "color-mix(in srgb, var(--text-muted) 14%, var(--bg-secondary))"
  };
  if (variant === "text" && lines > 1) {
    return /* @__PURE__ */ jsx("div", { className: `space-y-2 ${className}`.trim(), "aria-hidden": "true", "data-foundation": "skeleton", children: Array.from({ length: lines }).map((_, idx) => /* @__PURE__ */ jsx(
      "div",
      {
        className: "h-3.5 animate-pulse rounded-[var(--radius-sm)] motion-reduce:animate-none",
        style: {
          ...baseStyle,
          width: idx === lines - 1 ? "68%" : width ?? "100%",
          height,
          ...style
        }
      },
      idx
    )) });
  }
  const variantClass = variant === "circle" ? "rounded-full" : variant === "text" ? "h-3.5 rounded-[var(--radius-sm)]" : "rounded-[var(--radius-md)]";
  return /* @__PURE__ */ jsx(
    "div",
    {
      "aria-hidden": "true",
      "data-foundation": "skeleton",
      className: `animate-pulse motion-reduce:animate-none ${variantClass} ${className}`.trim(),
      style: {
        ...baseStyle,
        width: width ?? (variant === "circle" ? 36 : "100%"),
        height: height ?? (variant === "circle" ? 36 : variant === "text" ? 14 : 64),
        ...style
      }
    }
  );
}
function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  unit = "",
  showValue = true,
  disabled = false,
  className = ""
}) {
  const id = useId();
  return /* @__PURE__ */ jsxs("div", { className: `w-full min-w-0 space-y-1.5 ${className}`.trim(), "data-foundation": "slider", children: [
    label || showValue ? /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 text-[length:var(--type-caption)]", children: [
      label ? /* @__PURE__ */ jsx("label", { htmlFor: id, className: "font-medium", style: { color: "var(--text-primary)" }, children: label }) : /* @__PURE__ */ jsx("span", {}),
      showValue ? /* @__PURE__ */ jsxs("output", { htmlFor: id, className: "font-mono text-[length:var(--type-caption)] tabular-nums", style: { color: "var(--accent-fg)" }, children: [
        value,
        unit
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ jsx(
      "input",
      {
        id,
        type: "range",
        min,
        max,
        step,
        value,
        disabled,
        onChange: (e) => onChange(Number(e.target.value)),
        className: "w-full cursor-pointer accent-[var(--accent-emphasis)] disabled:cursor-not-allowed disabled:opacity-45"
      }
    )
  ] });
}
var SIZE_MAP = {
  sm: 14,
  md: 18,
  lg: 24
};
function Spinner({
  size = "md",
  label = "\u52A0\u8F7D\u4E2D",
  showLabel = false,
  className = ""
}) {
  return /* @__PURE__ */ jsxs(
    "span",
    {
      role: "status",
      "aria-live": "polite",
      className: `inline-flex items-center gap-2 ${className}`.trim(),
      style: { color: "var(--text-secondary)" },
      "data-foundation": "spinner",
      children: [
        /* @__PURE__ */ jsx(
          Loader2,
          {
            size: SIZE_MAP[size],
            className: "shrink-0 animate-spin motion-reduce:animate-none",
            style: { color: "var(--accent)" },
            "aria-hidden": "true"
          }
        ),
        showLabel ? /* @__PURE__ */ jsx("span", { className: "text-[length:var(--type-caption)] leading-[var(--line-height-caption)]", children: label }) : /* @__PURE__ */ jsx("span", { className: "sr-only", children: label })
      ]
    }
  );
}
function SwitchTrack({ checked, size = "md" }) {
  const trackSize = size === "sm" ? "h-4 w-7" : "h-5 w-9";
  const thumbSize = size === "sm" ? "h-3 w-3" : "h-4 w-4";
  const checkedLeft = size === "sm" ? "calc(100% - 0.875rem)" : "calc(100% - 1.125rem)";
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: `relative block ${trackSize} shrink-0 rounded-full transition`,
      style: { background: checked ? "var(--accent)" : "var(--bg-tertiary)" },
      "aria-hidden": "true",
      children: /* @__PURE__ */ jsx(
        "span",
        {
          className: `absolute top-0.5 ${thumbSize} rounded-full shadow-sm transition`,
          style: { background: "var(--input-bg)", left: checked ? checkedLeft : "0.125rem" }
        }
      )
    }
  );
}
function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  size = "md",
  showLabel = false,
  testId,
  className = ""
}) {
  return /* @__PURE__ */ jsxs(
    ActionButton,
    {
      role: "switch",
      variant: "plain",
      padding: "none",
      "aria-checked": checked,
      "aria-label": label,
      disabled,
      "data-testid": testId,
      onClick: () => onChange(!checked),
      className: `border-0 active:bg-[var(--hover-overlay)] ${showLabel ? "gap-2" : ""} ${className}`,
      style: { minHeight: "var(--switch-touch, 0px)", minWidth: "var(--switch-touch, 0px)", borderColor: "transparent", color: "var(--text-secondary)" },
      children: [
        /* @__PURE__ */ jsx(SwitchTrack, { checked, size }),
        showLabel && /* @__PURE__ */ jsx("span", { className: "text-[length:var(--type-caption)]", children: label })
      ]
    }
  );
}
function TabStrip({ label, items, activeId, onSelect, onClose, itemTestId, variant = "surface", shrink = false }) {
  const prefix = useId();
  const buttons = useRef(/* @__PURE__ */ new Map());
  const list = useRef(null);
  const restoreFocus = useRef(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  useLayoutEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    const target = buttons.current.get(activeId ?? "") ?? buttons.current.get(items[0]?.id ?? "");
    (target ?? list.current)?.focus();
  }, [items, activeId]);
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const updateOverflow = () => {
      const overflow = el.scrollWidth - el.clientWidth > 1;
      setCanScrollLeft(overflow && el.scrollLeft > 1);
      setCanScrollRight(overflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    updateOverflow();
    const onWheel = (event) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && event.deltaY !== 0) {
        el.scrollLeft += event.deltaY;
        event.preventDefault();
      }
    };
    el.addEventListener("scroll", updateOverflow, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateOverflow) : null;
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", updateOverflow);
      el.removeEventListener("wheel", onWheel);
      observer?.disconnect();
    };
  }, [items.length, activeId]);
  useEffect(() => {
    if (!activeId) return;
    buttons.current.get(activeId)?.scrollIntoView?.({ inline: "nearest", block: "nearest" });
  }, [activeId]);
  const close = (id) => {
    restoreFocus.current = true;
    onClose?.(id);
  };
  const maskImage = canScrollLeft && canScrollRight ? "linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%)" : canScrollLeft ? "linear-gradient(to right, transparent 0, black 16px, black 100%)" : canScrollRight ? "linear-gradient(to right, black 0, black calc(100% - 16px), transparent 100%)" : void 0;
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: list,
      role: "tablist",
      "aria-label": label,
      tabIndex: items.length ? -1 : 0,
      "data-foundation": "tabs",
      "data-tab-variant": variant,
      className: `no-scrollbar flex min-w-0 ${shrink ? "flex-initial" : "flex-1"} select-none items-center gap-1 overflow-x-auto`,
      style: maskImage ? { maskImage, WebkitMaskImage: maskImage } : void 0,
      children: items.map((item, index) => {
        const active = item.id === activeId;
        const compact = Boolean(item.compactWhenInactive && !active);
        return /* @__PURE__ */ jsxs(Fragment$1, { children: [
          item.separatorBefore && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "mx-1 h-3.5 w-px shrink-0", style: { background: "var(--border-subtle)" } }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              role: "presentation",
              "data-testid": itemTestId,
              "data-active": active ? "true" : void 0,
              className: `group/tab flex shrink-0 items-center transition-colors ${variant === "pill" ? "rounded-full" : variant === "underline" ? "rounded-t-lg rounded-b-none px-1 hover:bg-[var(--hover-overlay)]" : compact ? "rounded-lg px-0.5 hover:bg-[var(--hover-overlay)]" : "rounded-lg px-1 hover:bg-[var(--hover-overlay)]"}`,
              style: {
                background: variant === "surface" && active ? "var(--card-bg)" : variant === "pill" && active ? "var(--accent-subtle)" : void 0,
                boxShadow: variant === "surface" && active ? "0 1px 2px color-mix(in srgb, var(--text-primary) 5%, transparent)" : void 0
              },
              children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    ref: (node) => {
                      if (node) buttons.current.set(item.id, node);
                      else buttons.current.delete(item.id);
                    },
                    id: prefix + "-tab-" + index,
                    type: "button",
                    role: "tab",
                    "aria-selected": active,
                    "aria-controls": item.panelId,
                    tabIndex: active || !items.some((entry) => entry.id === activeId) && index === 0 ? 0 : -1,
                    title: item.title ?? (compact ? item.label : void 0),
                    "data-testid": item.testId,
                    "data-instance-id": item.id,
                    className: `inline-flex h-8 min-w-0 cursor-pointer items-center outline-offset-[-2px] transition-colors ${active ? "font-medium" : ""} ${compact ? "w-7 justify-center rounded px-0" : variant === "pill" ? `max-w-52 gap-1.5 rounded-full px-3 text-[length:var(--type-caption)] ${active ? "" : "hover:bg-[var(--hover-overlay)]"}` : variant === "underline" ? "max-w-52 gap-2 rounded-t rounded-b-none px-2 text-[length:var(--type-caption)]" : "max-w-52 gap-2 rounded px-2 text-[length:var(--type-caption)]"}`,
                    style: {
                      color: variant === "pill" ? active ? "var(--accent-fg)" : "var(--text-muted)" : active ? "var(--text-primary)" : "var(--text-muted)",
                      borderBottom: variant === "underline" ? "2px solid" : void 0,
                      borderColor: variant === "underline" ? active ? "var(--accent-fg)" : "transparent" : void 0
                    },
                    onClick: () => onSelect(item.id),
                    onAuxClick: (event) => {
                      if (event.button === 1 && onClose) {
                        event.preventDefault();
                        close(item.id);
                      }
                    },
                    onKeyDown: (event) => {
                      const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                      const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + offset + items.length) % items.length;
                      if (offset || event.key === "Home" || event.key === "End") {
                        event.preventDefault();
                        onSelect(items[nextIndex].id);
                        buttons.current.get(items[nextIndex].id)?.focus();
                      } else if (event.key === "Delete" && onClose) {
                        event.preventDefault();
                        close(item.id);
                      }
                    },
                    children: [
                      item.icon && /* @__PURE__ */ jsx("span", { className: "flex shrink-0", "aria-hidden": "true", children: item.icon }),
                      compact ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: item.label }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                        /* @__PURE__ */ jsx("span", { className: "truncate", children: item.label }),
                        item.badge
                      ] })
                    ]
                  }
                ),
                onClose && !compact && /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    "aria-label": "\u5173\u95ED" + item.label,
                    title: "\u5173\u95ED" + item.label,
                    className: `flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded transition-opacity hover:bg-[var(--hover-overlay)] ${active ? "opacity-75 hover:opacity-100" : "opacity-40 group-hover/tab:opacity-90"}`,
                    style: { color: "var(--text-muted)" },
                    onClick: () => close(item.id),
                    children: /* @__PURE__ */ jsx(X, { size: 14 })
                  }
                )
              ]
            }
          )
        ] }, item.id);
      })
    }
  );
}
var TAG_STYLES = {
  neutral: {
    background: "color-mix(in srgb, var(--text-muted) 10%, var(--bg-secondary))",
    color: "var(--text-secondary)",
    border: "var(--border-subtle)"
  },
  accent: {
    background: "var(--accent-subtle)",
    color: "var(--accent-fg)",
    border: "color-mix(in srgb, var(--accent) 28%, var(--border-color))"
  },
  success: {
    background: "color-mix(in srgb, var(--success) 12%, transparent)",
    color: "var(--success)",
    border: "color-mix(in srgb, var(--success) 28%, var(--border-color))"
  },
  warning: {
    background: "color-mix(in srgb, var(--warning) 12%, transparent)",
    color: "var(--warning)",
    border: "color-mix(in srgb, var(--warning) 28%, var(--border-color))"
  },
  danger: {
    background: "color-mix(in srgb, var(--danger) 12%, transparent)",
    color: "var(--danger)",
    border: "color-mix(in srgb, var(--danger) 28%, var(--border-color))"
  }
};
function Tag({
  children,
  tone = "neutral",
  icon,
  onRemove,
  removeLabel = "\u79FB\u9664\u6807\u7B7E",
  className = ""
}) {
  const palette = TAG_STYLES[tone];
  return /* @__PURE__ */ jsxs(
    "span",
    {
      "data-foundation": "tag",
      className: `inline-flex max-w-full items-center gap-1 rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-[length:var(--type-caption)] font-medium leading-[var(--line-height-caption)] ${className}`.trim(),
      style: {
        background: palette.background,
        color: palette.color,
        borderColor: palette.border
      },
      children: [
        icon ? /* @__PURE__ */ jsx("span", { className: "flex shrink-0", "aria-hidden": "true", children: icon }) : null,
        /* @__PURE__ */ jsx("span", { className: "truncate", children }),
        onRemove ? /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onRemove,
            "aria-label": removeLabel,
            className: "-mr-1 inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-[var(--hover-overlay)] focus-visible:outline-none",
            children: /* @__PURE__ */ jsx(X, { size: 11, "aria-hidden": "true" })
          }
        ) : null
      ]
    }
  );
}
var TextField = forwardRef(
  function TextField2({
    multiline = false,
    appearance = "outlined",
    leadingIcon,
    trailingIcon,
    wrapperClassName = "",
    className = "",
    style,
    ...props
  }, ref) {
    const isOutlined = appearance === "outlined";
    const sizeClasses = isOutlined ? multiline ? "w-full min-h-[84px] px-3 py-2 leading-[var(--line-height-body)]" : `w-full min-h-8 ${leadingIcon ? "pl-9" : "pl-3"} ${trailingIcon ? "pr-9" : "pr-3"}` : "bg-transparent";
    const classes = [
      "min-w-0 foundation-text-field outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-50",
      `foundation-text-field-${appearance}`,
      isOutlined && "text-[length:var(--type-caption)]",
      sizeClasses,
      className
    ].filter(Boolean).join(" ");
    const sharedStyle = { color: "var(--text-primary)", ...style };
    if (multiline) {
      return /* @__PURE__ */ jsx(
        "textarea",
        {
          ...props,
          ref,
          className: classes,
          style: sharedStyle
        }
      );
    }
    const inputEl = /* @__PURE__ */ jsx(
      "input",
      {
        ...props,
        ref,
        className: classes,
        style: sharedStyle
      }
    );
    if (leadingIcon || trailingIcon) {
      return /* @__PURE__ */ jsxs("div", { className: `relative flex w-full min-w-0 items-center ${wrapperClassName}`.trim(), children: [
        leadingIcon ? /* @__PURE__ */ jsx(
          "span",
          {
            className: "pointer-events-none absolute left-3 flex items-center",
            style: { color: "var(--text-muted)" },
            "aria-hidden": "true",
            children: leadingIcon
          }
        ) : null,
        inputEl,
        trailingIcon ? /* @__PURE__ */ jsx(
          "span",
          {
            className: "absolute right-3 flex items-center",
            style: { color: "var(--text-muted)" },
            children: trailingIcon
          }
        ) : null
      ] });
    }
    return inputEl;
  }
);
var HOURS = Array.from({ length: 24 }, (_, hour) => String(hour));
var TimeSelect = forwardRef(function TimeSelect2({ value, className = "", ...props }, ref) {
  return /* @__PURE__ */ jsx(SelectField, { ...props, ref, value, className, children: HOURS.map((hour) => /* @__PURE__ */ jsx("option", { value: hour, children: `${hour.padStart(2, "0")}:00` }, hour)) });
});
function resolveToastDuration(message, type, explicitMs) {
  if (typeof explicitMs === "number" && explicitMs > 0) return explicitMs;
  const chars = Array.from(message.trim()).length;
  const computed = Math.min(8500, Math.max(4e3, 3200 + chars * 75));
  return type === "error" ? Math.max(6500, computed) : computed;
}
var ToastContext = createContext({ toast: () => {
} });
function useToast() {
  return useContext(ToastContext);
}
var nextId = 0;
function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const toast = useCallback((message, type = "info", options) => {
    const id = ++nextId;
    const durationMs = resolveToastDuration(message, type, options?.durationMs);
    setItems((prev) => [
      ...prev,
      { id, message, type, durationMs, onPresented: options?.onPresented, onClick: options?.onClick }
    ]);
  }, []);
  const handleDismiss = useCallback((id) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);
  return /* @__PURE__ */ jsxs(ToastContext.Provider, { value: { toast }, children: [
    children,
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "pointer-events-none fixed right-6 z-[var(--z-toast)] flex max-w-[min(24rem,calc(100vw-2rem))] flex-col gap-2",
        style: { bottom: "max(1.5rem, env(safe-area-inset-bottom))" },
        children: items.map((item) => /* @__PURE__ */ jsx(
          ToastBubble,
          {
            item,
            onDismiss: handleDismiss
          },
          item.id
        ))
      }
    )
  ] });
}
var TYPE_STYLES = {
  success: {
    border: "color-mix(in srgb, var(--success) 38%, var(--border-color))",
    background: "color-mix(in srgb, var(--success) 10%, var(--card-bg))",
    color: "var(--success)"
  },
  error: {
    border: "color-mix(in srgb, var(--danger) 42%, var(--border-color))",
    background: "color-mix(in srgb, var(--danger) 10%, var(--card-bg))",
    color: "var(--danger)"
  },
  warning: {
    border: "color-mix(in srgb, var(--warning) 42%, var(--border-color))",
    background: "color-mix(in srgb, var(--warning) 10%, var(--card-bg))",
    color: "var(--warning)"
  },
  info: {
    border: "color-mix(in srgb, var(--accent) 38%, var(--border-color))",
    background: "color-mix(in srgb, var(--accent) 9%, var(--card-bg))",
    color: "var(--accent-fg)"
  }
};
var TYPE_ICONS = {
  success: Check,
  error: XCircle,
  warning: CircleAlert,
  info: Info
};
function ToastBubble({
  item,
  onDismiss,
  staticPreview = false
}) {
  const [visible, setVisible] = useState(staticPreview);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const element = useRef(null);
  const presented = useRef(false);
  const remainingRef = useRef(item.durationMs ?? resolveToastDuration(item.message, item.type));
  const startedAtRef = useRef(0);
  const Icon = TYPE_ICONS[item.type];
  const style = TYPE_STYLES[item.type];
  useEffect(() => {
    if (staticPreview) {
      setVisible(true);
      return;
    }
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, [staticPreview]);
  useEffect(() => {
    if (staticPreview) return;
    if (hovered || focused) {
      setVisible(true);
      return;
    }
    startedAtRef.current = Date.now();
    let removeTimer;
    const hideTimer = setTimeout(() => {
      setVisible(false);
      removeTimer = setTimeout(() => onDismiss(item.id), 320);
    }, Math.max(800, remainingRef.current));
    return () => {
      clearTimeout(hideTimer);
      if (removeTimer) clearTimeout(removeTimer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(800, remainingRef.current - elapsed);
    };
  }, [staticPreview, hovered, focused, item.id, onDismiss]);
  useEffect(() => {
    if (!visible || staticPreview || presented.current || !item.onPresented) return;
    let frame = 0;
    let cancelled = false;
    const report = () => {
      frame = requestAnimationFrame(() => {
        const node = element.current;
        if (cancelled || presented.current || !node?.isConnected || document.visibilityState !== "visible") return;
        if (!node.getBoundingClientRect().width || Number(getComputedStyle(node).opacity) <= 0) {
          report();
          return;
        }
        presented.current = true;
        item.onPresented?.();
      });
    };
    frame = requestAnimationFrame(report);
    const onVisibilityChanged = () => {
      cancelAnimationFrame(frame);
      if (document.visibilityState === "visible") report();
    };
    document.addEventListener("visibilitychange", onVisibilityChanged);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibilityChanged);
    };
  }, [visible, staticPreview, item]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: element,
      className: `pointer-events-auto flex items-start gap-2 rounded-lg border px-3.5 py-2.5 shadow-lg backdrop-blur-sm transition-all duration-300 ${item.onClick ? "cursor-pointer hover:opacity-95" : ""} ${staticPreview ? "w-full" : ""} ${visible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"}`,
      style: { borderColor: style.border, background: style.background, color: style.color },
      role: "status",
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      },
      onClick: () => item.onClick?.(),
      children: [
        /* @__PURE__ */ jsx(Icon, { size: 15, strokeWidth: 1.8, className: "mt-0.5 shrink-0", "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("span", { className: "min-w-0 text-[length:var(--type-caption)] leading-5", style: { color: "var(--text-primary)" }, children: item.onClick ? /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[var(--accent)]",
            onClick: (event) => {
              event.stopPropagation();
              item.onClick?.();
            },
            children: item.message
          }
        ) : item.message }),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: (e) => {
              e.stopPropagation();
              onDismiss(item.id);
            },
            className: `mt-0.5 shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${staticPreview ? "ml-auto" : ""}`,
            style: { color: "var(--text-muted)" },
            "aria-label": "\u5173\u95ED\u901A\u77E5",
            children: /* @__PURE__ */ jsx(X, { size: 14, strokeWidth: 1.8, "aria-hidden": "true" })
          }
        )
      ]
    }
  );
}
function ToastPreview({ items }) {
  const [visibleItems, setVisibleItems] = useState(items);
  return /* @__PURE__ */ jsx("div", { className: "flex w-full max-w-md flex-col gap-2", children: visibleItems.map((item) => /* @__PURE__ */ jsx(
    ToastBubble,
    {
      item,
      onDismiss: (id) => setVisibleItems((current) => current.filter((entry) => entry.id !== id)),
      staticPreview: true
    },
    item.id
  )) });
}
function WorkspaceSubtoolbar({
  leading,
  center,
  trailing,
  annotateAction,
  saveAction,
  copyAction,
  onOpenExternal,
  children,
  className = "",
  testId
}) {
  const showSave = Boolean(saveAction?.dirty);
  const hasStandardTrailing = trailing != null || Boolean(copyAction) || Boolean(onOpenExternal);
  const pillControlStyle = {
    borderColor: "color-mix(in srgb, var(--border-color) 65%, transparent)",
    background: "color-mix(in srgb, var(--card-bg) 94%, transparent)",
    color: "var(--text-secondary)"
  };
  const annotateButton = annotateAction ? /* @__PURE__ */ jsx(
    Tooltip,
    {
      label: annotateAction.active ? "\u9000\u51FA\u6279\u6CE8" : annotateAction.hint ?? "\u6279\u6CE8",
      shortcut: "Ctrl+Shift+.",
      side: "bottom",
      align: "start",
      children: /* @__PURE__ */ jsx(
        IconButton,
        {
          label: annotateAction.active ? "\u9000\u51FA\u6279\u6CE8 (Ctrl+Shift+.)" : `${annotateAction.hint ?? "\u6279\u6CE8"} (Ctrl+Shift+.)`,
          title: "",
          "aria-pressed": annotateAction.active,
          size: 28,
          "data-testid": "workspace-annotate-toggle",
          className: "!rounded-full border shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition",
          style: annotateAction.active ? {
            borderColor: "color-mix(in srgb, var(--accent) 35%, transparent)",
            background: "var(--accent-subtle)",
            color: "var(--accent-fg)"
          } : pillControlStyle,
          onClick: annotateAction.onToggle,
          children: /* @__PURE__ */ jsx(MousePointerClick, { size: 15, strokeWidth: 1.75, "aria-hidden": "true" })
        }
      )
    }
  ) : null;
  const saveButton = showSave && saveAction ? /* @__PURE__ */ jsxs(
    ActionButton,
    {
      size: "sm",
      tone: "accent",
      className: "!min-h-7 !rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
      disabled: saveAction.saving,
      onClick: saveAction.onSave,
      children: [
        /* @__PURE__ */ jsx(Save, { size: 13, strokeWidth: 1.8 }),
        /* @__PURE__ */ jsx("span", { children: saveAction.saving ? "\u4FDD\u5B58\u4E2D\u2026" : saveAction.count && saveAction.count > 0 ? `\u4FDD\u5B58 (${saveAction.count})` : "\u4FDD\u5B58" })
      ]
    }
  ) : null;
  const leadingNode = leading != null || annotateButton != null || saveButton != null ? /* @__PURE__ */ jsxs(Fragment, { children: [
    leading,
    annotateButton,
    saveButton
  ] }) : null;
  const trailingNode = hasStandardTrailing ? /* @__PURE__ */ jsxs(Fragment, { children: [
    trailing,
    copyAction && /* @__PURE__ */ jsx(
      IconButton,
      {
        label: copyAction.copied ? "\u5DF2\u590D\u5236" : copyAction.label ?? "\u590D\u5236",
        size: 28,
        className: "!rounded-full border shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition",
        style: copyAction.copied ? {
          borderColor: "color-mix(in srgb, var(--success) 35%, transparent)",
          background: "color-mix(in srgb, var(--card-bg) 94%, transparent)",
          color: "var(--success)"
        } : pillControlStyle,
        onClick: copyAction.onCopy,
        children: copyAction.copied ? /* @__PURE__ */ jsx(Check, { size: 15, strokeWidth: 1.75 }) : /* @__PURE__ */ jsx(Copy, { size: 15, strokeWidth: 1.75 })
      }
    ),
    onOpenExternal && /* @__PURE__ */ jsx(
      IconButton,
      {
        label: "\u7528\u7CFB\u7EDF\u5E94\u7528\u6253\u5F00",
        size: 28,
        className: "!rounded-full border shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition",
        style: pillControlStyle,
        onClick: onOpenExternal,
        children: /* @__PURE__ */ jsx(ExternalLink, { size: 15, strokeWidth: 1.75 })
      }
    )
  ] }) : null;
  if (children !== void 0) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        "data-foundation": "workspace-subtoolbar",
        "data-testid": testId,
        className: `workspace-subtoolbar relative z-[var(--z-sticky)] flex shrink-0 select-none items-center gap-2 px-4 text-[length:var(--type-meta)] ${className}`.trim(),
        children
      }
    );
  }
  if (center !== void 0) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-foundation": "workspace-subtoolbar",
        "data-testid": testId,
        className: `workspace-subtoolbar relative z-[var(--z-sticky)] grid shrink-0 select-none grid-cols-3 items-center gap-2 px-4 text-[length:var(--type-meta)] ${className}`.trim(),
        children: [
          /* @__PURE__ */ jsx("div", { className: "flex min-w-0 items-center justify-start gap-2", children: leadingNode }),
          /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center gap-1", children: center }),
          /* @__PURE__ */ jsx("div", { className: "flex min-w-0 items-center justify-end gap-1.5", children: trailingNode })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-foundation": "workspace-subtoolbar",
      "data-testid": testId,
      className: `workspace-subtoolbar relative z-[var(--z-sticky)] flex shrink-0 select-none items-center justify-between gap-2 px-4 text-[length:var(--type-meta)] ${className}`.trim(),
      children: [
        /* @__PURE__ */ jsx("div", { className: "flex min-w-0 items-center gap-2", children: leadingNode }),
        trailingNode != null && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1.5", children: trailingNode })
      ]
    }
  );
}
function WorkspaceToolMenu({ items, onSelect, testId }) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const toggleMenu = () => {
    setOpen((value) => {
      const next = !value;
      if (next && triggerRef.current && typeof window !== "undefined") {
        const rect = triggerRef.current.getBoundingClientRect();
        setAlignRight(window.innerWidth - rect.left < 176);
      }
      return next;
    });
  };
  const choose = (id) => {
    setOpen(false);
    onSelect(id);
    triggerRef.current?.focus();
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: rootRef,
      className: "relative shrink-0",
      onBlur: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      },
      onKeyDown: (event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
          triggerRef.current?.focus();
        }
      },
      children: [
        /* @__PURE__ */ jsx(
          IconButton,
          {
            ref: triggerRef,
            label: "\u6DFB\u52A0\u5DE5\u4F5C\u533A\u5185\u5BB9",
            size: 28,
            "aria-haspopup": "menu",
            "aria-expanded": open,
            onClick: toggleMenu,
            "data-testid": testId,
            children: /* @__PURE__ */ jsx(Plus, { size: 15, strokeWidth: 1.8, "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ jsx(
          PopoverSurface,
          {
            open,
            onClose: () => setOpen(false),
            containerRef: rootRef,
            placement: alignRight ? "bottom-right" : "bottom-left",
            role: "menu",
            ariaLabel: "\u6DFB\u52A0\u5DE5\u4F5C\u533A\u5185\u5BB9",
            closeOnEscape: false,
            className: "w-40",
            onKeyDown: (event) => {
              const menuItems = Array.from(event.currentTarget.querySelectorAll("[role=menuitem]"));
              const index = menuItems.indexOf(document.activeElement);
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                menuItems[(index + (event.key === "ArrowDown" ? 1 : menuItems.length - 1)) % menuItems.length]?.focus();
              }
            },
            children: items.map((item, index) => /* @__PURE__ */ jsx(
              FloatingMenuItem,
              {
                autoFocus: index === 0,
                icon: item.icon,
                onClick: () => choose(item.id),
                children: item.label
              },
              item.id
            ))
          }
        )
      ]
    }
  );
}
function useSurfaceTheme(ref) {
  const [theme2, setTheme] = useState(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const style = getComputedStyle(element);
      const scheme = style.colorScheme;
      const legacyId = element.closest("[data-theme]")?.getAttribute("data-theme") || "dark";
      const token = (name) => style.getPropertyValue(name).trim();
      const next = {
        mode: scheme === "light" || scheme === "dark" ? scheme : isLightTheme(legacyId) ? "light" : "dark",
        background: token("--bg-inset"),
        surface: token("--bg-secondary"),
        text: token("--text-primary"),
        muted: token("--text-muted"),
        border: token("--border-color"),
        accent: token("--accent"),
        fontFamily: style.fontFamily
      };
      setTheme((current) => JSON.stringify(current) === JSON.stringify(next) ? current : next);
    };
    update();
    const observer = new MutationObserver(update);
    for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
      observer.observe(ancestor, { attributes: true, attributeFilter: ["style", "class", "data-theme", "data-playground-theme"] });
    }
    return () => observer.disconnect();
  }, [ref]);
  return theme2;
}

// src/shared/runtime.ts
var THEME_STORAGE_KEY = "theme";
var FONT_SCALE_STORAGE_KEY = "fontScale";
var THEME_REVEAL_FEATHER = 200;
var themeTransitionSeq = 0;
function applyMrcapTheme(themeId, options = {}) {
  const normalized = normalizeThemeId(themeId);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = normalized;
  }
  if (options.persist !== false) {
    try {
      localStorage.setItem(options.storageKey ?? THEME_STORAGE_KEY, normalized);
    } catch {
    }
  }
  return normalized;
}
function getThemeTransitionOrigin(source) {
  if (!source) return void 0;
  if ("clientX" in source || "clientY" in source) {
    const cx = source.clientX ?? 0;
    const cy = source.clientY ?? 0;
    if (cx > 0 || cy > 0) return { x: cx, y: cy };
    const el = source.currentTarget;
    if (el && typeof el.getBoundingClientRect === "function") {
      const rect = el.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    return void 0;
  }
  if ("getBoundingClientRect" in source && typeof source.getBoundingClientRect === "function") {
    const rect = source.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  return void 0;
}
function ensureThemeRevealAura() {
  if (typeof document === "undefined" || !document.body) return;
  if (document.querySelector(".theme-reveal-aura")) return;
  const aura = document.createElement("div");
  aura.className = "theme-reveal-aura";
  aura.setAttribute("aria-hidden", "true");
  document.body.appendChild(aura);
}
function transitionMrcapTheme(themeId, options = {}) {
  const normalized = normalizeThemeId(themeId);
  if (typeof document === "undefined" || typeof window === "undefined") {
    return applyMrcapTheme(normalized, options);
  }
  const current = document.documentElement.dataset.theme;
  if (current === normalized) {
    options.onApply?.(normalized);
    return normalized;
  }
  const apply = () => {
    applyMrcapTheme(normalized, options);
    options.onApply?.(normalized);
  };
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const startTransition = document.startViewTransition?.bind(document);
  if (reducedMotion || !startTransition) {
    apply();
    return normalized;
  }
  ensureThemeRevealAura();
  const seq = ++themeTransitionSeq;
  const x = options.origin?.x ?? window.innerWidth / 2;
  const y = options.origin?.y ?? window.innerHeight / 2;
  const maxDist = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );
  const endRadius = Math.ceil(maxDist + THEME_REVEAL_FEATHER);
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--theme-reveal-x", `${x}px`);
  rootStyle.setProperty("--theme-reveal-y", `${y}px`);
  rootStyle.setProperty("--theme-reveal-end", `${endRadius}px`);
  rootStyle.setProperty("--theme-reveal-feather", `${THEME_REVEAL_FEATHER}px`);
  rootStyle.setProperty("--theme-reveal-accent", DESIGN_THEME_REGISTRY[normalized].colors.accent);
  document.documentElement.setAttribute("data-theme-transitioning", "true");
  const transition = startTransition(apply);
  transition.finished.finally(() => {
    if (seq !== themeTransitionSeq) return;
    document.documentElement.removeAttribute("data-theme-transitioning");
    rootStyle.removeProperty("--theme-reveal-x");
    rootStyle.removeProperty("--theme-reveal-y");
    rootStyle.removeProperty("--theme-reveal-end");
    rootStyle.removeProperty("--theme-reveal-feather");
    rootStyle.removeProperty("--theme-reveal-accent");
  }).catch(() => {
  });
  return normalized;
}
function applyMrcapFontScale(scale, options = {}) {
  const normalized = scale === "sm" || scale === "lg" ? scale : "md";
  if (typeof document !== "undefined") {
    document.documentElement.dataset.fontScale = normalized;
  }
  if (options.persist !== false) {
    try {
      localStorage.setItem(options.storageKey ?? FONT_SCALE_STORAGE_KEY, normalized);
    } catch {
    }
  }
  return normalized;
}
function installScrollbarAutoHide() {
  if (typeof document === "undefined" || typeof window === "undefined") return () => {
  };
  const scrollTimers = /* @__PURE__ */ new WeakMap();
  const markScrollbarActive = (target) => {
    const prev = scrollTimers.get(target);
    if (prev?.idle !== void 0) window.clearTimeout(prev.idle);
    if (prev?.cleanup !== void 0) window.clearTimeout(prev.cleanup);
    if (target.getAttribute("data-scrolling") !== "true") {
      target.setAttribute("data-scrolling", "true");
    }
    const timers = {};
    timers.idle = window.setTimeout(() => {
      target.setAttribute("data-scrolling", "idle");
      timers.cleanup = window.setTimeout(() => {
        if (target.getAttribute("data-scrolling") === "idle") {
          target.removeAttribute("data-scrolling");
        }
        scrollTimers.delete(target);
      }, 340);
    }, 750);
    scrollTimers.set(target, timers);
  };
  const onScroll = (event) => {
    if (event.target instanceof Element) markScrollbarActive(event.target);
  };
  let pointerTick = 0;
  const onPointerMove = (event) => {
    const now = Date.now();
    if (now - pointerTick < 80) return;
    pointerTick = now;
    let node = event.target instanceof Element ? event.target : null;
    while (node && node !== document.documentElement) {
      if (node.scrollHeight > node.clientHeight + 2) {
        const rect = node.getBoundingClientRect();
        if (rect.right - event.clientX <= 16 && rect.right - event.clientX >= -2) {
          markScrollbarActive(node);
          break;
        }
      }
      node = node.parentElement;
    }
  };
  document.addEventListener("scroll", onScroll, true);
  document.addEventListener("pointermove", onPointerMove, { passive: true });
  return () => {
    document.removeEventListener("scroll", onScroll, true);
    document.removeEventListener("pointermove", onPointerMove);
  };
}
function initMrcapRuntime(options = {}) {
  if (typeof document !== "undefined") {
    try {
      applyMrcapTheme(localStorage.getItem(options.themeKey ?? THEME_STORAGE_KEY), { persist: false });
      applyMrcapFontScale(localStorage.getItem(options.fontScaleKey ?? FONT_SCALE_STORAGE_KEY), { persist: false });
    } catch {
      applyMrcapTheme("porcelain-blue", { persist: false });
      applyMrcapFontScale("md", { persist: false });
    }
  }
  return installScrollbarAutoHide();
}

// src/registry/ui-component-registry.ts
var FOUNDATION_GROUPS = [
  { id: "buttons", labelZh: "\u6309\u94AE", descriptionZh: "\u4E3B\u8981\u3001\u6B21\u8981\u3001\u56FE\u6807\u4E0E\u8F7B\u6587\u5B57\u52A8\u4F5C\u6309\u94AE" },
  { id: "input-form", labelZh: "\u8F93\u5165\u4E0E\u8868\u5355", descriptionZh: "\u6587\u672C\u6846\u3001\u8868\u5355\u5B57\u6BB5\u3001\u590D\u9009\u6846\u4E0E\u5F00\u5173" },
  { id: "selection", labelZh: "\u9009\u62E9\u4E0E\u5207\u6362", descriptionZh: "\u4E0B\u62C9\u9009\u62E9\u3001\u65E5\u671F\u3001\u6574\u70B9\u65F6\u95F4\u3001\u6807\u7B7E\u4E0E\u5206\u6BB5\u5207\u6362" },
  { id: "overlay", labelZh: "\u6D6E\u5C42\u4E0E\u786E\u8BA4", descriptionZh: "\u6A21\u6001\u5F39\u7A97\u3001\u786E\u8BA4\u9762\u677F\u3001\u5F39\u51FA\u5C42\u3001\u63D0\u793A\u6D6E\u5C42\u4E0E\u6298\u53E0" },
  { id: "badge-tag", labelZh: "\u5FBD\u6807\u4E0E\u6807\u7B7E", descriptionZh: "\u72B6\u6001\u5FBD\u6807\u4E0E\u53EF\u79FB\u9664\u5206\u7C7B\u82AF\u7247" },
  { id: "state-feedback", labelZh: "\u72B6\u6001\u4E0E\u53CD\u9988", descriptionZh: "\u7A7A\u6001\u3001\u9519\u8BEF\u6001\u3001\u884C\u5185\u63D0\u793A\u3001\u5168\u5C40 Toast \u4E0E\u9519\u8BEF\u8FB9\u754C" },
  { id: "loading-progress", labelZh: "\u52A0\u8F7D\u4E0E\u8FDB\u5EA6", descriptionZh: "\u52A0\u8F7D\u6307\u793A\u5668\u3001\u9AA8\u67B6\u5C4F\u4E0E\u4EFB\u52A1\u8FDB\u5EA6\u6761" },
  { id: "cards-media", labelZh: "\u5361\u7247\u4E0E\u5A92\u4F53", descriptionZh: "\u8BED\u4E49\u5361\u7247\u3001\u753B\u5ECA\u5361\u7247\u3001\u6307\u6807\u6761\u4E0E\u56FE\u7247\u653E\u5927\u9884\u89C8" },
  { id: "layout-nav", labelZh: "\u5E03\u5C40\u4E0E\u5DE5\u5177\u680F", descriptionZh: "\u9875\u9762\u6807\u9898\u3001\u8BE6\u60C5\u9876\u680F\u3001\u6EDA\u52A8\u533A\u3001\u5206\u9694\u7EBF\u4E0E\u5DE5\u4F5C\u533A\u5DE5\u5177\u680F" },
  { id: "mobile", labelZh: "\u79FB\u52A8\u7AEF", descriptionZh: "\u624B\u673A\u9876\u680F\u3001\u5E95\u90E8\u5BFC\u822A\u3001\u64CD\u4F5C\u83DC\u5355\u3001\u5206\u7EC4\u5217\u8868\u4E0E\u60AC\u6D6E\u6309\u94AE\uFF08\u81EA\u52A8\u907F\u8BA9\u5B89\u5168\u533A\uFF09" }
];
var assets = [
  // 按钮
  { key: "action-button", exportName: "ActionButton", labelZh: "\u6587\u5B57\u52A8\u4F5C\u6309\u94AE", labelEn: "ActionButton", group: "buttons", descriptionZh: "\u652F\u6301 default / plain / solid \u4E0E accent / neutral / danger \u7684\u7EDF\u4E00\u8BED\u4E49\u52A8\u4F5C\u6309\u94AE\u3002" },
  { key: "button", exportName: "Button", labelZh: "\u57FA\u7840\u6309\u94AE", labelEn: "Button", group: "buttons", descriptionZh: "\u901A\u7528\u6309\u94AE\u539F\u8BED\uFF0C\u590D\u7528\u7EDF\u4E00\u5706\u89D2\u3001\u7126\u70B9\u73AF\u4E0E\u7981\u7528\u6001\u5951\u7EA6\u3002" },
  { key: "icon-button", exportName: "IconButton", labelZh: "\u56FE\u6807\u6309\u94AE", labelEn: "IconButton", group: "buttons", descriptionZh: "\u56FA\u5B9A\u547D\u4E2D\u69FD\u4F4D\u7684\u56FE\u6807\u6309\u94AE\uFF0Chover/active \u4E0D\u6539\u53D8\u5C3A\u5BF8\u3002" },
  // 输入与表单
  { key: "text-field", exportName: "TextField", labelZh: "\u8F93\u5165\u6846", labelEn: "TextField", group: "input-form", descriptionZh: "2.0 \u9ED8\u8BA4 outlined \u6210\u54C1\u6846\uFF0C\u652F\u6301\u524D\u7F6E/\u540E\u7F6E\u56FE\u6807\u3001\u591A\u884C\u4E0E embedded \u5D4C\u5165\u6001\u3002" },
  { key: "form-field", exportName: "FormField", labelZh: "\u8868\u5355\u5B57\u6BB5", labelEn: "FormField", group: "input-form", descriptionZh: "\u7EDF\u4E00\u5305\u88C5 label\u3001\u5FC5\u586B\u661F\u6807\u3001\u8F85\u52A9\u8BF4\u660E\u4E0E\u9519\u8BEF\u63D0\u793A\uFF0C\u81EA\u52A8\u5173\u8054 aria-describedby\u3002" },
  { key: "checkbox-field", exportName: "CheckboxField", labelZh: "\u590D\u9009\u6846", labelEn: "CheckboxField", group: "input-form", descriptionZh: "\u4E3B\u9898\u5316\u590D\u9009\u6846\uFF0C\u652F\u6301\u76F4\u63A5\u4F20 label \u6210\u7EC4\u3002" },
  { key: "switch", exportName: "Switch", labelZh: "\u5F00\u5173", labelEn: "Switch", group: "input-form", descriptionZh: '\u5177\u5907 role="switch" \u8BED\u4E49\u7684\u5373\u65F6\u542F\u505C\u5F00\u5173\u3002' },
  { key: "radio-group", exportName: "RadioGroup", labelZh: "\u5355\u9009\u7EC4", labelEn: "RadioGroup", group: "input-form", descriptionZh: "\u652F\u6301\u7D27\u51D1\u884C\u5185\u6001\u4E0E\u5361\u7247\u9009\u62E9\u6001\u7684\u4E92\u65A5\u5355\u9009\u7EC4\u3002" },
  { key: "slider", exportName: "Slider", labelZh: "\u6ED1\u5757", labelEn: "Slider", group: "input-form", descriptionZh: "\u5E26\u7B49\u5BBD\u6570\u503C\u8BFB\u6570\u4E0E\u5355\u4F4D\u7684\u4E3B\u9898\u5316\u8FDE\u7EED\u6ED1\u5757\u3002" },
  // 选择与切换
  { key: "select-field", exportName: "SelectField", labelZh: "\u4E0B\u62C9\u9009\u62E9", labelEn: "SelectField", group: "selection", descriptionZh: "\u53EF\u89C1 combobox \u89E6\u53D1\u5668 + Portal \u4E3B\u9898\u5316\u6D6E\u5C42 + sr-only \u771F select\u3002" },
  { key: "combobox", exportName: "Combobox", labelZh: "\u53EF\u641C\u7D22\u9009\u62E9", labelEn: "Combobox", group: "selection", descriptionZh: "\u652F\u6301\u5173\u952E\u8BCD\u5B9E\u65F6\u8FC7\u6EE4\u4E0E\u952E\u76D8\u4E0A\u4E0B/\u56DE\u8F66\u9009\u5B9A\u7684 Portal \u4E0B\u62C9\u6846\u3002" },
  { key: "date-field", exportName: "DateField", labelZh: "\u65E5\u671F\u9009\u62E9", labelEn: "DateField", group: "selection", descriptionZh: '\u4E3B\u9898\u5316\u65E5\u671F\u9009\u62E9\u5668\uFF0C\u66FF\u4EE3\u539F\u751F type="date"\u3002' },
  { key: "time-select", exportName: "TimeSelect", labelZh: "\u6574\u70B9\u65F6\u95F4", labelEn: "TimeSelect", group: "selection", descriptionZh: "\u6309\u6574\u70B9/\u65F6\u95F4\u69FD\u9009\u62E9\u7684\u8F7B\u91CF\u65F6\u95F4\u9009\u62E9\u5668\u3002" },
  { key: "tab-strip", exportName: "TabStrip", labelZh: "\u6807\u7B7E\u5207\u6362", labelEn: "TabStrip", group: "selection", descriptionZh: "\u652F\u6301\u4E0B\u5212\u7EBF\u4E0E surface \u4E24\u79CD\u89C6\u89C9\u5F62\u6001\u7684\u6807\u7B7E\u5207\u6362\u6761\u3002" },
  { key: "segmented-control", exportName: "SegmentedControl", labelZh: "\u5206\u6BB5\u9009\u62E9", labelEn: "SegmentedControl", group: "selection", descriptionZh: "\u80F6\u56CA\u5F0F\u5206\u6BB5\u9009\u62E9\u5668\uFF0C\u517C\u987E\u684C\u9762\u7D27\u51D1\u6001\u4E0E\u79FB\u52A8\u7AEF\u89E6\u63A7\u70ED\u533A\u3002" },
  { key: "theme-picker", exportName: "ThemePicker", labelZh: "\u4E3B\u9898\u9009\u62E9", labelEn: "ThemePicker", group: "selection", descriptionZh: "\u6309\u5BB9\u5668\u5BBD\u5EA6\u6362\u5217\u7684\u4E3B\u9898\u5361\uFF0C\u652F\u6301\u7D27\u51D1\u6A21\u5F0F\u548C\u9009\u4E2D\u6807\u8BB0\u3002" },
  // 浮层与确认
  { key: "modal-shell", exportName: "ModalShell", labelZh: "\u5BF9\u8BDD\u6846", labelEn: "ModalShell", group: "overlay", descriptionZh: "Portal \u6A21\u6001\u5BB9\u5668\uFF08\u542B ConfirmDialog\uFF09\uFF0C\u652F\u6301 Esc\u3001\u906E\u7F69\u5173\u95ED\u63A7\u5236\u4E0E\u79FB\u52A8\u7AEF\u5B89\u5168\u533A\u3002" },
  { key: "drawer", exportName: "Drawer", labelZh: "\u62BD\u5C49\u4E0E\u5E95\u90E8\u5F39\u5C42", labelEn: "Drawer", group: "overlay", descriptionZh: "\u652F\u6301\u53F3\u4FA7/\u5DE6\u4FA7\u62BD\u5C49\u4E0E\u79FB\u52A8\u7AEF\u5E95\u90E8 BottomSheet\uFF0C\u81EA\u52A8\u907F\u8BA9\u5B89\u5168\u533A\u3002" },
  { key: "confirm-panel", exportName: "ConfirmPanel", labelZh: "\u5E94\u7528\u5185\u786E\u8BA4\u9762\u677F", labelEn: "ConfirmPanel", group: "overlay", descriptionZh: "\u53EF\u5185\u5D4C\u4E8E\u9875\u9762\u6216\u5F39\u7A97\u7684\u9AD8\u98CE\u9669\u4E8C\u6B21\u786E\u8BA4\u9762\u677F\u3002" },
  { key: "popover-surface", exportName: "PopoverSurface", labelZh: "\u5F39\u51FA\u5C42", labelEn: "PopoverSurface", group: "overlay", descriptionZh: "\u4F7F\u7528 --dropdown-bg \u4E0E --z-popover \u7684\u7EDF\u4E00\u5F39\u51FA\u5C42\u8868\u9762\u3002" },
  { key: "dropdown-menu", exportName: "DropdownMenu", labelZh: "\u4E0B\u62C9\u83DC\u5355", labelEn: "DropdownMenu", group: "overlay", descriptionZh: "\u5706\u89D2\u5185\u7F29 2.0 \u83DC\u5355\u9879\u3001\u652F\u6301\u5FEB\u6377\u952E\u4E0E\u5371\u9669\u9879\u7684 Portal \u4E0B\u62C9\u83DC\u5355\u3002" },
  { key: "context-menu", exportName: "ContextMenu", labelZh: "\u53F3\u952E\u83DC\u5355", labelEn: "ContextMenu", group: "overlay", descriptionZh: "\u53F3\u952E\u89E6\u53D1\u3001\u81EA\u52A8\u9632\u89C6\u53E3\u6EA2\u51FA\u7684 Portal \u4E0A\u4E0B\u6587\u83DC\u5355\u3002" },
  { key: "command-palette", exportName: "CommandPalette", labelZh: "\u547D\u4EE4\u9762\u677F", labelEn: "CommandPalette", group: "overlay", descriptionZh: "\u2318K \u5168\u5C40\u641C\u7D22\u4E0E\u5FEB\u6377\u52A8\u4F5C\u6267\u884C\u9762\u677F\uFF0C\u652F\u6301\u4E2D\u6587 IME \u4FDD\u62A4\u3002" },
  { key: "tooltip", exportName: "Tooltip", labelZh: "\u63D0\u793A\u6D6E\u5C42", labelEn: "Tooltip", group: "overlay", descriptionZh: "\u7EAF\u4FE1\u606F\u63D0\u793A\u6D6E\u5C42\uFF08\u542B Kbd \u5FEB\u6377\u952E\u80F6\u56CA\uFF09\uFF0C\u4E0D\u627F\u8F7D\u4EA4\u4E92\u64CD\u4F5C\u3002" },
  { key: "disclosure", exportName: "Disclosure", labelZh: "\u6298\u53E0\u5C55\u5F00", labelEn: "Disclosure", group: "overlay", descriptionZh: "\u5E26\u5E73\u6ED1\u52A8\u6548\u7684\u53EF\u6298\u53E0\u4FE1\u606F\u533A\u5757\u3002" },
  // 徽标与标签
  { key: "badge", exportName: "Badge", labelZh: "\u5FBD\u6807", labelEn: "Badge", group: "badge-tag", descriptionZh: "\u652F\u6301 5 \u79CD\u8BED\u4E49\u8272\u7684\u7D27\u51D1\u72B6\u6001\u5FBD\u6807\u3002" },
  { key: "tag", exportName: "Tag", labelZh: "\u6807\u7B7E", labelEn: "Tag", group: "badge-tag", descriptionZh: "\u8BED\u4E49\u5206\u7C7B\u6807\u7B7E\u4E0E\u53EF\u79FB\u9664\u82AF\u7247\u3002" },
  { key: "avatar", exportName: "Avatar", labelZh: "\u5934\u50CF", labelEn: "Avatar", group: "badge-tag", descriptionZh: "\u56FE\u7247\u5931\u8D25\u81EA\u52A8\u56DE\u9000\u9996\u5B57\u7684\u8BED\u4E49\u5934\u50CF\uFF0C\u652F\u6301 5 \u6863\u5C3A\u5BF8\u4E0E\u5728\u7EBF\u72B6\u6001\u70B9\u3002" },
  // 状态与反馈
  { key: "empty-state", exportName: "EmptyState", labelZh: "\u7A7A\u6001", labelEn: "EmptyState", group: "state-feedback", descriptionZh: "\u5168\u5BBD\u8D34\u9876\u57FA\u7EBF\u7684\u7A7A\u72B6\u6001\u5C55\u793A\u7EC4\u4EF6\u3002" },
  { key: "error-state", exportName: "ErrorState", labelZh: "\u9519\u8BEF\u6001", labelEn: "ErrorState", group: "state-feedback", descriptionZh: "\u5E26\u53EF\u8BFB\u8BF4\u660E\u4E0E\u6062\u590D\u52A8\u4F5C\u7684\u9519\u8BEF\u72B6\u6001\u5361\u3002" },
  { key: "inline-notice", exportName: "InlineNotice", labelZh: "\u884C\u5185\u63D0\u793A\u6761", labelEn: "InlineNotice", group: "state-feedback", descriptionZh: "\u5D4C\u5165\u5185\u5BB9\u6D41\u7684\u4FE1\u606F/\u6210\u529F/\u8B66\u544A/\u9519\u8BEF\u63D0\u793A\u6761\u3002" },
  { key: "toast", exportName: "ToastProvider", labelZh: "\u5168\u5C40\u63D0\u793A\u6761", labelEn: "Toast", group: "state-feedback", descriptionZh: "\u6309\u5B57\u6570\u81EA\u9002\u5E94\u505C\u7559\u65F6\u957F\u3001hover \u6682\u505C\u5012\u8BA1\u65F6\u3001\u56DB\u6001\u8BED\u4E49\u8272\u7684\u5168\u5C40 Toast \u4F53\u7CFB\u3002" },
  { key: "error-boundary", exportName: "ErrorBoundary", labelZh: "\u9519\u8BEF\u8FB9\u754C", labelEn: "ErrorBoundary", group: "state-feedback", descriptionZh: "\u9632\u6B62\u5B50\u6811\u5F02\u5E38\u767D\u5C4F\u7684\u6839\u7EA7\u6E32\u67D3\u9519\u8BEF\u515C\u5E95\u5BB9\u5668\u3002" },
  // 加载与进度
  { key: "spinner", exportName: "Spinner", labelZh: "\u52A0\u8F7D\u6307\u793A\u5668", labelEn: "Spinner", group: "loading-progress", descriptionZh: "\u4E09\u6863\u5C3A\u5BF8\u52A0\u8F7D\u6307\u793A\u5668\uFF0C\u5C0A\u91CD\u51CF\u5C11\u52A8\u6548\u504F\u597D\u3002" },
  { key: "skeleton", exportName: "Skeleton", labelZh: "\u9AA8\u67B6\u5C4F", labelEn: "Skeleton", group: "loading-progress", descriptionZh: "\u6587\u672C/\u5757/\u5706\u5F62\u5360\u4F4D\u9AA8\u67B6\u5C4F\uFF0C\u81EA\u9002\u5E94\u56DB\u5957\u4E3B\u9898\u3002" },
  { key: "progress", exportName: "Progress", labelZh: "\u8FDB\u5EA6\u6761", labelEn: "Progress", group: "loading-progress", descriptionZh: "\u786E\u5B9A\u6001\u4E0E\u4E0D\u786E\u5B9A\u6001\u8FDB\u5EA6\u6761\uFF0C\u5E26\u6807\u51C6 progressbar \u8BED\u4E49\u3002" },
  // 卡片与媒体
  { key: "surface-card", exportName: "SurfaceCard", labelZh: "\u5361\u7247", labelEn: "SurfaceCard", group: "cards-media", descriptionZh: "\u4F7F\u7528 --card-bg \u4E0E --radius-card \u7684\u8BED\u4E49\u5BB9\u5668\u5361\u3002" },
  { key: "data-table", exportName: "DataTable", labelZh: "\u6570\u636E\u8868\u683C", labelEn: "DataTable", group: "cards-media", descriptionZh: "\u9075\u5FAA\u5355\u5C42\u767D\u5361\u3001\u8868\u5934\u4E0D\u6298\u884C\u3001\u65E0\u7AD6\u7EBF\u7F51\u683C\u7684\u8F7B\u91CF\u8868\u683C\u3002" },
  { key: "media-gallery-card", exportName: "MediaGalleryCard", labelZh: "\u5A92\u4F53\u753B\u5ECA\u5361\u7247", labelEn: "MediaGalleryCard", group: "cards-media", descriptionZh: "\u7EDF\u4E00\u56FE\u6587\u753B\u5ECA\u5C55\u793A\u5361\uFF0C\u914D\u5408 MEDIA_FRAME_PRESETS \u4F7F\u7528\u3002" },
  { key: "metric-strip", exportName: "MetricStrip", labelZh: "\u6307\u6807\u6761", labelEn: "MetricStrip", group: "cards-media", descriptionZh: "\u7D27\u51D1\u6A2A\u5411\u5173\u952E\u6307\u6807\u6458\u8981\u6761\u3002" },
  { key: "image-viewer", exportName: "ImageViewer", labelZh: "\u56FE\u7247\u9884\u89C8\u5668", labelEn: "ImageViewer", group: "cards-media", descriptionZh: "\u652F\u6301\u7F29\u653E\u4E0E\u952E\u76D8\u5173\u95ED\u7684\u5168\u5C4F\u56FE\u7247\u67E5\u770B\u5668\u3002" },
  { key: "image-preview-image", exportName: "ImagePreviewImage", labelZh: "\u53EF\u653E\u5927\u56FE\u7247", labelEn: "ImagePreviewImage", group: "cards-media", descriptionZh: "\u70B9\u51FB\u5373\u53EF\u62C9\u8D77 ImageViewer \u7684\u53D7\u63A7\u56FE\u7247\u7EC4\u4EF6\u3002" },
  // 布局与工具栏
  { key: "page-header", exportName: "PageHeader", labelZh: "\u9875\u9762\u6807\u9898", labelEn: "PageHeader", group: "layout-nav", descriptionZh: "\u7EDF\u4E00\u9875\u9762\u6807\u9898\u3001\u8BF4\u660E\u4E0E\u53F3\u4FA7\u64CD\u4F5C\u69FD\u3002" },
  { key: "detail-header", exportName: "DetailHeader", labelZh: "\u8BE6\u60C5\u9876\u680F", labelEn: "DetailHeader", group: "layout-nav", descriptionZh: "\u4E0E\u6B63\u6587\u5DE6\u8FB9\u754C\u5BF9\u9F50\u7684\u8BE6\u60C5\u9875\u8FD4\u56DE\u9876\u680F\u3002" },
  { key: "scroll-area", exportName: "ScrollArea", labelZh: "\u6EDA\u52A8\u533A\u57DF", labelEn: "ScrollArea", group: "layout-nav", descriptionZh: "\u590D\u7528 6px \u60AC\u505C\u9690\u5F62\u6EDA\u52A8\u6761\u4E0E\u7A33\u5B9A\u69FD\u4F4D\u57FA\u7EBF\u7684\u6EDA\u52A8\u5BB9\u5668\u3002" },
  { key: "divider", exportName: "Divider", labelZh: "\u5206\u9694\u7EBF", labelEn: "Divider", group: "layout-nav", descriptionZh: "\u6D88\u8D39 --border-subtle \u7684\u6C34\u5E73/\u5782\u76F4\u5206\u9694\u7EBF\u3002" },
  { key: "resize-handle", exportName: "ResizeHandle", labelZh: "\u5206\u680F\u62D6\u62FD", labelEn: "ResizeHandle", group: "layout-nav", descriptionZh: "\u9690\u5F62\u7EC6\u70ED\u533A\u3001\u652F\u6301\u6307\u9488\u6355\u83B7\u7684\u6C34\u5E73/\u5782\u76F4\u5206\u680F\u62D6\u62FD\u624B\u67C4\u3002" },
  { key: "workspace-subtoolbar", exportName: "WorkspaceSubtoolbar", labelZh: "\u5DE5\u4F5C\u533A\u5B50\u5DE5\u5177\u680F", labelEn: "WorkspaceSubtoolbar", group: "layout-nav", descriptionZh: "44px \u56FA\u5B9A\u9AD8\u5EA6\u7684\u8F7B\u91CF\u4E8C\u7EA7\u5DE5\u5177\u680F\u3002" },
  { key: "workspace-tool-menu", exportName: "WorkspaceToolMenu", labelZh: "\u5DE5\u4F5C\u533A\u5DE5\u5177\u83DC\u5355", labelEn: "WorkspaceToolMenu", group: "layout-nav", descriptionZh: "\u57FA\u4E8E PopoverSurface \u7684\u7EDF\u4E00\u5DE5\u4F5C\u533A\u4E0B\u62C9\u52A8\u4F5C\u83DC\u5355\u3002" },
  { key: "use-surface-theme", exportName: "useSurfaceTheme", labelZh: "\u8868\u9762\u4E3B\u9898\u94A9\u5B50", labelEn: "useSurfaceTheme", group: "layout-nav", descriptionZh: "\u54CD\u5E94\u5F0F\u8BFB\u53D6\u5F53\u524D\u6839\u8282\u70B9\u8BED\u4E49\u4E3B\u9898\u4E0E\u660E\u6697\u72B6\u6001\u7684 Hook\u3002" },
  // 移动端套件
  { key: "mobile-top-bar", exportName: "MobileTopBar", labelZh: "\u624B\u673A\u9876\u90E8\u680F", labelEn: "MobileTopBar", group: "mobile", descriptionZh: "\u81EA\u52A8\u907F\u8BA9 safe-area-inset-top \u7684 52px \u79FB\u52A8\u7AEF\u9876\u90E8\u5BFC\u822A\u680F\u3002" },
  { key: "bottom-tab-bar", exportName: "BottomTabBar", labelZh: "\u5E95\u90E8\u5BFC\u822A\u680F", labelEn: "BottomTabBar", group: "mobile", descriptionZh: "\u81EA\u52A8\u907F\u8BA9 safe-area-inset-bottom \u7684\u79FB\u52A8\u7AEF\u5E95\u90E8 Tab \u680F\uFF0C\u652F\u6301\u7EA2\u70B9\u4E0E\u6570\u5B57\u5FBD\u6807\u3002" },
  { key: "action-sheet", exportName: "ActionSheet", labelZh: "\u5E95\u90E8\u64CD\u4F5C\u83DC\u5355", labelEn: "ActionSheet", group: "mobile", descriptionZh: "\u79FB\u52A8\u7AEF\u539F\u751F\u611F\u5E95\u90E8\u52A8\u4F5C\u5217\u8868\uFF0C\u542B\u5371\u9669\u7EA2\u9879\u4E0E\u72EC\u7ACB\u53D6\u6D88\u6309\u94AE\u3002" },
  { key: "list-cell", exportName: "ListCell", labelZh: "\u79FB\u52A8\u5206\u7EC4\u5217\u8868", labelEn: "ListGroup / ListCell", group: "mobile", descriptionZh: "48px \u8212\u9002\u89E6\u63A7\u884C\u9AD8\u7684\u5355\u5C42\u767D\u5361\u5206\u7EC4\u5217\u8868\u884C\uFF0C\u9002\u5408\u8BBE\u7F6E\u4E0E\u4E2A\u4EBA\u4E2D\u5FC3\u3002" },
  { key: "fab", exportName: "FloatingActionButton", labelZh: "\u60AC\u6D6E\u4E3B\u6309\u94AE", labelEn: "FloatingActionButton", group: "mobile", descriptionZh: "52px \u62C7\u6307\u70ED\u533A\u60AC\u6D6E\u64CD\u4F5C\u6309\u94AE\uFF0C\u652F\u6301\u7EAF\u56FE\u6807\u4E0E\u6269\u5C55\u80F6\u56CA\u5F62\u6001\u5E76\u81EA\u52A8\u907F\u8BA9\u5E95\u680F\u3002" }
];
var unitCoverage = /* @__PURE__ */ new Set([
  "ThemePicker",
  "ActionButton",
  "Switch",
  "SelectField",
  "FormField",
  "ToastProvider",
  "ModalShell",
  "Spinner",
  "Skeleton",
  "Progress",
  "Tag",
  "Divider",
  "ScrollArea",
  "PageHeader",
  "ErrorBoundary",
  "TextField",
  "CheckboxField",
  "Badge",
  "DropdownMenu",
  "Combobox",
  "RadioGroup",
  "Drawer",
  "ActionSheet",
  "MobileTopBar",
  "BottomTabBar",
  "ListCell",
  "FloatingActionButton",
  "CommandPalette",
  "DataTable",
  "ResizeHandle"
]);
var fixtureCoverage = /* @__PURE__ */ new Set([
  "ActionButton",
  "Drawer",
  "EmptyState",
  "ErrorState",
  "FormField",
  "InlineNotice",
  "ListCell",
  "CommandPalette",
  "ResizeHandle",
  "DataTable",
  "ToastProvider",
  "BottomTabBar",
  "MobileTopBar",
  "SegmentedControl",
  "SelectField",
  "Skeleton",
  "Switch",
  "TextField"
]);
var settingsReview = "SceneSpeak 64ee6e7 \u8BBE\u7F6E\u9875";
var settingsThemeReview = "SceneSpeak 32397da \u8BBE\u7F6E\u9875";
var reviews = {
  ThemePicker: {
    maturity: "stable",
    browser: "\u6309\u5BB9\u5668\u5BBD\u5EA6\u6362\u5217\u3001\u6807\u9898\u9876\u5BF9\u9F50\u3001\u56DE\u8F66\u4E0E\u70B9\u51FB\u5207\u6362\u3001\u89E6\u5C4F\u9AD8\u5EA6",
    consumer: settingsThemeReview + " \xB7 Enter \u9009\u66DC\u77F3\u3001\u70B9\u51FB\u74F7\u9752\u3001\u552F\u4E00\u6309\u4E0B\u6001\u4E0E\u89E6\u5C4F\u9AD8\u5EA6"
  },
  ResizeHandle: { browser: "\u5DE6\u53F3\u952E\u8C03\u6574\u3001Shift \u5FAE\u8C03\u4E0E\u6700\u5C0F\u5BBD\u5EA6" },
  ToastProvider: { browser: "\u952E\u76D8\u6FC0\u6D3B\u901A\u77E5\u64CD\u4F5C\u5E76\u6253\u5F00\u5BF9\u5E94\u4E66\u76EE" },
  DataTable: { browser: "\u56DE\u8F66\u89E6\u53D1\u884C\u64CD\u4F5C\uFF0C\u884C\u5185\u7F16\u8F91\u4FDD\u7559\u5F53\u524D\u9009\u62E9" },
  CommandPalette: { browser: "\u65B9\u5411\u952E\u9009\u62E9\u3001\u641C\u7D22\u4E0E\u56DE\u8F66\u6267\u884C" },
  ActionButton: { maturity: "stable", browser: "\u53D6\u6D88\u4E0E\u4FDD\u5B58\uFF0C375px \u548C 1280px", consumer: settingsReview + " \xB7 \u53D6\u6D88\u8FD8\u539F\u3001\u4FDD\u5B58\u540E\u5237\u65B0" },
  SelectField: { maturity: "stable", browser: "\u65B9\u5411\u952E\u4E0E\u56DE\u8F66\u9009\u62E9\uFF0C375px \u70ED\u533A", consumer: settingsReview + " \xB7 \u5B66\u4E60\u8BED\u79CD\u5207\u6362\u4E0E\u56DE\u8BFB" },
  ModalShell: { maturity: "stable", consumer: settingsReview + " \xB7 \u9010\u5C42\u9000\u51FA\u5E76\u6062\u590D\u5165\u53E3\u7126\u70B9", browser: "\u6253\u5F00\u3001Tab\u3001\u5D4C\u5957\u5F39\u5C42\u9010\u5C42\u5173\u95ED\u4E0E\u7126\u70B9\u6062\u590D" },
  PopoverSurface: { browser: "\u6A21\u6001\u6846\u5185 Portal \u547D\u4E2D\u4E0E Esc \u72EC\u7ACB\u5173\u95ED" },
  WorkspaceToolMenu: { browser: "\u5C55\u5F00\u540E\u805A\u7126\u9996\u9879\uFF0CEsc \u5F52\u8FD8\u7126\u70B9" },
  MediaGalleryCard: { browser: "\u753B\u5ECA\u5361\u7247\u5185\u89E6\u53D1\u56FE\u7247\u9884\u89C8" },
  ImagePreviewImage: { browser: "\u70B9\u51FB\u9884\u89C8\u56FE\u7247" },
  ImageViewer: { browser: "\u6253\u5F00\u56FE\u7247\u9884\u89C8\u4E0E Esc \u5173\u95ED" },
  Drawer: { browser: "\u4E09\u6863\u9AD8\u5EA6\u3001\u53D6\u6D88\u3001\u786E\u8BA4\u53CA\u7126\u70B9\u6062\u590D" },
  ActionSheet: { browser: "\u64CD\u4F5C\u9879\u4E0E\u72EC\u7ACB\u53D6\u6D88\u7684\u9AD8\u5EA6" },
  TextField: { maturity: "stable", consumer: settingsReview + " \xB7 \u6A21\u578B\u540D\u79F0\u7F16\u8F91\u3001\u53D6\u6D88\u4E0E\u56DE\u8BFB", browser: "375px \u8F93\u5165\u5B57\u53F7\u4E0E\u9AD8\u5EA6" },
  SegmentedControl: { browser: "375px \u89E6\u63A7\u9AD8\u5EA6" },
  Combobox: { browser: "375px \u89E6\u53D1\u5668\u9AD8\u5EA6" },
  DateField: { browser: "375px \u8F93\u5165\u533A\u57DF\u9AD8\u5EA6" },
  Switch: { maturity: "stable", consumer: settingsReview + " \xB7 \u63A8\u8350\u7406\u7531\u5F00\u5173\u548C\u9996\u9875\u8054\u52A8", browser: "375px \u72EC\u7ACB\u5F00\u5173\u4E0E\u5217\u8868\u70ED\u533A" },
  MobileTopBar: { browser: "\u53CC\u5BBD\u5EA6\u3001\u4E09\u6863\u5B57\u53F7\u4E0B\u8FD4\u56DE\u4E0E\u66F4\u591A\u70ED\u533A" },
  BottomTabBar: { browser: "\u53CC\u5BBD\u5EA6\u3001\u4E09\u6863\u5B57\u53F7\u4E0B\u5BFC\u822A\u9879\u9AD8\u5EA6" },
  ListCell: { browser: "\u53CC\u5BBD\u5EA6\u3001\u4E09\u6863\u5B57\u53F7\u4E0B\u5355\u884C\u4E0E\u53CC\u884C\u9AD8\u5EA6" },
  FloatingActionButton: { browser: "\u53CC\u5BBD\u5EA6\u3001\u4E09\u6863\u5B57\u53F7\u4E0B\u6309\u94AE\u5C3A\u5BF8" }
};
var MRCAP_UI_COMPONENTS = assets.map((asset) => ({
  ...asset,
  review: {
    maturity: "preview",
    unit: unitCoverage.has(asset.exportName),
    fixture: fixtureCoverage.has(asset.exportName) ? "\u9605\u8BFB\u6E05\u5355" : void 0,
    ...reviews[asset.exportName]
  }
}));
function getComponentsByGroup(groupId) {
  return MRCAP_UI_COMPONENTS.filter((item) => item.group === groupId);
}
function getComponentEvidenceTier(review) {
  if (review.maturity === "stable") return "stable";
  const hasBrowser = Boolean(review.browser?.trim());
  const hasFixture = Boolean(review.fixture?.trim());
  const hasConsumer = Boolean(review.consumer?.trim());
  if (review.unit && hasBrowser) return "needs-consumer";
  if (review.unit || hasBrowser || hasFixture || hasConsumer) return "needs-local";
  return "unverified";
}
function getComponentRegistrySummary(components = MRCAP_UI_COMPONENTS) {
  const byMaturity = {
    experimental: 0,
    preview: 0,
    stable: 0,
    deprecated: 0
  };
  const byEvidence = { unit: 0, browser: 0, fixture: 0, consumer: 0, none: 0 };
  const tiers = {
    stable: [],
    "needs-consumer": [],
    "needs-local": [],
    unverified: []
  };
  for (const item of components) {
    const { review } = item;
    byMaturity[review.maturity] += 1;
    const hasBrowser = Boolean(review.browser?.trim());
    const hasFixture = Boolean(review.fixture?.trim());
    const hasConsumer = Boolean(review.consumer?.trim());
    if (review.unit) byEvidence.unit += 1;
    if (hasBrowser) byEvidence.browser += 1;
    if (hasFixture) byEvidence.fixture += 1;
    if (hasConsumer) byEvidence.consumer += 1;
    if (!review.unit && !hasBrowser && !hasFixture && !hasConsumer) byEvidence.none += 1;
    const tier = getComponentEvidenceTier(review);
    tiers[tier].push(item.exportName);
  }
  return {
    total: components.length,
    byMaturity,
    byEvidence,
    byTier: {
      stable: tiers.stable.length,
      "needs-consumer": tiers["needs-consumer"].length,
      "needs-local": tiers["needs-local"].length,
      unverified: tiers.unverified.length
    },
    tiers
  };
}

// src/registry/foundation-story-registry.ts
var FOUNDATION_STORIES = [
  { key: "actions", group: "buttons", title: "\u6587\u5B57\u52A8\u4F5C\u6309\u94AE", exports: ["ActionButton"] },
  { key: "buttons", group: "buttons", title: "\u57FA\u7840\u6309\u94AE\u4E0E\u56FE\u6807\u6309\u94AE", exports: ["Button", "IconButton"] },
  { key: "fields", group: "input-form", title: "\u8868\u5355\u5B57\u6BB5\u4E0E\u8F93\u5165\u6846", exports: ["FormField", "TextField"] },
  { key: "choices", group: "input-form", title: "\u590D\u9009\u6846\u3001\u5F00\u5173\u3001\u5355\u9009\u7EC4\u4E0E\u6ED1\u5757", exports: ["CheckboxField", "Switch", "RadioGroup", "Slider"] },
  { key: "selectors", group: "selection", title: "\u4E0B\u62C9\u3001\u53EF\u641C\u7D22\u9009\u62E9\u3001\u65E5\u671F\u4E0E\u6574\u70B9\u65F6\u95F4", exports: ["SelectField", "Combobox", "DateField", "TimeSelect"] },
  { key: "tabs", group: "selection", title: "\u6807\u7B7E\u5207\u6362\u4E0E\u5206\u6BB5\u9009\u62E9", exports: ["TabStrip", "SegmentedControl", "ThemePicker"] },
  { key: "dialogs", group: "overlay", title: "\u6A21\u6001\u6846\u3001\u62BD\u5C49\u4E0E\u547D\u4EE4\u9762\u677F", exports: ["ModalShell", "ConfirmDialog", "Drawer", "CommandPalette", "Tooltip", "PopoverSurface"] },
  { key: "menus", group: "overlay", title: "\u4E0B\u62C9\u83DC\u5355\u4E0E\u53F3\u952E\u83DC\u5355", exports: ["DropdownMenu", "ContextMenu"] },
  { key: "confirmation", group: "overlay", title: "\u6298\u53E0\u62AB\u9732\u4E0E\u5E94\u7528\u5185\u786E\u8BA4", exports: ["Disclosure", "ConfirmPanel"] },
  { key: "labels", group: "badge-tag", title: "\u5FBD\u6807\u4E0E\u53EF\u79FB\u9664\u6807\u7B7E", exports: ["Badge", "Tag"] },
  { key: "avatars", group: "badge-tag", title: "\u8BED\u4E49\u5934\u50CF", exports: ["Avatar"] },
  { key: "notifications", group: "state-feedback", title: "\u884C\u5185\u63D0\u793A\u4E0E\u5168\u5C40 Toast", exports: ["InlineNotice", "ToastProvider", "useToast"] },
  { key: "states", group: "state-feedback", title: "\u7A7A\u6001\u4E0E\u9519\u8BEF\u6001", exports: ["EmptyState", "ErrorState", "ErrorBoundary"] },
  { key: "loading", group: "loading-progress", title: "\u52A0\u8F7D\u6307\u793A\u5668\u3001\u8FDB\u5EA6\u6761\u4E0E\u9AA8\u67B6\u5C4F", exports: ["Spinner", "Progress", "Skeleton"] },
  { key: "metrics", group: "cards-media", title: "\u6307\u6807\u6761\u4E0E\u8F7B\u91CF\u6570\u636E\u8868\u683C", exports: ["MetricStrip", "DataTable"] },
  { key: "media", group: "cards-media", title: "\u53EF\u653E\u5927\u56FE\u7247\u4E0E\u5168\u5C4F\u9884\u89C8", exports: ["ImagePreviewImage", "ImageViewer", "SurfaceCard", "MediaGalleryCard"] },
  { key: "headers", group: "layout-nav", title: "\u9875\u9762\u6807\u9898\u3001\u8BE6\u60C5\u9876\u680F\u4E0E\u6EDA\u52A8\u533A", exports: ["PageHeader", "DetailHeader", "WorkspaceSubtoolbar", "ScrollArea", "useSurfaceTheme", "Divider"] },
  { key: "split", group: "layout-nav", title: "\u5206\u680F\u62D6\u62FD\u624B\u67C4", exports: ["ResizeHandle"] },
  { key: "tools", group: "layout-nav", title: "\u5DE5\u4F5C\u533A\u5FEB\u6377\u83DC\u5355", exports: ["WorkspaceToolMenu", "PopoverSurface"] },
  { key: "mobile", group: "mobile", title: "\u79FB\u52A8\u7AEF\u8BBE\u8BA1\u89C4\u8303", exports: ["MobileTopBar", "BottomTabBar", "ListGroup", "ListCell", "ActionSheet", "FloatingActionButton"] }
];

export { ActionButton, ActionSheet, Avatar, Badge, BottomTabBar, Button, CONTENT_LAYOUT, CheckboxField, Combobox, CommandPalette, ConfirmDialog, ConfirmPanel, ContextMenu, DESIGN_THEME_ASSETS, DESIGN_THEME_REGISTRY, DataTable, DateField, DetailHeader, Disclosure, Divider, Drawer, DropdownMenu, EmptyState, ErrorBoundary, ErrorState, FONT_SCALE_ASSETS, FONT_SCALE_REGISTRY, FOUNDATION_GROUPS, FOUNDATION_STORIES, FloatingActionButton, FloatingMenuItem, FormField, IconButton, ImagePreviewImage, ImageViewer, InlineNotice, Kbd, LAYOUT_CLASSES, LAYOUT_DENSITIES, LAYOUT_EXCEPTIONS, LAYOUT_PROFILES, ListCell, ListGroup, MEDIA_FRAME_PRESETS, MRCAP_UI_COMPONENTS, MediaGalleryCard, MediaSceneBanner, MetricStrip, MobileTopBar, ModalShell, PageHeader, PopoverSurface, Progress, RadioGroup, ResizeHandle, RootErrorBoundary, SPACING, ScrollArea, SegmentedControl, SelectField, Skeleton, Slider, Spinner, SurfaceCard, Switch, SwitchTrack, TabStrip, Tag, TextField, ThemePicker, TimeSelect, ToastBubble, ToastPreview, ToastProvider, Tooltip, WorkspaceSubtoolbar, WorkspaceToolMenu, Z_INDEX, applyMrcapFontScale, applyMrcapTheme, buildCalendarGrid, computeViewportSafePosition, contentGutterStyle, formatIsoDate, getComponentEvidenceTier, getComponentRegistrySummary, getComponentsByGroup, getThemeTransitionOrigin, initMrcapRuntime, installScrollbarAutoHide, isLightTheme, layoutDensityStyle, layoutProfileStyle, mediaFrameStyle, normalizeThemeId, parseIsoDate, readingContentStyle, transitionMrcapTheme, useSurfaceTheme, useToast };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map