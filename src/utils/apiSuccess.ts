// IMPORTS
import { toast } from "@/components/ui/toast";

// Shows any successful API call as a success toast, with the server's message as the title
// FUNCTION
export const handleApiSuccess = (response: { message: string }) => {
  toast.add({ type: "success", title: response.message });
};
