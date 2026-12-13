import Button from "./Button";

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-lg border-2 border-vermilion/60 bg-vermilion/10 px-6 py-8 text-center"
    >
      <h2 className="font-display text-xl font-medium">Couldn't load this page</h2>
      <p className="mt-1 text-sm">{message}</p>
      {onRetry && (
        <Button className="mt-4" variant="ghost" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}