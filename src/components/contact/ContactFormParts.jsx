export function ContactFormStatus({ status }) {
  if (!status) return null;
  return (
    <p
      role={status.type === "error" ? "alert" : "status"}
      className={`mt-5 rounded-xl border p-4 text-sm ${status.type === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-[#C7DBCC] bg-[#EAF2EE] text-[#1A593B]"}`}
    >
      {status.text}
    </p>
  );
}

/** People cannot see this field. Automatic form fillers fill it in, and the server ignores them. */
export function HoneypotField({ register }) {
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", left: "-9999px", top: 0 }}
    >
      <label>
        Leave this empty
        <input tabIndex={-1} autoComplete="off" {...register("website")} />
      </label>
    </div>
  );
}
