import type { PublicAvailability } from '@/api/client';
import { availabilityInfo } from '@/lib/format';

/** Availability as a symbol plus words (three states, never a number, never colour alone). */
export function AvailabilityBadge({
  availability,
}: {
  availability: PublicAvailability | undefined;
}) {
  const info = availabilityInfo(availability);
  return (
    <span className={`pill ${info.className}`}>
      <span aria-hidden="true">{info.symbol} </span>
      {info.label}
    </span>
  );
}
