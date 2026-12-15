import { ButtonLink, EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="shell py-20">
      <EmptyState title="Page not found" action={<ButtonLink href="/">Back to home</ButtonLink>}>
        The page you were looking for doesn&apos;t exist in this demonstration.
      </EmptyState>
    </div>
  );
}
