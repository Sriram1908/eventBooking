import EmptyState from "../components/ui/EmptyState";
import LinkButton from "../components/ui/LinkButton";

export default function NotFoundPage() {
  return (
    <EmptyState title="This ticket doesn't exist" action={<LinkButton to="/">Back to events</LinkButton>}>
      We couldn't find that page. It may have moved, or it never existed.
    </EmptyState>
  );
}