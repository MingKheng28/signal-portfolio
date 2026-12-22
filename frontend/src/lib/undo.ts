import { toast } from 'sonner';

/**
 * Deletes with a real undo: the request is sent only once the toast has closed, so
 * undo cancels it and the record keeps its id and relations. Leaving the page before
 * then keeps the record, which is the safe way to fail.
 */
export function deleteWithUndo({
  message,
  description,
  undoLabel,
  restore,
  commit,
}: {
  message: string;
  description?: string;
  undoLabel: string;
  /** Puts the record back on screen, after an undo or a failed request. */
  restore: () => void;
  commit: () => Promise<unknown>;
}) {
  let settled = false;
  const finish = async () => {
    if (settled) return;
    settled = true;
    try {
      await commit();
    } catch (err) {
      restore();
      toast.error(err instanceof Error ? err.message : 'Delete failed. The record is back in the list.');
    }
  };
  toast(message, {
    description,
    action: {
      label: undoLabel,
      onClick: () => {
        if (settled) return;
        settled = true;
        restore();
      },
    },
    onAutoClose: finish,
    onDismiss: finish,
  });
}
