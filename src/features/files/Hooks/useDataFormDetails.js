// useDataFormDetails.js
import { useEffect, useState } from "react";
import { ERRORS } from "../../../constants/messages";
import { dataFormPdfHeader } from "../services/dataFormService";

export const useDataFormDetails = ({orderType = "DTYPE00150",orderSubType = "F",pdfType = "N",} = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    dataFormPdfHeader({ orderType, orderSubType, pdfType })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setData(null);
          setError(err instanceof Error ? err.message : ERRORS.ORDER.DATA_FORM_REQUEST_FAILED);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderType, orderSubType, pdfType]);
  return { data, loading, error };
};