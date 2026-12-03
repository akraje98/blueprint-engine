import React from 'react';
import { Hotel, Plane, AlertTriangle, CheckCircle2, ExternalLink } from 'lucide-react';
import type { ChecklistItem } from '../types/blueprint';

interface DailyStatusBannerProps {
  dateKey: string;
  dayNumber: number;
  allItems: ChecklistItem[];
  onQuickCheck: (item: ChecklistItem) => void;
}

export const DailyStatusBanner: React.FC<DailyStatusBannerProps> = ({
  dateKey,
  allItems,
  onQuickCheck,
}) => {
  const coveringStays = allItems.filter((item) => {
    if (item.category !== 'hotel') return false;
    const startDay = item.start_time ? item.start_time.slice(0, 10) : '';
    const endDay = item.end_time ? item.end_time.slice(0, 10) : startDay;
    if (!startDay) return false;
    return dateKey >= startDay && (dateKey < endDay || dateKey === startDay);
  });

  const dayFlights = allItems.filter((item) => {
    if (item.category !== 'flight') return false;
    const flightDay = item.start_time ? item.start_time.slice(0, 10) : '';
    return flightDay === dateKey;
  });

  if (coveringStays.length === 0 && dayFlights.length === 0) return null;

  const calcNightInfo = (item: ChecklistItem) => {
    const start = new Date(item.start_time.slice(0, 10));
    const end = new Date((item.end_time || item.start_time).slice(0, 10));
    const current = new Date(dateKey);
    const totalNights = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
    const nightNum = Math.min(
      totalNights,
      Math.max(1, Math.round((current.getTime() - start.getTime()) / 86400000) + 1)
    );
    return { nightNum, totalNights };
  };

  return (
    <div className="mb-3 space-y-2">
      {coveringStays.map((stay) => {
        const { nightNum, totalNights } = calcNightInfo(stay);
        const isBooked = stay.status === 'COMPLETED';
        return isBooked ? (
          <div
            key={`stay-ok-${stay.event_id}-${dateKey}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs font-medium text-emerald-900"
          >
            <div className="flex items-center gap-2">
              <Hotel className="h-4 w-4 text-emerald-600" />
              <span>
                <strong>Stay Covered:</strong> {stay.title} (Night {nightNum} of {totalNights})
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Booked & Confirmed
            </span>
          </div>
        ) : (
          <div
            key={`stay-warn-${stay.event_id}-${dateKey}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-950"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Stay Not Booked Yet:</strong> Night {nightNum} of {totalNights} ({stay.title}) is still pending!
              </span>
            </div>
            <div className="flex items-center gap-2">
              {stay.booking_url && (
                <a
                  href={stay.booking_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
                >
                  <span>Book Stay</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                onClick={() => onQuickCheck(stay)}
                className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
              >
                Mark Paid
              </button>
            </div>
          </div>
        );
      })}

      {dayFlights.map((flight) => {
        const isBooked = flight.status === 'COMPLETED';
        return isBooked ? (
          <div
            key={`flt-ok-${flight.event_id}-${dateKey}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-2 text-xs font-medium text-sky-900"
          >
            <div className="flex items-center gap-2">
              <Plane className="h-4 w-4 text-sky-600" />
              <span><strong>Transit Confirmed:</strong> {flight.title}</span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-sky-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Ticket Confirmed
            </span>
          </div>
        ) : (
          <div
            key={`flt-warn-${flight.event_id}-${dateKey}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-950"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span><strong>Flight Not Booked Yet:</strong> {flight.title} is scheduled today and still pending!</span>
            </div>
            {flight.booking_url && (
              <a
                href={flight.booking_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700"
              >
                <span>Book Flight</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
};
