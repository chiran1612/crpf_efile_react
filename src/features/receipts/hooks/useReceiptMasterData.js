import { useEffect, useRef, useState } from "react";
import { ERRORS } from "../../../constants/messages";
import { extractApiErrorMessage, fetchReceiptMasterDataApi } from "../api/receiptApi";

export const EMPTY_MASTER_DATA = {
  deliveryModes: [],
  languages: [],
  ministries: [],
  departments: [],
  organisations: [],
  mainCategories: [],
  subCategories: [],
};

const isLabel = (item, text) => item.label?.trim().toLowerCase() === text;

/* Works out the default dropdown values from loaded master data.*/
export const getMasterDefaults = (data) => {
  const defaultLanguage = data.languages?.find((item) => item.isDefault) || data.languages?.[0];

  const defaultDepartment =
    data.departments?.find((item) => isLabel(item, "central reserve police force")) || null;

  const defaultMinistry =
    (defaultDepartment?.minCode
      ? data.ministries?.find((item) => item.value === defaultDepartment.minCode)
      : null) ||
    data.ministries?.find((item) => isLabel(item, "ministry of home affairs")) ||
    null;

  const defaultOrganisation =
    data.organisations?.find((item) => isLabel(item, "directorate general")) || null;

  return {
    language: defaultLanguage?.value || "",
    ministry: defaultMinistry?.value || "",
    department: defaultDepartment?.value || "",
    organisation: defaultOrganisation?.value || "",
  };
};

/* Filters departments by the selected ministry. Falls back to all departments when nothing matches, as the original page did. */
export const getDepartmentOptions = (departments, ministry) => {
  const matching = ministry
    ? departments.filter((item) => !item.minCode || item.minCode === ministry)
    : departments;
  return matching.length > 0 ? matching : departments;
};

/* Loads dropdown master data. `onLoaded` receives the normalized data after each successful load, so the page can apply defaults. */
const useReceiptMasterData = (onLoaded) => {
  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  const [reloadTick, setReloadTick] = useState(0);
  const [masterState, setMasterState] = useState({
    key: "",
    data: EMPTY_MASTER_DATA,
    error: "",
  });

  const requestKey = String(reloadTick);
  const hasCurrentState = masterState.key === requestKey;

  useEffect(() => {
    let cancelled = false;

    fetchReceiptMasterDataApi()
      .then((data) => {
        if (cancelled) {
          return;
        }
        const normalized = {
          deliveryModes: data.deliveryModes ?? [],
          languages: data.languages ?? [],
          ministries: data.ministries ?? [],
          departments: data.departments ?? [],
          organisations: data.organisations ?? [],
          mainCategories: data.mainCategories ?? [],
          subCategories: data.subCategories ?? [],
        };
        setMasterState({ key: requestKey, data: normalized, error: "" });
        onLoadedRef.current?.(normalized);
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setMasterState({
          key: requestKey,
          data: EMPTY_MASTER_DATA,
          error: extractApiErrorMessage(error, ERRORS.RECEIPT.LOAD_MASTER_FAILED),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  return {
    masterData: masterState.data,
    isMasterLoading: !hasCurrentState,
    masterError: hasCurrentState ? masterState.error : "",
    retryMasterData: () => setReloadTick((tick) => tick + 1),
  };
};
export default useReceiptMasterData;