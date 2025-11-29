import { BsEyeFill } from "react-icons/bs";
import { IoMdAddCircleOutline } from "react-icons/io";
import { Link } from "react-router-dom";

interface ReportTableProps {
  data: any[];
  observerRef: React.RefObject<HTMLTableRowElement>;
  onCheckboxChange: (id: number) => void;
  onOpenPopup: (id: number) => void;
  headerKey: string[];
}

const ReportTable: React.FC<ReportTableProps> = ({
  data,
  observerRef,
  onCheckboxChange,
  onOpenPopup,
  headerKey,
}) => (
  <tbody>
    {data.map((item, index) => {
      const isLast = index === data.length - 1;
      return (
        <tr
          key={item.id || index}
          ref={isLast ? observerRef : null}
          className="hover:bg-gray-50"
        >
          <td className="py-2 px-3 border text-center cursor-pointer">
            <input
              type="checkbox"
              checked={item.ticker}
              className="cursor-pointer"
              disabled={item?.ticker === "T"}
              onChange={() => onCheckboxChange(item.id)}
            />
          </td>

          <td className="py-2 px-3 border text-center">{index + 1}</td>
          <td className="py-2 px-3 border">
            <div className="flex justify-center items-center gap-2">
              <Link
                to={`/home/pdfConfirmMeasure/${item.id}`}
                className="text-blue-600 hover:text-blue-800"
                title="View Report"
              >
                <BsEyeFill size={16} />
              </Link>
              <button
                onClick={() => onOpenPopup(item.id)}
                className="text-green-600 hover:text-green-800 disabled:opacity-40"
                disabled={item.serial_no !== ""}
                title="Assign Serial No."
              >
                <IoMdAddCircleOutline size={16} />
              </button>
            </div>
          </td>

          {headerKey.map((key, i) => (
            <td key={i} className="py-2 px-3 border text-center">
              {item[key] || "-"}
            </td>
          ))}
        </tr>
      );
    })}
  </tbody>
);

export default ReportTable;
