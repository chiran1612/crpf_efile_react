import { useEffect, useState } from "react";
import { dataFormPdfHeader, dataFormSchema } from "../services/dataFormService";

export const useDataFormDetails = ({ orderType, orderSubType = "F", pdfType = "N" } = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dataFormFields, setDataFormFields] = useState([]);
  const [dataFormPdfFields, setDataFormPdfFields] = useState([]);

  // Header and footer text
  useEffect(() => {
    if (!orderType) return;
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
          setError(err instanceof Error ? err.message : "Data form request failed");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderType, orderSubType, pdfType]);

  // Form and PDF field definitions
  useEffect(() => {
    if (!orderType) return;
    let cancelled = false;
    dataFormSchema({ formName: orderType })
      .then((result) => {
        if (cancelled) return;
        setDataFormFields(result?.formFields ?? []);
        setDataFormPdfFields(result?.pdfFields ?? []);
      })
      .catch((err) => {
        if (!cancelled) {
          setDataFormFields([]);
          setDataFormPdfFields([]);
          console.error(err.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [orderType]);
  return { data, loading, error, dataFormFields, dataFormPdfFields };
};