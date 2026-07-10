import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  matchCount?: number;
  activeMatch?: number;
  onNext?: () => void;
  onPrevious?: () => void;
  className?: string;
}

export function SearchBox({
  value,
  onChange,
  placeholder = "Search...",
  matchCount = 0,
  activeMatch = 0,
  onNext,
  onPrevious,
  className,
}: SearchBoxProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="pl-9"
          aria-label={placeholder}
        />
      </div>

      {value.trim() ? (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {matchCount > 0
              ? `${activeMatch + 1} of ${matchCount} matches`
              : "No matches found"}
          </span>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={onPrevious}
              disabled={matchCount === 0}
            >
              Prev
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={onNext}
              disabled={matchCount === 0}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
