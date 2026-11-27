import { createMemo } from "solid-js";

import { Select, SelectContent, SelectTrigger, SelectValue } from "~/components/ui/select";
import { LANGUAGES, languageName } from "~/lib/languages";

/** The song's language isn't known. */
const UNKNOWN = "unknown";

/** The language a song is sung in: one of the common ones (or the one it is already), or "Don't know". */
export function LanguageSelect(props: {
  /** ISO 639-1 code, or null when unknown. */
  value: string | null;
  disabled?: boolean;
  onChange: (language: string | null) => void;
}) {
  const items = createMemo(() => [
    { value: UNKNOWN, label: "Don't know" },
    ...(props.value && !LANGUAGES.includes(props.value) ? [props.value, ...LANGUAGES] : LANGUAGES).map((code) => ({
      value: code,
      label: languageName(code),
    })),
  ]);
  return (
    <Select
      items={items()}
      value={props.value ?? UNKNOWN}
      disabled={props.disabled}
      onValueChange={(value: string | null) => props.onChange(value === UNKNOWN ? null : value)}
    >
      <SelectTrigger size="sm" aria-label="Language of the song" data-testid="song-language">
        <SelectValue />
      </SelectTrigger>
      <SelectContent class="min-w-40" />
    </Select>
  );
}
