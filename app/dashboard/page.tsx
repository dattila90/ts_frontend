"use client";

import { useEffect, useState } from "react";
import HomeLayout from "../home-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { sanctumJsonGet } from "@/lib/sanctum";
import { NewTimeEntryDialog } from "./new-time-entry-dialog";

type DailySummary = {
  week_start: string;
  week_end: string;
  total_hours: string;
  entries_count: number;
};

type TimeEntry = {
  id: number;
  user_id: number;
  date: string;
  hours: number;
  description: string | null;
  created_at: string;
  updated_at: string;
};

type TimeEntriesResponse = {
  month_start: string;
  month_end: string;
  total_hours: number;
  weekly_summary: DailySummary[];
  entries: TimeEntry[];
};

const WEEKDAY_LABELS = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek"];

function getIsoWeekNumber(dateInput: string) {
  const date = new Date(dateInput);
  const utcDate = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  const day = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil(
    ((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
}

function addDaysToIsoDate(isoDate: string, days: number) {
  const baseDate = new Date(`${isoDate}T00:00:00Z`);
  baseDate.setUTCDate(baseDate.getUTCDate() + days);
  return baseDate.toISOString().slice(0, 10);
}

function getEntryDateKey(dateInput: string) {
  return dateInput.slice(0, 10);
}

export default function DashboardPage() {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [monthStart, setMonthStart] = useState<string | null>(null);
  const [monthEnd, setMonthEnd] = useState<string | null>(null);
  const [totalHours, setTotalHours] = useState<number>(0);
  const [weeklySummary, setWeeklySummary] = useState<DailySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  async function loadEntries(showLoading = true) {
    if (showLoading) {
      setIsLoading(true);
    }

    setLoadError(null);

    try {
      const response = await sanctumJsonGet("/api/time-entries");

      if (!response.ok) {
        setLoadError("Nem sikerült betölteni az időpontokat.");
        return;
      }

      const data = (await response
        .json()
        .catch(() => null)) as TimeEntriesResponse | null;

      if (!data || !Array.isArray(data.entries)) {
        setLoadError("Váratlan válasz formátum érkezett.");
        return;
      }

      setEntries(data.entries);
      setMonthStart(data.month_start ?? null);
      setMonthEnd(data.month_end ?? null);
      setTotalHours(Number(data.total_hours ?? 0));
      setWeeklySummary(
        Array.isArray(data.weekly_summary) ? data.weekly_summary : [],
      );
    } catch {
      setLoadError("Hálózati hiba történt az időpontok betöltésekor.");
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  }

  useEffect(() => {
    loadEntries();
  }, []);

  return (
    <HomeLayout>
      <div className="w-full py-2 items-start">
        <div className="flex justify-end">
          <NewTimeEntryDialog onCreated={() => loadEntries(false)} />
        </div>

        <Card className="mt-6 overflow-hidden">
          <CardContent className="p-0">
            {isLoading ? (
              <p className="p-6 text-sm text-zinc-600 dark:text-zinc-300">
                Betöltés...
              </p>
            ) : loadError ? (
              <p className="p-6 text-sm text-red-600 dark:text-red-400">
                {loadError}
              </p>
            ) : weeklySummary.length === 0 && entries.length === 0 ? (
              <p className="p-6 text-sm text-zinc-600 dark:text-zinc-300">
                Még nincs megjeleníthető időpont.
              </p>
            ) : (
              <div className="w-full overflow-x-auto">
                <div className="min-w-[980px]">
                  <div className="grid grid-cols-7 rounded-t-md bg-zinc-200/80 text-base text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {WEEKDAY_LABELS.map((label) => (
                      <div key={label} className="px-8 py-4">
                        {label}
                      </div>
                    ))}
                    <div className="bg-zinc-300/50 px-8 py-4 dark:bg-zinc-700/70">
                      Összeg
                    </div>
                    <div className="bg-zinc-300/50 px-8 py-4 dark:bg-zinc-700/70">
                      Hét
                    </div>
                  </div>

                  {weeklySummary.map((week) => (
                    <div
                      key={`${week.week_start}-${week.week_end}`}
                      className="grid grid-cols-7 border-b border-zinc-200 text-base text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
                    >
                      {[1, 2, 3, 4, 5].map((weekday) => {
                        const dayIsoDate = addDaysToIsoDate(
                          week.week_start,
                          weekday - 1,
                        );
                        const dayEntries = entries.filter(
                          (entry) => getEntryDateKey(entry.date) === dayIsoDate,
                        );

                        return (
                          <div key={weekday} className="space-y-4 px-8 py-6">
                            {dayEntries.length > 0 ? (
                              dayEntries.map((entry) => (
                                <div key={entry.id} className="leading-6">
                                  <p className="text-base">{entry.hours} óra</p>
                                  {entry.description ? (
                                    <div className="text-sm text-zinc-500 dark:text-zinc-400">
                                      {entry.description}
                                    </div>
                                  ) : null}
                                </div>
                              ))
                            ) : (
                              <div className="text-zinc-400 dark:text-zinc-500">
                                -
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <div className="bg-zinc-100 text-base px-8 py-6 font-semibold dark:bg-zinc-900/50">
                        {week.total_hours}
                      </div>
                      <div className="bg-zinc-100 text-base px-8 py-6 font-semibold dark:bg-zinc-900/50">
                        {getIsoWeekNumber(week.week_start)}
                      </div>
                    </div>
                  ))}

                  {monthStart && monthEnd ? (
                    <div className="px-8 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                      {monthStart} - {monthEnd} • Összes óra: {totalHours}
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HomeLayout>
  );
}
