import React, { useMemo, useState } from 'react';
import { Trash2, Search } from 'lucide-react';
import type { Booking, BookingStatus, PaymentStatus } from '../../types';
import { deleteAdminBooking, updateAdminBooking } from '../../lib/api';

const BOOKING_STATUSES: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'Upcoming',
  'Completed',
  'Cancelled',
  'Refund Initiated',
  'Refunded',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Paid Successfully',
  'Advance Paid',
  'Payment Pending',
  'Refund Initiated',
  'Refunded',
];

interface BookingsManagerProps {
  token: string;
  bookings: Booking[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const BookingsManager: React.FC<BookingsManagerProps> = ({
  token,
  bookings,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (
        q &&
        !b.bookingNumber.toLowerCase().includes(q) &&
        !b.eventName.toLowerCase().includes(q) &&
        !b.venueName.toLowerCase().includes(q) &&
        !b.customerName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, search, statusFilter]);

  const handleUpdate = async (
    id: string,
    payload: Partial<Pick<Booking, 'status' | 'paymentStatus'>>
  ) => {
    try {
      await updateAdminBooking(token, id, payload);
      onToast('success', 'Booking record updated.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update booking.');
    }
  };

  const handleDelete = async (booking: Booking) => {
    try {
      await deleteAdminBooking(token, booking.id);
      onToast('success', `Removed booking ${booking.bookingNumber}.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete booking.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-stone-900">Bookings Desk</h2>
        <p className="text-sm text-stone-600 mt-0.5">
          Review incoming storefront reservations and manage confirmation and payment statuses.
        </p>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by booking ID, event, venue, or host..."
            className="w-full bg-white border border-stone-200 rounded-lg pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-xs font-medium text-stone-700"
        >
          <option value="All">All Statuses</option>
          {BOOKING_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-serif text-lg font-bold text-stone-900">No bookings found</p>
            <p className="text-xs text-stone-500 mt-1">
              New bookings submitted through the Booking Wizard appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                  <th className="py-3 px-4">Booking</th>
                  <th className="py-3 px-4">Host</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-stone-50/80">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-stone-900">{b.eventName}</p>
                      <p className="text-[11px] text-stone-500 font-mono">
                        {b.bookingNumber} · {b.venueName}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-stone-700 whitespace-nowrap">
                      <div>{b.customerName}</div>
                      <div className="text-[11px] text-stone-500">{b.customerPhone}</div>
                    </td>
                    <td className="py-3 px-4 text-stone-700 tabular-nums whitespace-nowrap">
                      {b.eventDate}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-stone-900">
                        ₹{b.totalAmount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        Paid: ₹{b.amountPaid.toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          void handleUpdate(b.id, { status: e.target.value as BookingStatus })
                        }
                        className="bg-white border border-stone-200 rounded-md px-2 py-1 text-xs font-medium text-stone-800"
                      >
                        {BOOKING_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={b.paymentStatus}
                        onChange={(e) =>
                          void handleUpdate(b.id, {
                            paymentStatus: e.target.value as PaymentStatus,
                          })
                        }
                        className="bg-white border border-stone-200 rounded-md px-2 py-1 text-xs font-medium text-stone-800"
                      >
                        {PAYMENT_STATUSES.map((pst) => (
                          <option key={pst} value={pst}>
                            {pst}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleDelete(b)}
                        title="Delete booking"
                        className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
