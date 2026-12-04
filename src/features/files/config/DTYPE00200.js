import { useMemo, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getMovementDutyOptions, getMovementLocations, searchMovementUnits } from "../api/file_view";
import { renderLocationOption } from "../components/MovementLocationOption";
import LocationPicker from "../components/LocationPicker";

export const MOVEMENT_ORDER_FORM_ID = "DTYPE00200";

const inputTypes = {
  DatePicker: "date",
  TimePicker: "time",
  TextInput: "text",
  TextArea: "textarea",
  Select: "searchable-select",
};

function toTitleCase(str) {
  return String(str ?? "")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatLocationAddress(address, pinCode) {
  const raw = [address, pinCode].filter(Boolean).join(", ");
  if (!raw) return "";
  return raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (/^\d+$/.test(p) ? p : toTitleCase(p)))
    .join(", ");
}

export function mapLocationToOption(location) {
  const companyName = location?.companyName || "Company";
  const companyCode = location?.companyCode || location?.companyId || "";
  const compactLabel = companyCode ? `${companyName} (${companyCode})` : companyName;
  return {
    value: String(location.companyId),
    label: compactLabel,
    location,
  };
}

export function filterLocationOptions(options, { inputValue }) {
  const term = String(inputValue ?? "").trim().toLowerCase();
  if (!term) return options;
  return options.filter((option) => {
    const loc = option.location;
    if (!loc) return String(option.label ?? "").toLowerCase().includes(term);
    const searchable = [loc.companyName, loc.companyCode, loc.companyId, loc.unitName, loc.address, loc.pinCode]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return searchable.includes(term);
  });
}

const routeSearchHints = {
  from_institution: "Search unit name or code...",
  to_institution: "Search unit name or code...",
  from_location: "Search company, code or location...",
  to_location: "Search company, code or location...",
};

// Bind catalog fields to existing editor state without changing their layout order.
export function getMovementOrderGroups(groups, masterOptions, bindings) {
  return groups.map(group => ({
    id: group.id,
    component: group.component,
    className: "order-details-form order-header-form movement-order-section",
    fields: (group.children ?? []).map(field => {
      const extra = bindings.fieldProps?.[field.fieldId] ?? {};
      return {
        name: bindings.names[field.fieldId] ?? field.fieldId,
        label: field.label,
        placeholder: field.props?.placeholder,
        required: field.required,
        readOnly: field.readOnly,
        disabled: extra.disabled ?? field.props?.disabled,
        minRows: field.props?.minRows,
        type: inputTypes[field.component],
        options: extra.options ?? field.props?.options ?? masterOptions[field.props?.optionsSource ?? field.fieldId] ?? [],
        action: bindings.actions[field.component],
        ...extra,
        ...(routeSearchHints[field.fieldId] && {
          Control: LocationPicker,
          searchPlaceholder: routeSearchHints[field.fieldId],
        }),
      };
    }),
  }));
}

const movementOrderAdapter = {
  initializeHeader(header, sessionUnitCode) {
    return { ...header, from_institution: header.from_institution || sessionUnitCode };
  },
  mapGroups: getMovementOrderGroups,
  personnelDraft(person) {
    return {
      empSeqNo: String(person.empSeqNo ?? ""),
      forceNo: person.irlaNo,
      officerRank: person.rankDesc,
      officerUnit: person.unitDesc,
      officerName: person.name,
    };
  },
  submitEnabled: false,
  recordLabel: "Movement personnel record",
  clearDependentRowsOnReset: true,
  loadRouteOptions: true,
};

const orderFormAdapters = { [MOVEMENT_ORDER_FORM_ID]: movementOrderAdapter };

export function getOrderFormAdapter(formId) {
  return Object.hasOwn(orderFormAdapters, formId) ? orderFormAdapters[formId] : undefined;
}

