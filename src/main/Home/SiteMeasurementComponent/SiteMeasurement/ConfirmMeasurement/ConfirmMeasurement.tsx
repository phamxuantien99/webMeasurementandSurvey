import { Box, CircularProgress, Typography } from "@mui/material";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import apiAxios from "../../../../../api/api";
import { useDebounce } from "../../../../service/hooks/useDebounce";
import FilterOptions from "./FilterOptions/FilterOptions";
import LoadingOverlay from "./LoadingOverlay/LoadingOverlay";
import ReportTable from "./ReportTable/ReportTable";
import SearchBar from "./SearchBar/SearchBar";
import SerialNumberPopup from "./SerialNumberPopup/SerialNumberPopup";

const headerKey = [
  "date_create",
  "project_number",
  "client_name",
  "location",
  "person_contract",
  "telephone_number",
  "shutter_type",
  "shutter_no",
  "opening_length",
  "opening_height",
  "serial_no",
];

interface ApiResponse {
  founds: any;
  search_options: {
    ordering: string;
    page: number;
    page_size: number;
    total_count: number;
  };
}

const fetchDataMeasurementReport = async ({
  pageParam = 1,
  queryKey,
}: {
  pageParam?: number;
  queryKey: [
    string,
    {
      ordering?: string;
      search?: string;
      filterCheckbox?: boolean | null;
      confirm_status?: string;
      filterByDate?: string;
    }
  ];
}): Promise<ApiResponse> => {
  const [
    _key,
    {
      search,
      filterCheckbox,
      confirm_status = "confirm",
      filterByDate,
      ordering,
    },
  ] = queryKey;

  try {
    const res = await apiAxios.get(
      "https://ec2api.deltatech-backend.com/api/v1/measurement/measurement_report",
      {
        params: {
          page: pageParam,
          confirm_status,
          page_size: 20,
          ...(search
            ? { filter_by_location_or_project_or_client: search }
            : {}),
          ...(ordering ? { ordering } : {}),
          ...(filterByDate ? { filter_by_created_at: filterByDate } : {}),
          ...(filterCheckbox !== undefined
            ? { filter_by_ticker: filterCheckbox }
            : {}),
        },
      }
    );

    return res.data;
  } catch (error: any) {
    if (error.response?.status === 403) {
      toast.error("You don't have permission.");
    } else {
      console.log("fetchDataMeasurementReport error:", error);
    }
    throw error; // giữ nguyên để react-query hoặc caller xử lý tiếp
  }
};

const dateOptions = [
  { text: "Earliest", value: "date_create_asc" },
  { text: "Latest", value: "date_create_desc" },
];

