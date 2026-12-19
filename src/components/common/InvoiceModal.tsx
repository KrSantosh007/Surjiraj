import React from 'react';
import { Booking } from '../../types';
import { X, Printer, Download, CheckCircle2, Building2 } from 'lucide-react';

interface InvoiceModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ booking, onClose }) => {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNumber = `INV-${booking.bookingNumber}`;
  const cgst = Math.round(booking.taxAmount / 2);
  const sgst = booking.taxAmount - cgst;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden border border-stone-200">
        {/* Top actions toolbar (hidden during print) */}
        <div className="no-print bg-[#3B0B12] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#C99A3A]" />
            <span className="font-serif font-bold text-amber-100 text-base">
              SurziRaj Tax Invoice
            </span>
            <span className="text-xs text-amber-300/80 bg-white/10 px-2 py-0.5 rounded-full font-mono">
              {invoiceNumber}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-[#C99A3A] hover:bg-[#B3872E] text-[#3B0B12] px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Document Container */}
        <div id="printable-invoice" className="p-8 sm:p-10 text-stone-800 bg-white">
          {/* Letterhead */}
          <div className="border-b-2 border-[#7A1020] pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-[#7A1020] text-[#C99A3A] font-serif font-bold text-lg flex items-center justify-center border border-[#C99A3A]">
                  SR
                </div>
                <div>
                  <h1 className="font-serif text-2xl font-black text-[#7A1020] tracking-wide">
                    SurziRaj Marriage &amp; Lounge
                  </h1>
                  <p className="text-[11px] uppercase tracking-widest text-[#C99A3A] font-semibold -mt-0.5">
                    Where Dreams Meet Celebrations
                  </p>
                </div>
              </div>
              <p className="text-xs text-stone-600 mt-2 max-w-sm leading-snug">
                123 Celebration Road, Near Royal Enclave, Your City, India<br />
                Phone: +91 98765 43210 · Email: billing@surziraj.com<br />
                <span className="font-semibold text-stone-700">GSTIN: 07AAACS9821F1Z4</span>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider mb-2">
                Tax Invoice · {booking.paymentStatus}
              </span>
              <p className="text-xs text-stone-500 font-medium">
                Invoice No: <span className="font-mono font-bold text-stone-900">{invoiceNumber}</span>
              </p>
              <p className="text-xs text-stone-500 font-medium">
                Booking ID: <span className="font-mono font-bold text-[#7A1020]">{booking.bookingNumber}</span>
              </p>
              <p className="text-xs text-stone-500">
                Invoice Date: <span className="font-semibold text-stone-800">{booking.bookedOnDate || booking.createdAt}</span>
              </p>
            </div>
          </div>

          {/* Bill To & Event Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs">
            <div>
              <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-1">
                Billed To (Customer):
              </p>
              <p className="font-bold text-sm text-stone-900">{booking.customerName}</p>
              <p className="text-stone-600">{booking.customerEmail}</p>
              <p className="text-stone-600">{booking.customerPhone}</p>
              <p className="text-stone-600 mt-0.5">{booking.customerAddress}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-1">
                Event Booking Specifications:
              </p>
              <p className="font-bold text-stone-900 text-sm">{booking.venueName}</p>
              <p className="text-stone-600">
                <span className="font-medium text-stone-800">Event Type:</span> {booking.eventType} ({booking.eventName})
              </p>
              <p className="text-stone-600">
                <span className="font-medium text-stone-800">Date:</span> {booking.eventDate} · {booking.startTime} - {booking.endTime}
              </p>
              <p className="text-stone-600">
                <span className="font-medium text-stone-800">Expected Guests:</span> {booking.guestCount} ({booking.seatingArrangement})
              </p>
            </div>
          </div>

          {/* Line items table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-[#3B0B12] text-amber-100 uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3 rounded-l-md">#</th>
                  <th className="py-2.5 px-3">Service / Item Description</th>
                  <th className="py-2.5 px-3 text-center">Qty / Guests</th>
                  <th className="py-2.5 px-3 text-right">Unit Rate (₹)</th>
                  <th className="py-2.5 px-3 text-right rounded-r-md">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {/* Venue Charge */}
                <tr>
                  <td className="py-3 px-3 font-mono text-stone-400">1</td>
                  <td className="py-3 px-3">
                    <p className="font-bold text-stone-900">Venue Rental: {booking.venueName}</p>
                    <p className="text-[11px] text-stone-500">
                      Standard slot ({booking.startTime} to {booking.endTime}) with central AC, lighting, stage setup &amp; valet.
                    </p>
                  </td>
                  <td className="py-3 px-3 text-center text-stone-600">1 Day</td>
                  <td className="py-3 px-3 text-right font-mono text-stone-700">
                    {booking.venueCharges.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right font-bold font-mono text-stone-900">
                    {booking.venueCharges.toLocaleString('en-IN')}
                  </td>
                </tr>

                {/* Catering Charge */}
                {booking.cateringCharges > 0 && (
                  <tr>
                    <td className="py-3 px-3 font-mono text-stone-400">2</td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-stone-900">
                        Catering: {booking.cateringPackageName || 'Custom Catering Package'}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Welcome drinks, starters, live counters, main course &amp; desserts for {booking.guestCount} guests.
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center text-stone-600">{booking.guestCount} Guests</td>
                    <td className="py-3 px-3 text-right font-mono text-stone-700">
                      {booking.cateringPricePerGuest.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right font-bold font-mono text-stone-900">
                      {booking.cateringCharges.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}

                {/* Add-on Services */}
                {booking.services.map((srv, idx) => (
                  <tr key={srv.serviceId}>
                    <td className="py-3 px-3 font-mono text-stone-400">
                      {3 + idx}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-stone-900">{srv.serviceName}</p>
                      <p className="text-[11px] text-stone-500">Specialized event management &amp; service delivery</p>
                    </td>
                    <td className="py-3 px-3 text-center text-stone-600">1 Event</td>
                    <td className="py-3 px-3 text-right font-mono text-stone-700">
                      {srv.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right font-bold font-mono text-stone-900">
                      {srv.price.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing summary calculation */}
          <div className="mt-6 pt-4 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="text-xs text-stone-500 space-y-2">
              <p className="font-semibold text-stone-700">Payment &amp; Transaction Details:</p>
              <p>
                Payment Mode: <span className="font-semibold text-stone-900">{booking.paymentMethod || 'UPI'}</span>
              </p>
              <p>
                Transaction Ref / UTR: <span className="font-mono font-semibold text-stone-900">{booking.paymentReference || 'PAY1234567890'}</span>
              </p>
              <p>
                Payment Date: <span className="text-stone-900">{booking.bookedOnDate || booking.createdAt}</span>
              </p>
              <div className="pt-2 text-[11px] text-stone-400 leading-relaxed border-t border-stone-100">
                * Cancellation allowed up to 7 days prior to event with standard administrative deductions.
                Tax invoiced under GST rules (SAC Code: 9963 / Event &amp; Convention Services).
              </div>
            </div>

            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal:</span>
                <span className="font-mono font-medium">₹{booking.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>CGST (9%):</span>
                <span className="font-mono font-medium">₹{cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>SGST (9%):</span>
                <span className="font-mono font-medium">₹{sgst.toLocaleString('en-IN')}</span>
              </div>
              {booking.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span className="font-mono font-medium">-₹{booking.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="border-t border-stone-300 pt-2 flex justify-between text-sm font-bold text-stone-900">
                <span>Total Invoice Value:</span>
                <span className="font-mono text-[#7A1020] text-base">₹{booking.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between text-stone-700 font-semibold">
                <span>Amount Paid:</span>
                <span className="font-mono text-emerald-700 font-bold">₹{booking.amountPaid.toLocaleString('en-IN')}</span>
              </div>
              {booking.amountDue > 0 ? (
                <div className="flex justify-between text-amber-800 font-bold bg-amber-50 p-1.5 rounded-sm">
                  <span>Balance Due before event:</span>
                  <span className="font-mono">₹{booking.amountDue.toLocaleString('en-IN')}</span>
                </div>
              ) : (
                <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 p-1.5 rounded-sm">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Balance:
                  </span>
                  <span>Fully Paid &amp; Cleared (₹0)</span>
                </div>
              )}
            </div>
          </div>

          {/* Seal & Authorized signature */}
          <div className="mt-8 pt-6 border-t border-stone-200 flex items-end justify-between">
            <div className="text-[11px] text-stone-400">
              <p className="font-cursive text-lg text-amber-800">Where Dreams Meet Celebrations</p>
              <p>This is a computer-generated tax invoice verified by SurziRaj Finance &amp; Hospitality Services.</p>
            </div>
            <div className="text-right">
              <div className="font-serif italic font-bold text-[#7A1020] text-sm mb-1 tracking-wider">
                SurziRaj Management
              </div>
              <div className="w-32 border-b border-stone-400 ml-auto mb-1" />
              <p className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                Authorized Signatory
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
