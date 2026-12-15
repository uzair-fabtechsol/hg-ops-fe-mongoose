// IMPORTS
import { FieldError } from "@/components/ui/field";

// TYPES
type FormErrorProps = {
  // Nothing is shown while there is no message
  message?: string;
};

// An error that belongs to a form or a list of fields, not to one field
// CMP
const FormError = ({ message }: FormErrorProps) => {
  // VARS

  // FUNCTIONS

  // JSX
  return <FieldError>{message}</FieldError>;
};

export default FormError;
