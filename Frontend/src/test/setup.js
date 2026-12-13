import "@testing-library/jest-dom/vitest";

// jsdom doesn't implement the modal methods of <dialog>; this keeps component tests working.
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal ||= function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ||= function close() {
    this.removeAttribute("open");
  };
}