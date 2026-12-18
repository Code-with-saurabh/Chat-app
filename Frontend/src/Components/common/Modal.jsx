import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import "./Modal.css";
import { CloseIcon } from "./Icons.jsx";

function Modal({ title, onClose, children, footer, size = "md" }) {
  useEffect(() => {
    const handleKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return createPortal(
    <div className="modalOverlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`modalBox modal-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modalHeader">
          <button type="button" className="icon-btn modalClose" onClick={onClose} aria-label="Close">
            <CloseIcon size={15} />
          </button>
          <h2>{title}</h2>
        </header>
        <div className="modalBody">{children}</div>
        {footer && <footer className="modalFooter">{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
