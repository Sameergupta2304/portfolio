import { ChevronDown, Inbox, Mail } from 'lucide-react';
import { useState } from 'react';
import {
  AdminError,
  AdminHeader,
  AdminLoading,
  DeleteButton,
  Notice,
} from '../../components/control/ui';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { useApiMutation, useCollection } from '../../lib/queries';
import type { ContactMessage } from '../../lib/types';

export function MessagesAdmin() {
  const { data, isLoading, isError, error } = useCollection<ContactMessage>(
    'messages-admin',
    '/control/messages/?page_size=100',
  );
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  const update = useApiMutation(
    ({ id, is_read }: { id: number; is_read: boolean }) =>
      api.patch<ContactMessage>(`/control/messages/${id}/`, { is_read }),
  );
  const remove = useApiMutation((id: number) => api.delete(`/control/messages/${id}/`), {
    onSuccess: () => setNotice('Message deleted.'),
  });

  if (isLoading) return <AdminLoading label="Opening the inbox" />;
  if (isError) return <AdminError error={error} />;

  const messages = (data ?? []).filter((message) => !unreadOnly || !message.is_read);
  const unread = (data ?? []).filter((message) => !message.is_read).length;

  return (
    <div>
      <AdminHeader
        eyebrow="Site"
        title="Enquiries"
        description={`Messages sent from the public contact form. ${unread} unread.`}
      >
        <button
          type="button"
          onClick={() => setUnreadOnly((value) => !value)}
          className={`rounded-full border px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] transition ${
            unreadOnly
              ? 'border-taupe bg-champagne/60 text-ink'
              : 'border-line bg-white/50 text-muted hover:text-ink'
          }`}
        >
          {unreadOnly ? 'Showing unread' : 'Show unread only'}
        </button>
      </AdminHeader>

      {notice && (
        <div className="mt-5">
          <Notice onDismiss={() => setNotice('')}>{notice}</Notice>
        </div>
      )}

      <div className="admin-panel mt-6 !p-0">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Inbox size={22} className="text-taupe" aria-hidden />
            <p className="mt-4 font-serif text-xl text-ink">The inbox is quiet.</p>
            <p className="mt-1 text-sm text-muted">
              New contact form messages will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {messages.map((message) => {
              const open = openId === message.id;
              return (
                <li key={message.id} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(open ? null : message.id);
                        if (!message.is_read) update.mutate({ id: message.id, is_read: true });
                      }}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      aria-expanded={open}
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          message.is_read ? 'bg-line' : 'bg-gold'
                        }`}
                        aria-hidden
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-serif text-lg text-ink">
                          {message.subject}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] uppercase tracking-[0.14em] text-muted">
                          {message.name} - {message.email} - {formatDate(message.created_at)}
                        </span>
                      </span>
                      <ChevronDown
                        size={14}
                        className={`ml-auto mt-1.5 shrink-0 text-taupe transition-transform ${open ? 'rotate-180' : ''}`}
                        aria-hidden
                      />
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          update.mutate({ id: message.id, is_read: !message.is_read })
                        }
                        className="rounded-full border border-line bg-white/50 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-muted transition hover:text-ink"
                      >
                        {message.is_read ? 'Mark unread' : 'Mark read'}
                      </button>
                      <DeleteButton
                        onConfirm={() => remove.mutate(message.id)}
                        pending={remove.isPending}
                      />
                    </div>
                  </div>

                  {open && (
                    <div className="mt-4 rounded-xl border border-line bg-sand/40 p-4 sm:p-5">
                      <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink/85">
                        {message.message}
                      </p>
                      <a
                        href={`mailto:${message.email}?subject=${encodeURIComponent(
                          `Re: ${message.subject}`,
                        )}`}
                        className="btn-ghost mt-5 !min-h-9 !px-4 !text-[9px]"
                      >
                        <Mail size={12} aria-hidden /> Reply by email
                      </a>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
