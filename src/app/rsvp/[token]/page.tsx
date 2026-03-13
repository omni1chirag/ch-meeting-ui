'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';

// shadcn
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

type ParticipantStatus = 'INVITED' | 'ACCEPTED' | 'TENTATIVE' | 'DECLINED' | 'JOINED' | 'LEFT' | 'REMOVED';
type RsvpAction = 'ACCEPT' | 'TENTATIVE' | 'DECLINE';

type MeetingInfo = {
  meetingId: string;
  subject?: string;
  hostName?: string;
  scheduledStartTime?: string; // "09-02-2026 17:00" or ISO
  scheduledEndTime?: string;
  timezone?: string;
  replyByDate?: string;
};

type PreviewResp = {
  meetingId: string;
  participantId: string;
  currentStatus: ParticipantStatus | null;
  tokenAction: RsvpAction;
  meeting: MeetingInfo;
  message?: string;
};

type SubmitResp = {
  meetingId: string;
  participantId: string;
  status?: ParticipantStatus;
  responseAt?: string;
  message?: string;
  meeting?: MeetingInfo;
};

type Theme = 'light' | 'dark' | 'system';

function parseStartTime(input?: string): Date | null {
  if (!input) return null;

  const t1 = Date.parse(input);
  if (!Number.isNaN(t1)) return new Date(t1);

  // dd-MM-yyyy HH:mm
  const m = input.match(/^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2})$/);
  if (m) {
    const dd = Number(m[1]);
    const mm = Number(m[2]) - 1;
    const yyyy = Number(m[3]);
    const hh = Number(m[4]);
    const min = Number(m[5]);
    const d = new Date(yyyy, mm, dd, hh, min, 0, 0);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  return null;
}

function statusVariant(status: ParticipantStatus | null | undefined) {
  // shadcn Badge variants usually: default | secondary | destructive | outline
  if (status === 'ACCEPTED') return 'default';
  if (status === 'DECLINED') return 'destructive';
  if (status === 'TENTATIVE') return 'secondary';
  return 'outline';
}

