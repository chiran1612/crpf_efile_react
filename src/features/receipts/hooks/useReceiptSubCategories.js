import { useEffect, useState } from "react";
import { fetchReceiptSubjectSubCategoriesApi } from "../api/receiptApi";
/* Returns sub category options for the selected main category.*/
const useReceiptSubCategories = (mainCategory, masterSubCategories) => {
  const [subState, setSubState] = useState({ key: "", list: [] });
  useEffect(() => {
    if (!mainCategory) {
      return;
    }
    let ignore = false;
    fetchReceiptSubjectSubCategoriesApi(mainCategory)
      .then((list) => {
        if (!ignore) {
          setSubState({ key: mainCategory, list: list ?? [] });
        }
      })
      .catch(() => {
        // Falls back to filtering master data below.
      });
    return () => {
      ignore = true;
    };
  }, [mainCategory]);

  if (!mainCategory) {
    return [];
  }
  if (subState.key === mainCategory && subState.list.length > 0) {
    return subState.list;
  }
  return masterSubCategories.filter((item) => item.categoryCode === mainCategory);
};
export default useReceiptSubCategories;