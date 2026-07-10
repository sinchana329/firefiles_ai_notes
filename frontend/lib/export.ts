import type { Chapter, MeetingDetail, Summary, TranscriptSegment } from "@/types/meeting";
import { formatMeetingDate, formatTimestamp } from "@/lib/format";

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function exportTranscriptTxt(
  meeting: MeetingDetail,
  segments: TranscriptSegment[]
) {
  const lines = [
    meeting.title,
    formatMeetingDate(meeting.start_time),
    "",
    ...segments.map(
      (segment) =>
        `[${formatTimestamp(segment.start_time_seconds)}] ${segment.speaker_name}: ${segment.content}`
    ),
  ];

  const safeName = meeting.title.replace(/[^\w\-]+/g, "_").slice(0, 50);
  downloadFile(`${safeName}_transcript.txt`, lines.join("\n"), "text/plain");
}

export function exportSummaryMarkdown(
  meeting: MeetingDetail,
  summary: Summary,
  chapters: Chapter[]
) {
  const lines = [
    `# ${meeting.title}`,
    "",
    `**Date:** ${formatMeetingDate(meeting.start_time)}`,
    `**Status:** ${meeting.status}`,
    "",
    "## Overview",
    summary.overview,
    "",
    "## Key Points",
    summary.key_points,
    "",
  ];

  if (chapters.length > 0) {
    lines.push("## Chapters", "");
    for (const chapter of chapters) {
      lines.push(
        `### ${chapter.title} (${formatTimestamp(chapter.start_time_seconds)})`,
        chapter.summary ?? "",
        ""
      );
    }
  }

  if (meeting.action_items.length > 0) {
    lines.push("## Action Items", "");
    for (const item of meeting.action_items) {
      const status = item.is_completed ? "x" : " ";
      lines.push(`- [${status}] ${item.description}`);
    }
  }

  const safeName = meeting.title.replace(/[^\w\-]+/g, "_").slice(0, 50);
  downloadFile(`${safeName}_summary.md`, lines.join("\n"), "text/markdown");
}
