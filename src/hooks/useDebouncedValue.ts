// IMPORTS
import { useEffect, useState } from "react";

// Follows a value only after it stops changing, for example so typing does not send a request per key
// FUNCTION
export const useDebouncedValue = <Value>(value: Value, delayMs: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
};
