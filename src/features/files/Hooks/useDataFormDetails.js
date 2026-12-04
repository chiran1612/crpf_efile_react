import { useQuery } from "@tanstack/react-query";
import { dataFormPdfHeader, dataFormSchema } from "../services/dataFormService";

const emptyFields = [];
// Rendering reads: reuse fresh results for five minutes and surface a failed request without retrying.
const cacheOptions = { staleTime: 5 * 60 * 1000, retry: false };

export const useDataFormDetails = ({ orderType, orderSubType = "F", pdfType = "N" } = {}) => {
  // The editor, Prepared List, and preview share the catalog entry for this form.
  const definition = useQuery({
    ...cacheOptions,
    queryKey: ["data-form", "definition", orderType],
    // Rendering reads: use the existing definition API when a form ID is available.
    queryFn: () => dataFormSchema({ formName: orderType }),
    enabled: Boolean(orderType),
  });

  // Header and footer text can vary by subtype and PDF type.
  const header = useQuery({
    ...cacheOptions,
    queryKey: ["data-form", "pdf-header", orderType, orderSubType, pdfType],
    // Rendering reads: use the existing PDF header API for this form, subtype, and PDF type.
    queryFn: () => dataFormPdfHeader({ orderType, orderSubType, pdfType }),
    enabled: Boolean(orderType),
  });

  return {
    data: header.data ?? null,
    loading: header.isLoading || definition.isLoading,
    error: header.error?.message ?? definition.error?.message ?? null,
    dataFormFields: definition.data?.formFields ?? emptyFields,
    dataFormPdfFields: definition.data?.pdfFields ?? emptyFields,
  };
};
