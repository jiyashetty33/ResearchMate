import { Icon } from "@/components/Icon";
import { TextInput } from "@/components/TextInput";

export function SearchBar({
  value,
  onChange,
  placeholder = "Search your workspace",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="search-bar">
      <Icon name="file" />
      <TextInput
        aria-label="Search papers"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={value}
      />
    </label>
  );
}
