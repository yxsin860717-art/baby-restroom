import { useState } from "react";

interface Props {
  onSearch: (query: string) => void;
}

export function SearchBar({ onSearch }: Props) {
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch(query);
  }

  return (
    <form className="search-wrapper" onSubmit={handleSubmit}>
      <div className="search-bar">
        <input
          type="text"
          placeholder="화장실 이름 또는 주소 검색..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="화장실 검색"
        />
        <button type="submit">검색</button>
      </div>
    </form>
  );
}
