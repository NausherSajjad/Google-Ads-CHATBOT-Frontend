"use client";

import React, { useEffect, useState } from 'react';
import { getStripeProducts, StripeProduct, createStripePaymentIntent } from '@/lib/api';
import { useAuthProtection } from '../../lib/auth';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PlansPage() {
  const [plans, setPlans] = useState<StripeProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const router = useRouter();

  useAuthProtection();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await getStripeProducts();
        const subscriptionPlans = response.products.filter(
          product => product.is_subscription !== null
        );
        setPlans(subscriptionPlans);
      } catch (err) {
        setError('Failed to load subscription plans. Please try again later.');
        console.error('Error fetching plans:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const handleSubscribe = async (planName: string) => {
    setSubscribing(planName);
    setSubscribeError(null);
    try {
      const res = await createStripePaymentIntent(planName);
      if (res.payment_url) {
        window.open(res.payment_url, '_blank', 'noopener,noreferrer');
      } else {
        setSubscribeError('Could not get payment link.');
      }
    } catch (err: any) {
      setSubscribeError(err.message || 'Failed to start payment.');
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#3B82F6]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-10 bg-white/95 dark:bg-black shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
          <button
            onClick={() => router.back()}
            className="mr-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 focus:bg-gray-100 dark:focus:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="h-6 w-6 text-blue-600 dark:text-[#2e2e2e]" />
          </button>
          <h1 className="text-2xl text-gray-900 dark:text-white tracking-tight">Subscription Plans</h1>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div className="h-20" />

      {/* Plans Grid */}
      {/* <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-col justify-between h-full bg-gray-100 dark:bg-black rounded-xl shadow-xl overflow-hidden border border-gray-200 dark:border-[#2e2e2e] hover:border-blue-600 dark:hover:border-[#111111] transition-all duration-300 group"
              style={{ minHeight: 550 }}
            >
              <div className="flex-1 flex flex-col p-6 pb-0">
                <h2 className="text-2xl  text-gray-900 dark:text-white mb-2">
                  {plan.name}
                </h2>
                <div className="text-3xl text-white mb-2 flex items-end">
                  {formatPrice(plan.amount, plan.currency)}
                  <span className="text-base font-normal text-gray-500 dark:text-gray-400 ml-1 mb-1">
                    /{plan.is_subscription?.interval}
                  </span>
                </div>
               

<div className="text-gray-700 dark:text-gray-300 mb-6 min-h-[48px]">
  {plan.description?.split(/,(?=\s*[a-zA-Z])/).map((item, index, array) => {
    let text = item.trim();
    // Agar last item hai aur etc. separate hai, to merge kar do
    if (index === array.length - 2 && array[index + 1]?.trim() === 'etc.') {
      text += ', etc.';
    }
    // Agar ye item sirf 'etc.' hai, to skip kar do
    if (text === 'etc.') {
      return null;
    }
    return (
      <div key={index} className="mb-3 flex items-start">
        <span className="mr-3 text-[#2e2e2e]">•</span>
        <span>{text}</span>
      </div>
    );
  })}
</div>
                <div className="flex-1" />
              </div>
              <div className="px-6 pb-6 flex flex-col">
                <button
                  className={`w-full bg-blue-600 dark:bg-[#2e2e2e] hover:bg-blue-700 dark:hover:bg-[#2e2e2e]/30 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md mt-auto flex items-center justify-center ${subscribing === plan.name ? 'opacity-70 cursor-wait' : ''}`}
                  onClick={() => handleSubscribe(plan.name)}
                  disabled={subscribing === plan.name}
                >
                  {subscribing === plan.name ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-2" /> Processing...
                    </>
                  ) : (
                    'Subscribe Now'
                  )}
                </button>
                {subscribeError && subscribing === plan.name && (
                  <div className="text-red-500 dark:text-red-400 text-sm mt-2 text-center">{subscribeError}</div>
                )}
              </div>
              {plan.is_subscription && (
                <div className="bg-gray-50 dark:bg-[#111111] px-6 py-4 border-t border-gray-200 dark:border-[#2e2e2e] flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Billing Cycle</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {plan.is_subscription.interval_count} {plan.is_subscription.interval}
                      {plan.is_subscription.interval_count > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>Usage Type</span>
                    <span className="font-medium text-gray-900 dark:text-white capitalize">
                      {plan.is_subscription.usage_type}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div> */}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {plans.map((plan) => (
      <div
        key={plan.id}
        className="flex flex-col justify-between h-full bg-gray-100 dark:bg-black rounded-xl shadow-xl overflow-hidden border border-gray-200 dark:border-[#2e2e2e] hover:border-blue-600 dark:hover:border-[#111111] transition-all duration-300 group"
        style={{ minHeight: 550 }}
      >
        <div className="flex-1 flex flex-col p-8 pt-10 pb-0">
          <h2 className="text-2xl font-bold text-black dark:text-white mb-4">
            {plan.name}
          </h2>

          <div className="text-4xl font-semibold text-black mb-4 flex items-end">
            {formatPrice(plan.amount, plan.currency)}
            <span className="text-base font-normal text-gray-500 dark:text-gray-400 ml-1 mb-1">
              /{plan.is_subscription?.interval}
            </span>
          </div>

          <div className="text-gray-700 dark:text-gray-300 mb-6 pl-1 space-y-2">
            {plan.description?.split(/,(?=\s*[a-zA-Z])/).map((item, index, array) => {
              let text = item.trim();
              if (index === array.length - 2 && array[index + 1]?.trim() === 'etc.') {
                text += ', etc.';
              }
              if (text === 'etc.') {
                return null;
              }
              return (
                <div key={index} className="flex items-start gap-2">
                  <span className="text-[#2e2e2e] dark:text-white">•</span>
                  <span>{text}</span>
                </div>
              );
            })}
          </div>

          <div className="flex-1" />
        </div>

        <div className="px-6 pb-6 flex flex-col">
          <button
            className={`w-full bg-blue-600 dark:bg-[#2e2e2e] hover:bg-blue-700 dark:hover:bg-[#2e2e2e]/30 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md mt-auto flex items-center justify-center ${subscribing === plan.name ? 'opacity-70 cursor-wait' : ''}`}
            onClick={() => handleSubscribe(plan.name)}
            disabled={subscribing === plan.name}
          >
            {subscribing === plan.name ? (
              <>
                <Loader2 className="animate-spin h-5 w-5 mr-2" /> Processing...
              </>
            ) : (
              'Subscribe Now'
            )}
          </button>
          {subscribeError && subscribing === plan.name && (
            <div className="text-red-500 dark:text-red-400 text-sm mt-2 text-center">
              {subscribeError}
            </div>
          )}
        </div>

        {plan.is_subscription && (
          <div className="bg-gray-50 dark:bg-[#111111] px-6 py-4 border-t border-gray-200 dark:border-[#2e2e2e] flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>Billing Cycle</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {plan.is_subscription.interval_count} {plan.is_subscription.interval}
                {plan.is_subscription.interval_count > 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>Usage Type</span>
              <span className="font-medium text-gray-900 dark:text-white capitalize">
                {plan.is_subscription.usage_type}
              </span>
            </div>
          </div>
        )}
      </div>
    ))}
  </div>
</div>

    </div>
  );
} 