interface SearchBarProps {
  onSearch: (value: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => (
  <div className="mb-4">
    <input
      type="text"
      placeholder="🔍 Search by project code, client name or location..."
      onChange={(e) => onSearch(e.target.value)}
      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
    />
  </div>
);

export default SearchBar;
