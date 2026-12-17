import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  PAYMENT_STATUS_LABELS,
  USER_ROLE_LABELS,
  USER_STATUS_LABELS,
} from '@/shared/constants/labels';
import type { PaymentStatus } from '@/shared/constants/orders';
import type { UserRole, UserStatus } from '@/shared/constants/user';

/*
 * Бейджи админки в стиле shadcn. Статус заказа — общий с витриной OrderStatusBadge
 * (тёмный текст и цветная точка, решение заказчика).
 */

const PAYMENT_CLASSES: Readonly<Record<PaymentStatus, string>> = {
  pending: 'text-text-muted',
  paid: '',
  refunded: 'border-dashed text-text-muted',
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge
      variant={status === 'paid' ? 'secondary' : 'outline'}
      className={PAYMENT_CLASSES[status]}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge
      variant={status === 'active' ? 'secondary' : 'outline'}
      className={cn(
        status === 'blocked' && 'border-danger/50 text-danger',
        status === 'pending' && 'text-text-muted',
      )}
    >
      {USER_STATUS_LABELS[status]}
    </Badge>
  );
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  return role === 'admin' ? (
    <Badge className="bg-accent-soft text-text">{USER_ROLE_LABELS.admin}</Badge>
  ) : (
    <span className="text-sm">{USER_ROLE_LABELS.customer}</span>
  );
}
