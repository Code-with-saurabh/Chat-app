import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import "./Modal.css";
import { CloseIcon } from "./Icons.jsx";

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const handleKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return createPortal(
    <div className="modalOverlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modalBox" role="dialog" aria-modal="true" aria-label={title}>
        <header className="modalHeader">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon size={15} />
          </button>
        </header>
        <div className="modalBody">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export default Modal;