const ConfirmMeasurement = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  // 🔹 Search
  const [searchQuery, setSearchQuery] = useState<string>(
    searchParams.get("search") || ""
  );
  const debouncedSearchValue = useDebounce(searchQuery, 1000);

  // 🔹 Ordering (Earliest / Latest)
  const checkedByDateEarilyorLastest =
    searchParams.get("ordering") || "date_create_desc";

  // 🔹 Start Date
  const selectedStartDate = useMemo(() => {
    const s = searchParams.get("startDate");
    return s ? new Date(s) : null;
  }, [searchParams]);
  const filteredStartDate = selectedStartDate
    ? selectedStartDate.toISOString().split("T")[0]
    : "";

  // 🔹 Checkbox filter
  const checkedItems = [
    { text: "All", value: null },
    { text: "Checked", value: true },
    { text: "Unchecked", value: false },
  ];
  const selected = useMemo(() => {
    const status = searchParams.get("status");
    if (status === "true") return true;
    if (status === "false") return false;
    return null;
  }, [searchParams]);

  // handlers update URL params
  const handleCheck = (value: null | boolean) => {
    if (value === null) searchParams.delete("status");
    else searchParams.set("status", String(value));
    setSearchParams(searchParams);
  };

  const handleDateChange = (val: string) => {
    const newParams = new URLSearchParams(searchParams);

    if (!val) newParams.delete("ordering");
    else newParams.set("ordering", val);

    // 🔹 Reset startDate mỗi khi đổi Earliest/Latest
    newParams.delete("startDate");

    setSearchParams(newParams);
  };

  const _filterStartDate = (date: Date | null) => {
    if (!date) searchParams.delete("startDate");
    else searchParams.set("startDate", date.toISOString().split("T")[0]);
    setSearchParams(searchParams);
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (!value) searchParams.delete("search");
    else searchParams.set("search", value);
    setSearchParams(searchParams);
  };

  // 🔹 Fetch data
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery<
      any,
      Error,
      any,
      [
        string,
        {
          ordering?: string;
          search?: string;
          filterCheckbox?: boolean | null;
          confirm_status?: string;
          filterByDate?: string;
        }
      ],
      number
    >({
      queryKey: [
        "dataMeasurementReportConfirm",
        {
          ordering: checkedByDateEarilyorLastest,
          search: debouncedSearchValue,
          filterCheckbox: selected,
          confirm_status: "confirm",
          filterByDate: filteredStartDate,
        },
      ],
      queryFn: fetchDataMeasurementReport,
      initialPageParam: 1,
      getNextPageParam: (lastPage) => {
        const { page, page_size, total_count } = lastPage.search_options;
        const totalPages = Math.ceil(total_count / page_size);
        return page < totalPages ? page + 1 : undefined;
      },
      retry: false,
    });

  const observerRef = useRef<HTMLTableRowElement | null>(null);
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: document.querySelector("#scrollable-table-container"),
      rootMargin: "0px",
      threshold: 1.0,
    });
    const currentElement = observerRef.current;
    if (currentElement) observer.observe(currentElement);

    return () => {
      if (currentElement) observer.unobserve(currentElement);
    };
  }, [handleObserver, data]);

  // 🔹 Popup state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const handleOpenPopup = (item: any) => {
    setSelectedItem(item);
    setIsOpen(true);
    setInputValue("");
  };

  const handleSubmit = async (serial_number: string) => {
    try {
      setIsSubmitting(true);
      await apiAxios.put(
        `https://ec2api.deltatech-backend.com/api/v1/measurement/measurement_report_serial/{measurement_report_id}?measurement_request_id=${selectedItem}&serial_number=${serial_number}`,
        {}
      );
      queryClient.invalidateQueries({
        queryKey: ["dataMeasurementReportConfirm"],
      });
      queryClient.invalidateQueries({
        queryKey: ["dataListSummaryMeasurement"],
      });
      setIsOpen(false);
      toast.success("Serial number updated successfully.");
    } catch (error: any) {
      if (error.response && error.response.status === 422) {
        toast.error("Serial number already exists.");
      } else {
        toast.error("Error updating serial number.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckboxChange = async (id: number) => {
    try {
      setIsSubmitting(true);
      await apiAxios.put(
        `https://ec2api.deltatech-backend.com/api/v1/measurement/measurement_report_ticker/{measurement_report_id}?measurement_request_id=${id}`,
        {}
      );
      queryClient.invalidateQueries({
        queryKey: ["dataMeasurementReportConfirm"],
      });
      queryClient.invalidateQueries({
        queryKey: ["dataListSummaryMeasurement"],
      });
      setIsOpen(false);
      toast.success("Updated successfully.");
    } catch {
      toast.error("Error updating measurement report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const AllReportMeasurementConfirm =
    data?.pages.flatMap((page: any) => page.founds) || [];

  return (
    <div className="p-4 bg-white shadow rounded-md">
      {/* Search input */}
      <SearchBar onSearch={handleSearch} />

      <Box mt={2}>
        <Typography variant="body2" color="textSecondary">
          <Typography component="span" fontWeight="bold" color="textPrimary">
            Total:
          </Typography>{" "}
          <Typography component="span" color="primary" fontWeight={500}>
            {AllReportMeasurementConfirm.length}
          </Typography>{" "}
          /{" "}
          <Typography component="span" color="textPrimary">
            {data?.pages[0]?.search_options.total_count || 0} items
          </Typography>
        </Typography>
      </Box>

      {/* Scrollable table */}
      <div
        id="scrollable-table-container"
        className="overflow-y-auto"
        style={{ maxHeight: "75vh", minHeight: "400px" }}
      >
        <table className="w-full text-sm text-left border border-gray-200">
          <FilterOptions
            checkedItems={checkedItems}
            selected={selected}
            onCheck={handleCheck}
            dateOptions={dateOptions}
            checkedDate={checkedByDateEarilyorLastest}
            onDateChange={handleDateChange}
            selectedStartDate={selectedStartDate}
            onStartDateChange={_filterStartDate}
          />

          {isLoading && (
            <tbody>
              <tr>
                <td
                  colSpan={headerKey.length + 3}
                  className="py-4 text-center text-gray-500"
                >
                  Loading...
                </td>
              </tr>
            </tbody>
          )}

          {!isLoading && AllReportMeasurementConfirm.length === 0 && (
            <tbody>
              <tr>
                <td
                  colSpan={headerKey.length + 3}
                  className="py-4 text-center text-red-500 font-medium"
                >
                  No results found
                </td>
              </tr>
            </tbody>
          )}

          <ReportTable
            data={AllReportMeasurementConfirm}
            observerRef={observerRef}
            onCheckboxChange={handleCheckboxChange}
            onOpenPopup={handleOpenPopup}
            headerKey={headerKey}
          />
        </table>
      </div>

      {/* Loading more data */}
      {isFetchingNextPage && (
        <div style={{ textAlign: "center", padding: 16 }}>
          <CircularProgress size={24} />
        </div>
      )}

      {/* Popup for serial number */}
      <SerialNumberPopup
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        inputValue={inputValue}
        onChange={setInputValue}
        onSubmit={() => handleSubmit(inputValue)}
      />

      {/* Fullscreen loading overlay */}
      <LoadingOverlay isSubmitting={isSubmitting} />
    </div>
  );
};

export default ConfirmMeasurement;
