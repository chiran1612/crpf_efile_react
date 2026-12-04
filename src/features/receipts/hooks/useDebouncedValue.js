import { useEffect, useState } from "react";
/* Returns `value` after it has stopped changing for `delay` ms.*/
const useDebouncedValue = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timerId = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debounced;
};
export default useDebouncedValue;