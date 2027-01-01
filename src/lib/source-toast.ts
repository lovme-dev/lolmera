import { toast as notify } from 'sonner';
import type { ReactNode } from 'react';
type Notice = { title?: ReactNode; description?: ReactNode; variant?: string; duration?: number; action?: ReactNode };
function toast({ title, description, variant, duration }: Notice) {
  const id = variant === 'destructive' ? notify.error(title ?? 'Error', { description, duration }) : notify(title ?? '', { description, duration });
  return { id, dismiss: () => notify.dismiss(id), update: (notice: Notice) => notify(notice.title ?? '', { id, description: notice.description }) };
}
export function useToast() { return { toast, dismiss: (id?: string | number) => notify.dismiss(id), toasts: [] }; }
export { toast };