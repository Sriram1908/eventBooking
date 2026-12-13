import { useState } from "react";
import { fieldErrors } from "../../lib/apiErrors";
import { validateSeatsToAdd } from "../../lib/validation";
import Button from "../ui/Button";
import Dialog from "../ui/Dialog";
import Field from "../ui/Field";

export default function AddSeatsDialog({ event, onSubmit, onClose }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validateSeatsToAdd(value);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      await onSubmit(Number(value));
      onClose();
    } catch (err) {
      setError(fieldErrors(err).seats ?? err.message);
      setBusy(false);
    }
  }

  return (
    <Dialog title="Add seats" onClose={onClose}>
      <p className="mt-1 text-sm text-ink-soft">
        {event.name} has {event.seatsAvailable} seats available.
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <Field
          label="Seats to add"
          inputMode="numeric"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          error={error}
        />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Add seats
          </Button>
        </div>
      </form>
    </Dialog>
  );
}