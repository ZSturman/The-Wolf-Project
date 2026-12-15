/**
 * Permanent, non-dismissible disclaimer shown on every page.
 */
export function DemoBanner() {
  return (
    <div
      role="note"
      aria-label="Unofficial demonstration notice"
      className="bg-amber-400 px-4 py-2 text-center text-sm font-medium text-black"
    >
      <strong>Unofficial software demonstration.</strong> This is a portfolio
      project and is not operated, endorsed or authorized by any charity. Forms
      are disabled — nothing you enter is stored or sent, and no donations are
      accepted.
    </div>
  );
}
