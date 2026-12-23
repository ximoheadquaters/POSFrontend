import { Link } from "react-router-dom";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import Spinner from "../common/Spinner";

export function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="-ml-1 mb-3 inline-flex min-h-11 items-center gap-1 font-medium text-neutral-600 hover:text-primary"
    >
      <CaretLeft size={18} weight="bold" aria-hidden="true" />
      {children}
    </Link>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-1 text-neutral-500">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

const STATUS_TONES = {
  good: "bg-primary-50 text-primary-600",
  warn: "bg-amber-50 text-amber-900",
  bad: "bg-red-50 text-red-800",
  none: "bg-neutral-100 text-neutral-600",
};

export function StatusBadge({ tone = "none", children }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium ${STATUS_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export function Notice({ tone = "good", children }) {
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={`rounded-card p-4 ${STATUS_TONES[tone]}`}
    >
      {children}
    </div>
  );
}

export function AdminError({ error, retry }) {
  return (
    <Notice tone="bad">
      <p className="font-medium">This page could not load</p>
      <p className="mt-1">{error?.message}</p>
      {retry && (
        <button
          type="button"
          className="mt-2 min-h-11 font-semibold underline underline-offset-2"
          onClick={retry}
        >
          Try again
        </button>
      )}
    </Notice>
  );
}

export function AdminLoading() {
  return (
    <div className="flex min-h-48 items-center justify-center">
      <Spinner size="lg" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  error,
  onChange,
  type = "text",
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete="off"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={`min-h-12 w-full rounded-button border bg-white px-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-neutral-100 ${error ? "border-red-500" : "border-neutral-300"}`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
