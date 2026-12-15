// IMPORTS
import type { UserWithCompany } from "@/response-types/authResponseType";

// CONSTANTS
const USER_STORAGE_KEY = "hg-ops-user";

// NOTE: storage can be blocked or full. Signing in and out must still work then, so a failure is only logged.
// NOTE: anyone can edit this stored copy, so use it for display only. The server decides what a user may do.

// FUNCTION
export const saveStoredUser = (user: UserWithCompany) => {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.warn("The user could not be saved on this device", error);
  }
};

// Whether someone signed in on this device and has not signed out since
// FUNCTION
export const hasStoredUser = () => {
  try {
    return localStorage.getItem(USER_STORAGE_KEY) !== null;
  } catch (error) {
    console.warn("The saved user could not be read on this device", error);
    return false;
  }
};

// FUNCTION
export const removeStoredUser = () => {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (error) {
    console.warn("The saved user could not be removed from this device", error);
  }
};
