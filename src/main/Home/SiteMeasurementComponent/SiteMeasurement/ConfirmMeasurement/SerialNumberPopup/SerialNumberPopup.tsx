interface SerialNumberPopupProps {
  isOpen: boolean;
  onClose: () => void;
  inputValue: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
}

const SerialNumberPopup: React.FC<SerialNumberPopupProps> = ({
  isOpen,
  onClose,
  inputValue,
  onChange,
  onSubmit,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Enter Serial Number</h2>
        <input
          type="number"
          value={inputValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter serial number..."
          className="w-full px-4 py-2 border border-gray-300 rounded-md mb-4"
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={inputValue === ""}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default SerialNumberPopup;
