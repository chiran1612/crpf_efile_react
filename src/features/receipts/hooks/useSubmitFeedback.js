import { useEffect, useRef, useState } from "react";

const useSubmitFeedback = () => {
  const submitFeedbackRef = useRef(null);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [feedbackScrollTick, setFeedbackScrollTick] = useState(0);

const showSubmitError = (message) => {
 setSubmitSuccess("");
 setSubmitError(message);
 setFeedbackScrollTick((tick) => tick + 1);
};

const showSubmitSuccess = (message) => {
    setSubmitError("");
    setSubmitSuccess(message);
    setFeedbackScrollTick((tick) => tick + 1);
};

  useEffect(() => {
    if ((submitError || submitSuccess) && feedbackScrollTick > 0) {
      submitFeedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [feedbackScrollTick, submitError, submitSuccess]);

  return {
    submitFeedbackRef,
    submitError,
    submitSuccess,
    setSubmitError,
    setSubmitSuccess,
    showSubmitError,
    showSubmitSuccess,
  };
};
export default useSubmitFeedback;