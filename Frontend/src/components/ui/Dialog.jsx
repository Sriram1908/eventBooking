import { useEffect, useId, useRef } from "react";

/** Modal built on the native <dialog>: focus trapping, Esc and the backdrop come from the browser. */
export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault(); // Esc: let the parent decide by unmounting us
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose(); // click on the backdrop
      }}
      className="m-auto max-h-[90vh] w-[min(92vw,30rem)] overflow-y-auto rounded-lg border-2 border-ink bg-ticket p-0 text-ink shadow-[6px_6px_0_0_rgba(23,20,15,0.85)] backdrop:bg-ink/60"
    >
      <div className="p-6">
        <h2 id={titleId} className="font-display text-2xl font-medium">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}