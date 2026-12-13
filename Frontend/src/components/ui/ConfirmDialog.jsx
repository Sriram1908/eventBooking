import { useState } from "react";
import Alert from "./Alert";
import Button from "./Button";
import Dialog from "./Dialog";

/** onConfirm may throw; its message is shown inside the dialog and the dialog stays open. */
export default function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel = "Keep it",
  danger = false,
  onConfirm,
  onClose,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="mt-2 text-sm text-ink-soft">{children}</div>
      {error && <Alert>{error}</Alert>}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button variant={danger ? "danger" : "primary"} onClick={handleConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}