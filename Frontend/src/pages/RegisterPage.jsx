import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import AuthPanel from "../components/auth/AuthPanel";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { fieldErrors } from "../lib/apiErrors";
import { validateRegister } from "../lib/validation";

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const toast = useToast();

  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const update = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setFormError("");
    try {
      const user = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      toast.success(`Account created. Welcome, ${user.name}`);
    } catch (error) {
      const fromServer = fieldErrors(error);
      if (error.status === 409) setErrors({ email: error.message });
      else if (Object.keys(fromServer).length > 0) setErrors(fromServer);
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthPanel
      title="Create an account"
      strip="Window 2"
      footer={
        <>
          Already registered?{" "}
          <Link to="/login" className="font-medium underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <Field label="Name" autoComplete="name" value={values.name} onChange={update("name")} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" value={values.email} onChange={update("email")} error={errors.email} />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          value={values.password}
          onChange={update("password")}
          error={errors.password}
        />
        <Field
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={update("confirmPassword")}
          error={errors.confirmPassword}
        />
        {formError && <Alert>{formError}</Alert>}
        <Button type="submit" loading={submitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthPanel>
  );
}