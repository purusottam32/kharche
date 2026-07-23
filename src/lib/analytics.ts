/**
 * Typed analytics facade for the PRD Phase-5 events.
 *
 * The MVP is fully offline; no vendor SDK ships in the binary. To wire up
 * PostHog in v1.1, initialise `posthog-react-native` inside `track` using
 * process.env.EXPO_PUBLIC_POSTHOG_API_KEY — callers never change. No PII is
 * ever attached to events (PRD §6.1: "no PII required").
 */

type AnalyticsEvent =
  | { name: 'expense_add'; props: { category: string; amount: number } }
  | { name: 'lending_add'; props: { type: 'given' | 'taken'; amount: number } }
  | { name: 'settle'; props: { type: 'given' | 'taken' } }
  | { name: 'notification_open'; props?: undefined };

const POSTHOG_KEY = process.env.EXPO_PUBLIC_POSTHOG_API_KEY;

export function track(event: AnalyticsEvent): void {
  if (!POSTHOG_KEY) return; // Analytics disabled — offline MVP default.
  // v1.1 integration point: forward `event.name` + `event.props` to PostHog.
}
