import { useState } from "react";

export const initialForm = {
  letterRefNo: "",
  letterDate: "",
  diaryDate: "",
  receivedDate: "",
  deliveryMode: "",
  modeNumber: "",
  language: "",
  subject: "",
  ministry: "",
  department: "",
  organisation: "",
  name: "",
  designation: "",
  address: "",
  externalAddress: false,
  mainCategory: "",
  subCategory: "",
  remarks: "",
};

const getLetterDateError = (formData) => {
  if (formData.letterDate && formData.diaryDate && formData.letterDate > formData.diaryDate) {
    return "Letter Date cannot be greater than Diary Date";
  }
  return "";
};

const getReceivedDateError = (formData) => {
  if (!formData.receivedDate) {
    return "";
  }
  if (formData.letterDate && formData.receivedDate < formData.letterDate) {
    return "Received Date cannot be less than Letter Date";
  }
  if (formData.diaryDate && formData.receivedDate > formData.diaryDate) {
    return "Received Date cannot be greater than Diary Date";
  }
  return "";
};

const useReceiptForm = () => {
  const [formData, setFormData] = useState(initialForm);
  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };
  /* Fills empty dropdowns with master data defaults. Existing values are kept.*/
  const applyMasterDefaults = (defaults) => {
    setFormData((current) => ({
      ...current,
      language: current.language || defaults.language,
      ministry: current.ministry || defaults.ministry,
      department: current.department || defaults.department,
      organisation: current.organisation || defaults.organisation,
    }));
  };
  /* Changes the ministry and clears the department if it no longer belongs to it. `allDepartments` is the full, unfiltered department list.*/
  const handleMinistryChange = (value, allDepartments) => {
    const validDepartments = allDepartments.filter(
      (item) => !item.minCode || item.minCode === value
    );

    setFormData((current) => {
      const stillValid =
        validDepartments.length === 0 ||
        validDepartments.some((item) => item.value === current.department);

      return {
        ...current,
        ministry: value,
        department: stillValid ? current.department : "",
      };
    });
  };

  return {
    formData,
    updateField,
    applyMasterDefaults,
    handleMinistryChange,
    letterDateError: getLetterDateError(formData),
    receivedDateError: getReceivedDateError(formData),
  };
};

export default useReceiptForm;