// IMPORTS
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";

import FormInputField from "@/components/common/FormInputField";
import { Button } from "@/components/ui/button";
import { SIGN_IN_FORM_CONFIG } from "@/constants/auth";
import { useSignin } from "@/hooks/useAuthHook";
import type { SigninRequestBody } from "@/response-types/authResponseType";
import type { Role, SignInValues } from "@/types/auth";

// TYPES
type SignInFormProps = {
  role: Role;
};

// CMP
const SignInForm = ({ role }: SignInFormProps) => {
  // VARS
  const config = SIGN_IN_FORM_CONFIG[role.kind];
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(config.schema),
    defaultValues: Object.fromEntries(
      config.fields.map(({ name }) => [name, ""]),
    ),
  });
  const { mutate: signIn, isPending } = useSignin();

  // FUNCTIONS
  const onSubmit = (values: SignInValues) => {
    // NOTE: the schema keeps only the fields of this role kind, so together with the role this is the body the sign-in API expects
    signIn({ role: role.key, ...values } as SigninRequestBody);
  };

  // JSX
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex max-w-xl flex-col gap-4"
    >
      {config.fields.map(({ name, label, icon: Icon, ...inputProps }) => (
        <FormInputField
          key={name}
          control={control}
          name={name}
          label={label}
          leftIcon={Icon && <Icon />}
          className="h-12"
          error={errors[name]?.message}
          {...inputProps}
        />
      ))}

      <p className="text-sm text-muted-foreground">{config.hint}</p>

      <Button
        type="submit"
        size="lg"
        fullWidth
        loading={isPending}
        rightIcon={<ArrowRight />}
        className="h-12 text-base"
      >
        Sign in as {role.title}
      </Button>
    </form>
  );
};

export default SignInForm;
