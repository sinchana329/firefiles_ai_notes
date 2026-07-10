import { Badge } from "@/components/ui/badge";

interface KeywordChipProps {
  keyword: string;
}

export function KeywordChip({ keyword }: KeywordChipProps) {
  return (
    <Badge variant="secondary" className="rounded-full px-3 py-1 font-normal">
      {keyword}
    </Badge>
  );
}
