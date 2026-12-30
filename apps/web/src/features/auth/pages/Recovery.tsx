import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { base, request, RequestError } from "../../records/api";
import Button from "../../../shared/components/Button/Button";
import Input from "../../../shared/components/Input/Input";

export default function Recovery({ reset = false }: { reset?: boolean }) {
  const location = useLocation();
  const token =
    new URLSearchParams(location.hash.slice(1)).get("token") ||
    new URLSearchParams(location.search).get("token");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!base || busy) return;
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? "");
    const newPassword = read("password");
    const companyCode = read("company").trim();
    if (reset && newPassword !== read("confirm")) {
      setError("The passwords do not match.");
      return;
    }
    if (!reset && !companyCode) {
      setError("Enter your company code.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = reset
        ? await request("auth/reset-password", "POST", { token, newPassword })
        : await request("auth/forgot-password", "POST", {
            companyCode,
            email: read("email").trim().toLowerCase(),
          });
      setMessage(
        reset
          ? "Your password has been updated. Sign in with your new password."
          : result.message,
      );
    } catch (e) {
      if (reset && e instanceof RequestError && e.status === 401)
        setInvalid(true);
      else
        setError(
          e instanceof RequestError && e.status === 429
            ? "Too many requests. Please try again later."
            : e instanceof Error
              ? e.message
              : "Please try again.",
        );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 p-5">
      <section className="grid gap-5 w-full max-w-md bg-white p-8 rounded-xl shadow-sm">
        <strong className="text-xl text-teal-700">peldrow</strong>
        <h1>{reset ? "Reset password" : "Forgot password?"}</h1>
        {!base ? (
          <p>
            Demo accounts use preset passwords. Select a demo account on the
            login page.
          </p>
        ) : message ? (
          <p role="status">{message}</p>
        ) : reset && (!token || invalid) ? (
          <p role="alert">
            This reset link is missing, invalid or expired.{" "}
            <Link to="/forgot-password">Request another link</Link>
          </p>
        ) : (
          <form className="grid gap-4" onSubmit={submit}>
            {reset ? (
              <>
                <Input
                  label="New password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  helperText="Use at least 12 characters."
                  required
                />
                <Input
                  label="Confirm new password"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                />
              </>
            ) : (
              <>
                <p>Enter the company code and email you use to sign in.</p>
                <Input label="Company code" name="company" required />
                <Input
                  label="Work email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                />
              </>
            )}
            {error && (
              <p className="text-red-700" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" isLoading={busy}>
              {reset ? "Update password" : "Request reset link"}
            </Button>
          </form>
        )}
        {import.meta.env.DEV && base && !reset && (
          <small>
            Local testing only. This API does not send reset emails yet.
          </small>
        )}
        <Link className="text-teal-700" to="/login">
          Back to login
        </Link>
      </section>
    </main>
  );
}