// Run the hooks consistently. Forms without route options leave these queries disabled.
export function useOrderFormAdapterFields({
  adapter, header, showRecordForm, dataFormFields, masterOptions, subOrderOptions, setModal, setNotice,
}) {
  // Gate Movement master reads on the selected adapter while keeping hook calls unconditional.
  const enabled = Boolean(adapter?.loadRouteOptions);
  const [fromUnitSearch, setFromUnitSearch] = useState("");
  const [toUnitSearch, setToUnitSearch] = useState("");
  // Duty Types belongs to the Movement row editor and loads independently of unit options.
  const dutyOptionsQuery = useQuery({
    queryKey: ["data-form", "movement-duty-options"],
    queryFn: getMovementDutyOptions,
    enabled: enabled && showRecordForm,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const dutyOptions = dutyOptionsQuery.data;
  const fromUnitCode = enabled ? String(header.from_institution ?? "").trim() : "";
  const toUnitCode = enabled ? String(header.to_institution ?? "").trim() : "";

  // Keep unit search pages separate for each side and search term.
  const fromUnitsQuery = useInfiniteQuery({
    queryKey: ["data-form", "movement-units", "from", fromUnitSearch],
    queryFn: ({ pageParam = 0, signal }) => searchMovementUnits({ search: fromUnitSearch, page: pageParam, size: 20 }, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => (lastPage.last ? undefined : allPages.length),
    enabled,
    staleTime: 60 * 1000,
    retry: false,
  });

  const toUnitsQuery = useInfiniteQuery({
    queryKey: ["data-form", "movement-units", "to", toUnitSearch],
    queryFn: ({ pageParam = 0, signal }) => searchMovementUnits({ search: toUnitSearch, page: pageParam, size: 20 }, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => (lastPage.last ? undefined : allPages.length),
    enabled,
    staleTime: 60 * 1000,
    retry: false,
  });

  // Resolve the selected codes so their labels are available even outside the current search page.
  const fromUnitRestoreQuery = useQuery({
    queryKey: ["data-form", "movement-unit-restore", fromUnitCode],
    queryFn: ({ signal }) => searchMovementUnits({ unitCode: fromUnitCode, size: 1 }, signal),
    enabled: enabled && Boolean(fromUnitCode),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const toUnitRestoreQuery = useQuery({
    queryKey: ["data-form", "movement-unit-restore", toUnitCode],
    queryFn: ({ signal }) => searchMovementUnits({ unitCode: toUnitCode, size: 1 }, signal),
    enabled: enabled && Boolean(toUnitCode),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  // Only load companies once the origin unit is known. The unit code isolates the cache entry.
  const fromLocationsQuery = useQuery({
    queryKey: ["data-form", "movement-locations", fromUnitCode],
    queryFn: ({ signal }) => getMovementLocations(fromUnitCode, signal),
    enabled: enabled && Boolean(fromUnitCode),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  // Destination companies follow the destination unit independently.
  const toLocationsQuery = useQuery({
    queryKey: ["data-form", "movement-locations", toUnitCode],
    queryFn: ({ signal }) => getMovementLocations(toUnitCode, signal),
    enabled: enabled && Boolean(toUnitCode),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const mergeUnitOptions = (pages, restoredItems) => {
    const map = new Map();
    (restoredItems ?? []).forEach((item) => map.set(item.value, item));
    (pages ?? []).forEach((page) => (page.items ?? []).forEach((item) => {
      if (!map.has(item.value)) map.set(item.value, item);
    }));
    return Array.from(map.values());
  };

  const fromUnitOptions = useMemo(
    () => mergeUnitOptions(fromUnitsQuery.data?.pages, fromUnitRestoreQuery.data?.items),
    [fromUnitsQuery.data?.pages, fromUnitRestoreQuery.data?.items]
  );

  const toUnitOptions = useMemo(
    () => mergeUnitOptions(toUnitsQuery.data?.pages, toUnitRestoreQuery.data?.items),
    [toUnitsQuery.data?.pages, toUnitRestoreQuery.data?.items]
  );

  const fromLocationOptions = useMemo(
    () => (fromLocationsQuery.data ?? []).map(mapLocationToOption),
    [fromLocationsQuery.data]
  );

  // A unit with one company has an unambiguous origin. Keep the picker editable when there is a choice.
  const automaticFromLocation = fromLocationOptions.length === 1 ? fromLocationOptions[0].value : "";
  const toLocationOptions = useMemo(
    () => (toLocationsQuery.data ?? []).map(mapLocationToOption),
    [toLocationsQuery.data]
  );

  const handleUnitListboxScroll = (query) => (event) => {
    const listbox = event.currentTarget;
    if (listbox.scrollTop + listbox.clientHeight >= listbox.scrollHeight - 24 && query.hasNextPage && !query.isFetchingNextPage) {
      void query.fetchNextPage();
    }
  };

  // The catalog controls group and field order. Only state keys and actions are bound here.
  const groups = enabled ? adapter.mapGroups(
    dataFormFields,
    { ...masterOptions, subOrderType: subOrderOptions, dutyType: dutyOptions },
    {
      names: { linkOrder: "linkOrderNo", DFASubject: "subject" },
      actions: {
        OrderLookup: { label: "Search Orders", onClick: () => { setNotice(""); setModal("orders"); } },
        PersonnelLookup: { label: "Search Personnel", onClick: () => { setNotice(""); setModal("personnel"); } },
      },
      fieldProps: {
        from_institution: {
          disabled: true,
          options: fromUnitOptions,
          loading: fromUnitsQuery.isFetching,
          loadingText: "Searching units...",
          noOptionsText: fromUnitsQuery.isError ? (fromUnitsQuery.error?.message || "Unable to search units.") : "No matching units",
          filterOptions: (x) => x,
          onInputChange: (_, value, reason) => {
            if (reason === "input") setFromUnitSearch(value);
            else if (reason === "clear") setFromUnitSearch("");
          },
          helperText: fromUnitsQuery.isError ? (fromUnitsQuery.error?.message || "Unable to search units.") : undefined,
          clearOnChange: ["from_location"],
          slotProps: { listbox: { onScroll: handleUnitListboxScroll(fromUnitsQuery) } },
        },
        to_institution: {
          options: toUnitOptions,
          loading: toUnitsQuery.isFetching,
          loadingText: "Searching units...",
          noOptionsText: toUnitsQuery.isError ? (toUnitsQuery.error?.message || "Unable to search units.") : "No matching units",
          filterOptions: (x) => x,
          onInputChange: (_, value, reason) => {
            if (reason === "input") setToUnitSearch(value);
            else if (reason === "clear") setToUnitSearch("");
          },
          helperText: toUnitsQuery.isError ? (toUnitsQuery.error?.message || "Unable to search units.") : undefined,
          clearOnChange: ["to_location"],
          slotProps: { listbox: { onScroll: handleUnitListboxScroll(toUnitsQuery) } },
        },
        from_location: {
          options: fromLocationOptions,
          displayValue: header.from_location || automaticFromLocation,
          disabled: !fromUnitCode,
          loading: fromLocationsQuery.isFetching,
          loadingText: "Loading locations...",
          noOptionsText: !fromUnitCode
            ? "Select From Institution first"
            : fromLocationsQuery.isError
              ? (fromLocationsQuery.error?.message || "Unable to load movement locations.")
              : "No locations found",
          filterOptions: filterLocationOptions,
          renderOption: renderLocationOption,
          helperText: fromLocationsQuery.isError ? (fromLocationsQuery.error?.message || "Unable to load movement locations.") : undefined,
        },
        to_location: {
          options: toLocationOptions,
          disabled: !toUnitCode,
          loading: toLocationsQuery.isFetching,
          loadingText: "Loading locations...",
          noOptionsText: !toUnitCode
            ? "Select To Institution first"
            : toLocationsQuery.isError
              ? (toLocationsQuery.error?.message || "Unable to load movement locations.")
              : "No locations found",
          filterOptions: filterLocationOptions,
          renderOption: renderLocationOption,
          helperText: toLocationsQuery.isError ? (toLocationsQuery.error?.message || "Unable to load movement locations.") : undefined,
        },
      },
    }
  ) : null;
  return { groups, dutyOptionsQuery };
}
