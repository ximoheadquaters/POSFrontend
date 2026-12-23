import { useState } from "react";
import Button from "../../../components/common/Button";
import Modal from "../../../components/common/Modal";
import {
  AdminError,
  AdminLoading,
  Notice,
  PageHeader,
  StatusBadge,
  TextField,
} from "../../../components/admin/AdminUi";
import usePosResource from "../../../hooks/usePosResource";
import {
  posPlatformApi,
  unwrapCollection,
} from "../../../services/posPlatformApi";
import { serverName } from "../Clients/clientList";

function clientsText({ online, clients }) {
  if (!online) return "Did not answer";
  if (!clients.length) return "No client yet";
  return clients.length === 1 ? clients[0] : `${clients.length} clients`;
}

export default function ServersPage() {
  const resource = usePosResource(posPlatformApi.listServers, []);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [removing, setRemoving] = useState(null);

  async function connect(event) {
    event.preventDefault();
    if (!key.trim()) {
      setError("Paste the connection key.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage(null);
    try {
      const { data } = await posPlatformApi.connectServer(key);
      setKey("");
      setMessage({ tone: "good", text: `${data.code} is connected.` });
      resource.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setMessage(null);
    try {
      await posPlatformApi.removeServer(removing);
      setMessage({ tone: "good", text: `${removing} was removed.` });
      resource.refresh();
    } catch (requestError) {
      setMessage({ tone: "bad", text: requestError.message });
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  if (!resource.data && resource.loading) return <AdminLoading />;
  if (!resource.data)
    return <AdminError error={resource.error} retry={resource.refresh} />;
  const servers = unwrapCollection(resource.data);

  return (
    <>
      <PageHeader title="Servers" description="Each client can have its own." />
      {message && (
        <div className="mb-5">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}
      <form
        onSubmit={connect}
        noValidate
        className="mb-6 rounded-card bg-white p-5"
      >
        <TextField
          id="key"
          type="password"
          label="Connection key from the setup command"
          value={key}
          error={error}
          onChange={setKey}
        />
        <Button type="submit" size="sm" loading={busy} className="mt-3">
          Connect server
        </Button>
      </form>
      {servers.length > 0 ? (
        <ul className="divide-y divide-neutral-200 overflow-hidden rounded-card bg-white">
          {servers.map((server) => (
            <li
              key={server.code}
              className="flex min-h-[72px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  {serverName(server.code)}
                </span>
                <span className="block truncate text-sm text-neutral-500">
                  {[
                    clientsText(server),
                    server.version && `Version ${server.version}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
              <StatusBadge tone={server.online ? "good" : "bad"}>
                {server.online ? "Online" : "Offline"}
              </StatusBadge>
              {server.code !== "shared" && (
                <button
                  type="button"
                  aria-label={`Remove ${server.code}`}
                  onClick={() => setRemoving(server.code)}
                  className="min-h-11 rounded-button px-3 text-sm font-medium text-red-800 hover:bg-red-50"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card bg-white p-10 text-center text-neutral-600">
          No servers yet.
        </p>
      )}
      <Modal
        isOpen={Boolean(removing)}
        onClose={() => !busy && setRemoving(null)}
        title={`Remove ${removing}?`}
      >
        <p className="text-neutral-600">
          The server and its records are not deleted. Devices already connected
          keep working, but new devices cannot use this store code and you
          cannot manage this client here until you connect the server again.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setRemoving(null)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={remove}
            loading={busy}
            className="!bg-red-700 hover:!bg-red-800"
          >
            Remove
          </Button>
        </div>
      </Modal>
    </>
  );
}
