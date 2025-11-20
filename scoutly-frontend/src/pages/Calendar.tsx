import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarDays,
  PhoneCall,
  Clock8,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { jobService } from '@/services/jobService';
import type { JobCalendarEvent } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type ViewMode = 'month' | 'week' | 'day';

const COLORS = [
  { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' },
  { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200' },
  { bg: 'bg-cyan-100', text: 'text-cyan-700', border: 'border-cyan-200' },
];

const CalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const [jobFilter, setJobFilter] = useState<string>('all');
  const [candidateFilter, setCandidateFilter] = useState<string>('all');
  const [eventTypeFilter, setEventTypeFilter] = useState<'ALL' | 'AI_CALL' | 'INTERVIEW'>('ALL');
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [activeDate, setActiveDate] = useState<Date>(new Date());
  const [candidateSearch, setCandidateSearch] = useState('');

  const { data: jobsData } = useQuery({
    queryKey: ['jobs', 'calendar'],
    queryFn: () => jobService.getJobs({}, 1, 100),
  });

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['calendar-events', jobFilter, candidateFilter, eventTypeFilter],
    queryFn: () =>
      jobService.getCalendarEvents({
        jobId: jobFilter === 'all' ? undefined : jobFilter,
        candidateId: candidateFilter === 'all' ? undefined : candidateFilter,
        eventType: eventTypeFilter === 'ALL' ? undefined : eventTypeFilter,
      }),
  });

  const jobs = jobsData?.jobs ?? [];
  const events = eventsData ?? [];
  const jobColorMap = useMemo(() => {
    const map: Record<string, (typeof COLORS)[number]> = {};
    jobs.forEach((job, index) => {
      const color = COLORS[index % COLORS.length];
      if (color) {
        map[job.id] = color;
      }
    });
    return map;
  }, [jobs]);

  const uniqueCandidates = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    events.forEach((event) => {
      if (event.candidate.id) {
        map.set(event.candidate.id, {
          id: event.candidate.id,
          name: event.candidate.name,
        });
      }
    });
    return Array.from(map.values());
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) =>
      candidateSearch
        ? event.candidate.name.toLowerCase().includes(candidateSearch.toLowerCase())
        : true
    );
  }, [events, candidateSearch]);

  const stats = useMemo(() => {
    return filteredEvents.reduce(
      (acc, event) => {
        if (event.type === 'AI_CALL') acc.calls += 1;
        if (event.type === 'INTERVIEW') acc.interviews += 1;
        return acc;
      },
      { calls: 0, interviews: 0 }
    );
  }, [filteredEvents]);

  const handlePrev = () => {
    const next = new Date(activeDate);
    if (viewMode === 'month') next.setMonth(activeDate.getMonth() - 1);
    if (viewMode === 'week') next.setDate(activeDate.getDate() - 7);
    if (viewMode === 'day') next.setDate(activeDate.getDate() - 1);
    setActiveDate(next);
  };

  const handleNext = () => {
    const next = new Date(activeDate);
    if (viewMode === 'month') next.setMonth(activeDate.getMonth() + 1);
    if (viewMode === 'week') next.setDate(activeDate.getDate() + 7);
    if (viewMode === 'day') next.setDate(activeDate.getDate() + 1);
    setActiveDate(next);
  };

  const dateLabel = useMemo(() => {
    if (viewMode === 'month') {
      return activeDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    }
    if (viewMode === 'week') {
      const start = startOfWeek(activeDate);
      const end = endOfWeek(activeDate);
      return `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString(
        undefined,
        { month: 'short', day: 'numeric' }
      )}`;
    }
    return activeDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  }, [viewMode, activeDate]);

  const monthMatrix = useMemo(() => getMonthMatrix(activeDate), [activeDate]);
  const weekRange = useMemo(() => getWeekRange(activeDate), [activeDate]);
  const dayKey = formatDateKey(activeDate);

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-16 z-20">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold">Calendar</h1>
              <p className="text-sm text-muted-foreground">
                Month, week, and day snapshots covering every AI call and human interview.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => navigate('/jobs')}>
                View Jobs
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select value={viewMode} onValueChange={(value: ViewMode) => setViewMode(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Month view</SelectItem>
                <SelectItem value="week">Week view</SelectItem>
                <SelectItem value="day">Day view</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" onClick={handlePrev}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleNext}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="text-sm font-semibold">{dateLabel}</div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <Select value={jobFilter} onValueChange={setJobFilter}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Filter by job" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All jobs</SelectItem>
                {jobs.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={candidateFilter} onValueChange={setCandidateFilter}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder="Filter by candidate" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All candidates</SelectItem>
                {uniqueCandidates.map((candidate) => (
                  <SelectItem key={candidate.id} value={candidate.id}>
                    {candidate.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={eventTypeFilter} onValueChange={(value: 'ALL' | 'AI_CALL' | 'INTERVIEW') => setEventTypeFilter(value)}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All event types</SelectItem>
                <SelectItem value="AI_CALL">AI Calls</SelectItem>
                <SelectItem value="INTERVIEW">Interviews</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex-1 min-w-[200px] flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Input
                value={candidateSearch}
                onChange={(event) => setCandidateSearch(event.target.value)}
                placeholder="Search candidate"
                className="h-9"
              />
            </div>
          </div>

          {!!jobs.length && (
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {jobs.map((job) => {
                const color = jobColorMap[job.id] ?? COLORS[0]!;
                return (
                  <span key={job.id} className="flex items-center gap-1">
                    <span className={cn('h-2 w-2 rounded-full border', color.bg, color.border)} />
                    {job.title}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SummaryCard label="AI Calls" value={stats.calls} icon={<PhoneCall className="h-4 w-4" />} />
          <SummaryCard label="Interviews" value={stats.interviews} icon={<CalendarDays className="h-4 w-4" />} />
          <SummaryCard label="Total Events" value={filteredEvents.length} icon={<Clock8 className="h-4 w-4" />} />
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="font-medium">No events match your filters</p>
            <p className="text-sm text-muted-foreground mt-2">
              Adjust your filters to see AI calls and interviews.
            </p>
          </Card>
        ) : (
          <>
            {viewMode === 'month' && (
              <MonthView
                matrix={monthMatrix}
                events={filteredEvents}
                jobColorMap={jobColorMap}
                activeDate={activeDate}
                onSelectDate={setActiveDate}
                onOpenEvent={(event) => handleOpenEvent(event, navigate)}
              />
            )}
            {viewMode === 'week' && (
              <WeekView
                weekRange={weekRange}
                events={filteredEvents}
                jobColorMap={jobColorMap}
                onSelectDate={setActiveDate}
                onOpenEvent={(event) => handleOpenEvent(event, navigate)}
              />
            )}
            {viewMode === 'day' && dayKey && (
              <DayView
                dateKey={dayKey}
                date={activeDate}
                events={filteredEvents}
                jobColorMap={jobColorMap}
                onOpenEvent={(event) => handleOpenEvent(event, navigate)}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};

const SummaryCard = ({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) => (
  <Card className="p-4 flex items-center justify-between">
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
    <div className="p-2 rounded-full bg-primary/10 text-primary">{icon}</div>
  </Card>
);

const MonthView = ({
  matrix,
  events,
  jobColorMap,
  activeDate,
  onSelectDate,
  onOpenEvent,
}: {
  matrix: Date[][];
  events: JobCalendarEvent[];
  jobColorMap: Record<string, (typeof COLORS)[number]>;
  activeDate: Date;
  onSelectDate: (date: Date) => void;
  onOpenEvent: (event: JobCalendarEvent) => void;
}) => {
  const eventsByDate = useMemo(() => groupEventsByDate(events), [events]);
  const currentMonth = activeDate.getMonth();

  return (
    <div className="border rounded-2xl overflow-hidden">
      <div className="grid grid-cols-7 text-xs font-semibold text-muted-foreground bg-muted px-4 py-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px bg-muted/50 p-2">
        {matrix.flat().map((date) => {
          const key = formatDateKey(date);
          const eventsForDay = key ? eventsByDate[key] : undefined;
          const dayEvents = Array.isArray(eventsForDay) ? eventsForDay : [];
          const isCurrentMonth = date.getMonth() === currentMonth;
          return (
            <button
              key={key}
              className={cn(
                'bg-card min-h-[110px] rounded-xl p-2 text-left flex flex-col gap-1 transition-colors',
                !isCurrentMonth && 'opacity-40'
              )}
              onClick={() => onSelectDate(date)}
            >
              <span className="text-xs font-semibold">{date.getDate()}</span>
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event: JobCalendarEvent) => {
                  const color = jobColorMap[event.jobId] ?? COLORS[0]!;
                  return (
                    <div
                      key={event.id}
                      className={cn(
                        'text-[11px] truncate px-2 py-1 rounded-lg border cursor-pointer',
                        color.bg,
                        color.border,
                        color.text
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenEvent(event);
                      }}
                    >
                      {event.type === 'AI_CALL' ? 'AI Call' : 'Interview'} · {event.candidate.name}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <p className="text-[11px] text-muted-foreground">
                    +{dayEvents.length - 3} more
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const WeekView = ({
  weekRange,
  events,
  jobColorMap,
  onSelectDate,
  onOpenEvent,
}: {
  weekRange: Date[];
  events: JobCalendarEvent[];
  jobColorMap: Record<string, (typeof COLORS)[number]>;
  onSelectDate: (date: Date) => void;
  onOpenEvent: (event: JobCalendarEvent) => void;
}) => {
  const eventsByDate = useMemo(() => groupEventsByDate(events), [events]);
  return (
    <Card className="p-4">
      <div className="grid md:grid-cols-7 gap-3">
        {weekRange.map((date) => {
          const key = formatDateKey(date);
          const dayEvents = (key && eventsByDate[key]) ?? [];
          const eventsArray = Array.isArray(dayEvents) ? dayEvents : [];
          return (
            <div key={key} className="flex flex-col gap-2">
              <button onClick={() => onSelectDate(date)} className="text-left">
                <p className="text-xs text-muted-foreground">
                  {date.toLocaleDateString(undefined, { weekday: 'short' })}
                </p>
                <p className="text-lg font-semibold">{date.getDate()}</p>
              </button>
              <div className="space-y-2">
                {eventsArray.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground">No events</p>
                ) : (
                  eventsArray.slice(0, 4).map((event: JobCalendarEvent) => {
                    const color = jobColorMap[event.jobId] ?? COLORS[0]!;
                    return (
                      <button
                        key={event.id}
                        className={cn(
                          'w-full text-left text-[12px] px-2 py-1 rounded-lg border',
                          color.bg,
                          color.border,
                          color.text
                        )}
                        onClick={() => onOpenEvent(event)}
                      >
                        {event.type === 'AI_CALL' ? 'AI Call' : 'Interview'}
                        <br />
                        <span className="text-[11px] text-muted-foreground">{event.candidate.name}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const DayView = ({
  dateKey,
  date,
  events,
  jobColorMap,
  onOpenEvent,
}: {
  dateKey: string;
  date: Date;
  events: JobCalendarEvent[];
  jobColorMap: Record<string, (typeof COLORS)[number]>;
  onOpenEvent: (event: JobCalendarEvent) => void;
}) => {
  const eventsByDate = groupEventsByDate(events);
  const dayEvents = eventsByDate[dateKey] ?? [];
  return (
    <Card className="p-4 space-y-3">
      <div>
        <p className="text-sm text-muted-foreground">
          {date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <p className="text-2xl font-semibold">{dayEvents.length} events</p>
      </div>
      <div className="space-y-3">
        {dayEvents.map((event) => {
          const color = jobColorMap[event.jobId] ?? COLORS[0]!;
          return (
            <div
              key={event.id}
              className={cn('flex flex-wrap items-center justify-between gap-4 border rounded-lg p-3', color.border)}
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={event.type === 'AI_CALL' ? 'secondary' : 'default'}>
                    {event.type === 'AI_CALL' ? 'AI Call' : 'Interview'}
                  </Badge>
                  <p className="text-sm font-semibold">{event.candidate.name}</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(event.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ·{' '}
                  {event.jobTitle || 'Job'}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => onOpenEvent(event)}>
                Open Job
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const handleOpenEvent = (event: JobCalendarEvent, navigateFn: ReturnType<typeof useNavigate>) => {
  const focusStep = event.type === 'AI_CALL' ? 'AI_CALLS' : 'INTERVIEWS';
  navigateFn(`/jobs/${event.jobId}`, {
    state: { focusStep, highlightId: event.id },
  });
};

const formatDateKey = (date: Date) => date.toISOString().split('T')[0];

const groupEventsByDate = (events: JobCalendarEvent[]) =>
  events.reduce<Record<string, JobCalendarEvent[]>>((acc, event) => {
    const key = formatDateKey(new Date(event.scheduledAt));
    if (key) {
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key]!.push(event);
    }
    return acc;
  }, {});

const getMonthMatrix = (date: Date) => {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const start = new Date(firstDay);
  start.setDate(firstDay.getDate() - firstDay.getDay());
  const matrix: Date[][] = [];
  for (let week = 0; week < 6; week++) {
    const row: Date[] = [];
    for (let day = 0; day < 7; day++) {
      const cell = new Date(start);
      cell.setDate(start.getDate() + week * 7 + day);
      row.push(cell);
    }
    matrix.push(row);
  }
  return matrix;
};

const getWeekRange = (date: Date) => {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }).map((_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
};

const startOfWeek = (date: Date) => {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  start.setHours(0, 0, 0, 0);
  return start;
};

const endOfWeek = (date: Date) => {
  const end = startOfWeek(date);
  end.setDate(end.getDate() + 6);
  return end;
};

export default CalendarPage;

