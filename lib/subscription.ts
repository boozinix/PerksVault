/**
 * subscription.ts
 * Client-side subscription state helpers.
 */

import { supabase } from './supabase';

export type SubscriptionPlan = 'free' | 'pro';

export type SubscriptionState = {
  plan: SubscriptionPlan;
  status: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: string | null;
};

const FREE_STATE: SubscriptionState = {
  plan: 'free',
  status: 'active',
  cancelAtPeriodEnd: false,
  currentPeriodEnd: null,
};

export async function getSubscription(): Promise<SubscriptionState> {
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return FREE_STATE;

  const { data } = await supabase
    .from('subscriptions')
    .select('plan, status, cancel_at_period_end, current_period_end')
    .eq('user_id', user.id)
    .single();

  if (!data) return FREE_STATE;

  return {
    plan: (data.plan as SubscriptionPlan) ?? 'free',
    status: data.status ?? 'active',
    cancelAtPeriodEnd: data.cancel_at_period_end ?? false,
    currentPeriodEnd: data.current_period_end ?? null,
  };
}

export async function isPro(): Promise<boolean> {
  // Billing not yet active — everyone gets Pro access until Stripe is wired up
  return true;
}

/** Free plan: max 3 cards. Pro: unlimited. */
export const FREE_CARD_LIMIT = 3;

export async function canAddCard(): Promise<boolean> {
  const pro = await isPro();
  if (pro) return true;

  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return false;

  const { count } = await supabase
    .from('user_cards')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id);

  return (count ?? 0) < FREE_CARD_LIMIT;
}

/**
 * Open the Stripe Checkout session.
 * Returns the checkout URL or null on error.
 */
export async function createCheckoutSession(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  const { data, error } = await supabase.functions.invoke('create-checkout', {
    headers: { Authorization: `Bearer ${session.access_token}` },
  });

  if (error || !data?.url) return null;
  return data.url as string;
}
