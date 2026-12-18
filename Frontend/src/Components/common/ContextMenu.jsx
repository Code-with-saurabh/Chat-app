import React, { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "./ContextMenu.css";

// items: [{ label, icon, onClick, danger, hidden }] ; use { separator: true } for a divider.
// header: optional node shown on top (e.g. the emoji reaction row).
function ContextMenu({ x, y, items, header, onClose }) {
  const ref = useRef(null);
  // Keep the menu inside the viewport by moving the DOM node directly (no extra render).
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    node.style.left = `${Math.max(8, Math.min(x, window.innerWidth - box.width - 8))}px`;
    node.style.top = `${Math.max(8, Math.min(y, window.innerHeight - box.height - 8))}px`;
  }, [x, y]);

  const visible = items.filter((item) => item && !item.hidden);

  return createPortal(
    <>
      <div
        className="ctxBackdrop"
        onClick={onClose}
        onContextMenu={(event) => {
          event.preventDefault();
          onClose();
        }}
      />
      <div ref={ref} className="ctxMenu" role="menu" style={{ left: x, top: y }}>
        {header}
        {visible.map((item, index) =>
          item.separator ? (
            <div key={`sep-${index}`} className="ctxSeparator" role="separator" />
          ) : (
            <button
              type="button"
              role="menuitem"
              key={item.label}
              className={`ctxItem ${item.danger ? "danger" : ""}`}
              onClick={() => {
                onClose();
                item.onClick();
              }}
            >
              {item.icon && <span className="ctxIcon">{item.icon}</span>}
              {item.label}
            </button>
          )
        )}
      </div>
    </>,
    document.body
  );
}

export default ContextMenu;
