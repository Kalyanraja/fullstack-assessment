// Author: Kalyan Raja Kadari
// Feature: Skeleton Loading States
// Reusable skeleton placeholder for loading states.
// Uses Tailwind's animate-pulse for the shimmer effect.
// Follows the same pattern as other shadcn/ui components in this project.

import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-muted animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
