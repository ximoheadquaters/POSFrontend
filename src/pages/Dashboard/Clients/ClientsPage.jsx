import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import Button from "../../../components/common/Button";
import {
  AdminError,
  AdminLoading,
  Notice,
  PageHeader,
  StatusBadge,
} from "../../../components/admin/AdminUi";
import usePosResource from "../../../hooks/usePosResource";
import { platformAdminApi } from "../../../services/platformAdminApi";
import {
  posPlatformApi,
  unwrapCollection,
} from "../../../services/posPlatformApi";
import { mergeClients, searchClients, serverName } from "./clientList";

async function loadClients() {
  const [clients, organizations] = await Promise.all([
    platformAdminApi.listClients(),
    posPlatformApi.listOrganizations().then(
      (payload) => ({
        list: unwrapCollection(payload, ["organizations"]),
        unavailable: payload?.unavailable ?? [],
      }),
      (error) => ({ list: null, error }),
    ),
  ]);
  return {
    rows: mergeClients(clients, organizations.list),
    posError: organizations.error,
    unavailable: organizations.unavailable ?? [],
  };
}

export default function ClientsPage() {
  const navigate = useNavigate();
  const resource = usePosResource(loadClients, []);
  const [search, setSearch] = useState("");

  if (!resource.data && resource.loading) return <AdminLoading />;
  if (!resource.data)
    return <AdminError error={resource.error} retry={resource.refresh} />;
  const { rows, posError, unavailable } = resource.data;
  const shown = searchClients(rows, search);

  return (
    <>
      <PageHeader
        title="Clients"
        actions={
          <Button onClick={() => navigate("/admin/clients/new")}>
            New client
          </Button>
        }
      />
      {(posError || unavailable.length > 0) && (
        <div className="mb-4">
          <Notice tone="warn">
            {posError
              ? `The POS servers could not be reached. ${posError.message}`
              : `No answer from: ${unavailable.map(serverName).join(", ")}.`}{" "}
            Some licenses are not shown and some clients may be missing.{" "}
            <button
              type="button"
              className="font-semibold underline underline-offset-2"
              onClick={resource.refresh}
            >
              Try again
            </button>
          </Notice>
        </div>
      )}
      {rows.length > 0 && (
        <label className="relative mb-4 block">
          <span className="sr-only">Search clients</span>
          <MagnifyingGlass
            size={20}
            aria-hidden="true"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or email"
            className="min-h-12 w-full rounded-button border border-neutral-200 bg-white pl-12 pr-4 placeholder:text-neutral-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
      )}
      {shown.length > 0 ? (
        <ul className="divide-y divide-neutral-200 overflow-hidden rounded-card bg-white">
          {shown.map((row) => (
            <li key={row.key}>
              <Link
                to={row.to}
                className="flex min-h-[72px] items-center gap-4 px-5 py-3 hover:bg-neutral-100 focus-visible:ring-inset focus-visible:ring-offset-0"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {row.name}
                  </span>
                  <span className="block truncate text-sm text-neutral-500">
                    {[row.type, row.contact].filter(Boolean).join(" · ") ||
                      "No contact details"}
                  </span>
                </span>
                <StatusBadge tone={row.license.tone}>
                  {row.license.label}
                </StatusBadge>
                <CaretRight
                  size={18}
                  aria-hidden="true"
                  className="hidden shrink-0 text-neutral-500 sm:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card bg-white p-10 text-center text-neutral-600">
          {rows.length
            ? `No client matches “${search.trim()}”.`
            : "No clients yet. Press New client to add the first one."}
        </p>
      )}
    </>
  );
}