export default function RsvpPage() {
  const params = useParams();
  const token = (params?.token as string) ?? '';

  const [theme, setTheme] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<PreviewResp | null>(null);
  const [submit, setSubmit] = useState<SubmitResp | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [declineReason, setDeclineReason] = useState('');

  const valid = useMemo(() => token.length > 20, [token]);

  // Persist theme
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('rsvp_theme') as Theme | null;
      if (saved === 'light' || saved === 'dark' || saved === 'system') setTheme(saved);
    } catch { }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('rsvp_theme', theme);
    } catch { }
  }, [theme]);

  // Resolve system -> light/dark and apply Tailwind dark class
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const compute = () => {
      if (theme === 'dark') return 'dark' as const;
      if (theme === 'light') return 'light' as const;
      return mq?.matches ? ('dark' as const) : ('light' as const);
    };

    const sync = () => setResolvedTheme(compute());
    sync();

    if (!mq) return;
    const handler = () => sync();
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, [theme]);

  const rootThemeClass = resolvedTheme === 'dark' ? 'dark' : '';

  async function fetchPreview(signal?: AbortSignal) {
    const res = await fetch(`/api/public/rsvp/preview?token=${encodeURIComponent(token)}`, { signal });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message ?? 'Failed to load meeting details.');
    return data as PreviewResp;
  }

  // Load preview
  useEffect(() => {
    if (!valid) {
      setLoading(false);
      setPreview(null);
      setError('This link is invalid.');
      return;
    }

    const ac = new AbortController();

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchPreview(ac.signal);
        setPreview(data);
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        setError(e?.message || 'Unable to load meeting details.');
      } finally {
        setLoading(false);
      }
    })();

    return () => ac.abort();
  }, [valid, token]);

  async function submitAction(action: RsvpAction) {
    try {
      setLoading(true);
      setError(null);

      const body: any = { token, action, confirm: true };
      if (action === 'DECLINE') body.declineReason = declineReason;

      const res = await fetch('/api/public/rsvp/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message ?? 'Failed to record response.');

      if (data?.message === 'CONFIRM_REQUIRED') {
        setError('Please confirm to record your response.');
        return;
      }

      setSubmit(data);

    } catch (e: any) {
      setError(e?.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const meeting = submit?.meeting ?? preview?.meeting;

  const startDate = parseStartTime(meeting?.scheduledStartTime);
  const isBeforeStart = startDate ? Date.now() < startDate.getTime() : true;

  const effectiveStatus: ParticipantStatus | null = useMemo(() => {
    return submit?.status ?? preview?.currentStatus ?? null;
  }, [submit, preview]);

  // Your rule:
  // ACCEPTED/DECLINED => no buttons
  // TENTATIVE => user can change response
  const isFinal = effectiveStatus === 'ACCEPTED' || effectiveStatus === 'DECLINED';
  const canEdit = (effectiveStatus === 'TENTATIVE') || (effectiveStatus === 'INVITED') || (effectiveStatus === null);

  const statusMessage = useMemo(() => {
    if (loading) return 'Loading meeting details…';
    if (error) return "We couldn't load this link.";
    if (effectiveStatus === 'TENTATIVE') return 'Your response is tentative. You can change it before the meeting starts.';
    if (submit?.message === 'RECORDED') return 'Thank you. Your response was recorded.';
    if (preview?.message === 'ALREADY_RECORDED') return 'Your response was already recorded.';
    return 'Please respond so we can plan accordingly.';
  }, [loading, error, submit, preview, effectiveStatus]);

  return (
    <div className={rootThemeClass}>
      <div
        className="min-h-screen text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0b1220]
                   [background-image:radial-gradient(1200px_500px_at_20%_0%,rgba(99,102,241,0.10),transparent_55%),radial-gradient(900px_420px_at_85%_18%,rgba(16,185,129,0.10),transparent_55%)]
                   dark:[background-image:radial-gradient(1200px_500px_at_20%_0%,rgba(99,102,241,0.14),transparent_55%),radial-gradient(900px_420px_at_85%_18%,rgba(16,185,129,0.12),transparent_55%)]
        "
      >
        <div className="mx-auto max-w-[55rem] px-4 py-7 pb-12">
          {/* Topbar
          <div className="mb-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500/95 to-emerald-500/85 shadow" />
              <div>
                <div className="text-sm text-slate-600 dark:text-slate-300">Meeting</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Attendance confirmation</div>
              </div>
            </div>
          </div> */}

          <Card className="overflow-hidden border-slate-900/10 dark:border-slate-200/15">
            <CardHeader>
              <CardTitle className="text-[22px] tracking-[-0.02em]">
                Kindly confirm your attendance
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-300">
                {statusMessage}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {error && (
                <Alert>
                  <AlertTitle>Notice</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {loading && !preview && !error && (
                <div className="flex flex-col items-center justify-center gap-3 py-8">
                  <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-900/20 dark:border-slate-200/20 border-t-slate-900 dark:border-t-slate-200" />
                  <div className="text-sm text-slate-600 dark:text-slate-300">Loading meeting details…</div>
                </div>
              )}

              {meeting && (
                <Card className="border-slate-900/10 dark:border-slate-200/15 bg-slate-900/[0.04] dark:bg-slate-200/[0.08]">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold text-slate-700 dark:text-slate-200">
                      Meeting Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-12 gap-3">
                    <Detail label="Subject" value={meeting.subject} />
                    <Detail label="Host" value={meeting.hostName} />
                    {meeting.replyByDate ? <Detail label="Kindly reply by" value={meeting.replyByDate} /> : null}
                    <Detail label="Starts" value={meeting.scheduledStartTime} />
                    <Detail label="Ends" value={meeting.scheduledEndTime} />
                    <Detail label="Timezone" value={meeting.timezone} />
                  </CardContent>
                </Card>
              )}

              {/* Status chip */}
              <div className="flex flex-wrap items-center gap-2">
                {!isBeforeStart && (
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    Meeting has started. Responses are closed.
                  </span>
                )}
              </div>

              {/* Actions */}
              {!loading && !error && preview && !isFinal && canEdit && isBeforeStart && (
                <>
                  <Separator />

                  {preview.tokenAction === 'ACCEPT' && (
                    <div className="space-y-3">
                      <p className="text-sm">
                        Please confirm your response: <strong>Yes, I will attend</strong>.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button onClick={() => submitAction('ACCEPT')} disabled={loading}>
                          Yes, I will attend
                        </Button>
                      </div>
                    </div>
                  )}

                  {preview.tokenAction === 'TENTATIVE' && (
                    <div className="space-y-3">
                      <p className="text-sm">
                        Please confirm your response: <strong>Maybe (Tentative)</strong>.
                      </p>
                      <div className="space-y-2">
                        <div className="text-sm text-slate-600 dark:text-slate-300">Reason (optional)</div>
                        <Textarea
                          value={declineReason}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDeclineReason(e.target.value)}
                          rows={4}
                          maxLength={500}
                          placeholder="tell the host why you can't attend"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button onClick={() => submitAction('TENTATIVE')} disabled={loading}>
                          Maybe (Tentative)
                        </Button>
                        <Button variant="outline" onClick={() => submitAction('ACCEPT')} disabled={loading}>
                          Yes, I will attend
                        </Button>
                        <Button variant="outline" onClick={() => submitAction('DECLINE')} disabled={loading}>
                          No, I can’t attend
                        </Button>
                      </div>
                    </div>
                  )}

                  {preview.tokenAction === 'DECLINE' && (
                    <div className="space-y-3">
                      <p className="text-sm">
                        Please confirm your response: <strong>No, I can&apos;t attend</strong>.
                      </p>

                      <div className="space-y-2">
                        <div className="text-sm text-slate-600 dark:text-slate-300">Reason (optional)</div>
                        <Textarea
                          value={declineReason}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDeclineReason(e.target.value)}
                          rows={4}
                          maxLength={500}
                          placeholder="tell the host why you can't attend"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button variant="destructive" onClick={() => submitAction('DECLINE')} disabled={loading}>
                          No, I can’t attend
                        </Button>
                        <Button variant="ghost" onClick={() => submitAction('TENTATIVE')} disabled={loading}>
                          Maybe (Tentative) instead
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Recorded view (final states) */}
              {!loading && !error && isFinal && (
                <>
                  <Separator />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 rounded-full border px-3 py-2">
                      <span className="text-xs text-slate-600 dark:text-slate-300">Recorded response</span>
                      <span className="text-sm font-semibold">{effectiveStatus ?? '-'}</span>
                    </div>

                    {preview?.message === 'ALREADY_RECORDED' ? (
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        This link was already used. Showing your saved response.
                      </div>
                    ) : null}
                  </div>

                  {canEdit && isBeforeStart && (
                    <div className="actions">
                      <div className="space-y-2">
                        <div className="text-sm text-slate-600 dark:text-slate-300">Reason (optional)</div>
                        <Textarea
                          value={declineReason}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDeclineReason(e.target.value)}
                          rows={4}
                          maxLength={500}
                          placeholder="tell the host why you can't attend"
                        />
                      </div>
                      <Button variant="destructive" onClick={() => submitAction('ACCEPT')} disabled={loading}>
                        Yes, I will attend
                      </Button>
                      <Button variant="ghost" onClick={() => submitAction('DECLINE')} disabled={loading}>
                        No, I can’t attend
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <div className="mt-4 text-center text-xs text-slate-600 dark:text-slate-300">
            If you received this link by mistake, you can safely ignore it.
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="col-span-6 max-[640px]:col-span-12 pl-10">
      <div className="text-xs text-slate-600 dark:text-slate-300">{label}</div>
      <div className="text-sm break-words">{value ?? '-'}</div>
    </div>
  );
}
