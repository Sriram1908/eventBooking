import { useState } from "react";
import { fieldErrors } from "../../lib/apiErrors";
import { CATEGORIES } from "../../lib/constants";
import { EMPTY_EVENT_FORM, eventToForm, formToPayload } from "../../lib/eventForm";
import { validateEventForm } from "../../lib/validation";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Dialog from "../ui/Dialog";
import Field from "../ui/Field";
import SelectField from "../ui/SelectField";

/** Create (no `event`) or edit (`event` given). onSave(payload, event) may throw an ApiError. */
export default function EventFormDialog({ event, onSave, onClose }) {
  const editing = Boolean(event);
  const [values, setValues] = useState(editing ? eventToForm(event) : EMPTY_EVENT_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => {
    const value = e.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  // An event saved with a category outside the standard four must still be selectable.
  const categories =
    values.category && !CATEGORIES.includes(values.category)
      ? [...CATEGORIES, values.category]
      : CATEGORIES;

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateEventForm(values, { includeSeats: !editing });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setFormError("");
    try {
      await onSave(formToPayload(values), event);
      onClose();
    } catch (err) {
      const fromServer = fieldErrors(err);
      if (err.status === 409) setErrors({ code: err.message });
      else if (Object.keys(fromServer).length > 0) setErrors(fromServer);
      else setFormError(err.message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={editing ? "Edit event" : "New event"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Event code" value={values.code} onChange={set("code")} error={errors.code} />
          <SelectField
            label="Category"
            placeholder="Choose a category"
            options={categories}
            value={values.category}
            onChange={set("category")}
            error={errors.category}
          />
        </div>
        <Field label="Name" value={values.name} onChange={set("name")} error={errors.name} />
        <Field label="Venue" value={values.venue} onChange={set("venue")} error={errors.venue} />
        <Field
          label="Starts at"
          type="datetime-local"
          value={values.startTime}
          onChange={set("startTime")}
          error={errors.startTime}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Ticket price"
            inputMode="decimal"
            placeholder="499.50"
            value={values.ticketPrice}
            onChange={set("ticketPrice")}
            error={errors.ticketPrice}
          />
          {editing ? (
            <p className="self-end pb-2 font-mono text-xs text-ink-soft">
              {event.seatsAvailable} seats available. Use "Add seats" to change them.
            </p>
          ) : (
            <Field
              label="Seats available"
              inputMode="numeric"
              value={values.seatsAvailable}
              onChange={set("seatsAvailable")}
              error={errors.seatsAvailable}
            />
          )}
        </div>
        {formError && <Alert>{formError}</Alert>}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            {editing ? "Save changes" : "Create event"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}