import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Button from "../../../components/common/Button";
import Modal from "../../../components/common/Modal";
import {
  AdminError,
  AdminLoading,
  Notice,
  PageHeader,
  StatusBadge,
} from "../../../components/admin/AdminUi";
import usePosResource from "../../../hooks/usePosResource";
import { platformAdminApi } from "../../../services/platformAdminApi";

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

const replyLink = ({ email, subject }) =>
  `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(`Re: ${subject}`)}`;

const actionClass =
  "inline-flex min-h-11 items-center rounded-button px-3 text-sm font-medium disabled:opacity-50";

export default function MessagesPage() {
  const { refreshUnread } = useOutletContext();
  const resource = usePosResource(platformAdminApi.listMessages, []);
  const [openId, setOpenId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      resource.refresh();
      refreshUnread();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  }

  function toggle(item) {
    const opening = openId !== item.id;
    setOpenId(opening ? item.id : null);
    if (opening && !item.read_at)
      run(() => platformAdminApi.setMessageRead(item.id, true));
  }

  if (!resource.data && resource.loading) return <AdminLoading />;
  if (!resource.data)
    return <AdminError error={resource.error} retry={resource.refresh} />;

  return (
    <>
      <PageHeader
        title="Messages"
        description="Sent from the Contact form on your website."
      />
      {error && (
        <div className="mb-5">
          <Notice tone="bad">{error}</Notice>
        </div>
      )}
      {resource.data.length > 0 ? (
        <ul className="divide-y divide-neutral-200 overflow-hidden rounded-card bg-white">
          {resource.data.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-expanded={openId === item.id}
                aria-controls={`message-${item.id}`}
                onClick={() => toggle(item)}
                className="flex min-h-[72px] w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-left hover:bg-neutral-50"
              >
                <span className="min-w-0 flex-1 basis-48">
                  <span
                    className={`block truncate ${item.read_at ? "font-medium" : "font-semibold"}`}
                  >
                    {item.name}
                  </span>
                  <span className="block truncate text-sm text-neutral-500">
                    {item.subject}
                  </span>
                </span>
                {!item.read_at && <StatusBadge tone="good">New</StatusBadge>}
                <span className="text-sm text-neutral-500">
                  {dateFormat.format(new Date(item.created_at))}
                </span>
              </button>
              {openId === item.id && (
                <div id={`message-${item.id}`} className="px-5 pb-5">
                  <p className="break-words text-sm text-neutral-600">
                    {item.email}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap break-words">
                    {item.message}
                  </p>
                  <div className="-ml-3 mt-4 flex flex-wrap gap-1">
                    <a
                      href={replyLink(item)}
                      className={`${actionClass} text-primary-600 hover:bg-primary-50`}
                    >
                      Reply by email
                    </a>
                    {item.read_at && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setOpenId(null);
                          run(() =>
                            platformAdminApi.setMessageRead(item.id, false),
                          );
                        }}
                        className={`${actionClass} text-neutral-700 hover:bg-neutral-100`}
                      >
                        Mark as new
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleting(item)}
                      className={`${actionClass} text-red-800 hover:bg-red-50`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card bg-white p-10 text-center text-neutral-600">
          No messages yet.
        </p>
      )}
      <Modal
        isOpen={Boolean(deleting)}
        onClose={() => !busy && setDeleting(null)}
        title="Delete this message?"
      >
        <p className="text-neutral-600">
          The message from {deleting?.name} will be deleted. You cannot get it
          back.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleting(null)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            loading={busy}
            onClick={() =>
              run(() => platformAdminApi.deleteMessage(deleting.id))
            }
            className="!bg-red-700 hover:!bg-red-800"
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
