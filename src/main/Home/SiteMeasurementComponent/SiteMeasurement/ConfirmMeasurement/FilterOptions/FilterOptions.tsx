import DatePicker from "react-datepicker";

interface FilterOptionsProps {
  checkedItems: { text: string; value: boolean | null }[];
  selected: boolean | null;
  onCheck: (val: boolean | null) => void;

  dateOptions: { text: string; value: string }[];
  checkedDate: string;
  onDateChange: (val: string) => void;

  selectedStartDate: Date | null;
  onStartDateChange: (date: Date | null) => void;
}

const headerNew = [
  "Date Create",
  "Project Code",
  "Client Name",
  "Location",
  "Contact Person",
  "Telephone Number",
  "Type Of Shutter",
  "Shutter Number",
  "Opening Length",
  "Opening Height",
  "Serial Number",
];

const FilterOptions: React.FC<FilterOptionsProps> = ({
  checkedItems,
  selected,
  onCheck,
  dateOptions,
  checkedDate,
  onDateChange,
  selectedStartDate,
  onStartDateChange,
}) => (
  <thead className="bg-gray-100 sticky top-0 z-10">
    <tr>
      {/* checkbox filter */}
      <th className="py-2 px-3 border">
        <div className="flex flex-col gap-1">
          {checkedItems.map((item, idx) => (
            <label key={idx} className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                checked={selected === item.value}
                onChange={() => onCheck(item.value)}
                className="form-checkbox cursor-pointer"
              />
              <span>{item.text}</span>
            </label>
          ))}
        </div>
      </th>

      <th className="py-2 px-3 border">No.</th>
      <th className="py-2 px-3 border text-center">Action</th>

      {headerNew.map((header, idx) => (
        <th key={idx} className="py-2 px-3 border text-center">
          {header === "Date Create" ? (
            <div className="flex flex-col items-center gap-2">
              <span>{header}</span>
              <div className="flex gap-3">
                {dateOptions.map((option, i) => (
                  <label key={i} className="flex items-center gap-1 text-sm">
                    <input
                      type="radio"
                      name="dateOption"
                      value={option.value}
                      checked={checkedDate === option.value}
                      onChange={(e) => onDateChange(e.target.value)}
                      className="form-radio cursor-pointer"
                    />
                    {option.text}
                  </label>
                ))}
              </div>
              <DatePicker
                className="border rounded px-2 py-1 w-32"
                selected={selectedStartDate}
                onChange={onStartDateChange}
                placeholderText="YYYY/MM/DD"
                dateFormat="yyyy/MM/dd"
                showYearDropdown
                showMonthDropdown
                popperPlacement="top"
              />
            </div>
          ) : (
            header
          )}
        </th>
      ))}
    </tr>
  </thead>
);

export default FilterOptions;
