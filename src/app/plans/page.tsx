"use client";

import React, { useEffect, useState } from 'react';
import { getStripeProducts, StripeProduct, createStripePaymentIntent } from '@/lib/api';
import { useAuthProtection } from '@/lib/auth';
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
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-10 bg-[#0A0A0A]/95 shadow-lg border-b border-[#1A1A1A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
          <button
            onClick={() => router.back()}
            className="mr-4 p-2 rounded-full hover:bg-[#1A1A1A] focus:bg-[#1A1A1A] transition-colors"
          >
            <ArrowLeft className="h-6 w-6 text-[#3B82F6]" />
          </button>
          <h1 className="text-2xl font-bold text-white tracking-tight">Subscription Plans</h1>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div className="h-20" />

      {/* Plans Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-col justify-between h-full bg-[#1A1A1A] rounded-xl shadow-xl overflow-hidden border border-[#2A2A2A] hover:border-[#3B82F6] transition-all duration-300 group"
              style={{ minHeight: 420 }}
            >
              <div className="flex-1 flex flex-col p-6 pb-0">
                <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-[#3B82F6] transition-colors">
                  {plan.name}
                </h2>
                <div className="text-3xl font-extrabold text-[#3B82F6] mb-2 flex items-end">
                  {formatPrice(plan.amount, plan.currency)}
                  <span className="text-base font-normal text-gray-400 ml-1 mb-1">
                    /{plan.is_subscription?.interval}
                  </span>
                </div>
                <p className="text-gray-300 mb-6 min-h-[48px]">
                  {plan.description}
                </p>
                <div className="flex-1" />
              </div>
              <div className="px-6 pb-6 flex flex-col">
                <button
                  className={`w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md mt-auto flex items-center justify-center ${subscribing === plan.name ? 'opacity-70 cursor-wait' : ''}`}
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
                  <div className="text-red-400 text-sm mt-2 text-center">{subscribeError}</div>
                )}
              </div>
              {plan.is_subscription && (
                <div className="bg-[#0A0A0A]/80 px-6 py-4 border-t border-[#2A2A2A] flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <span>Billing Cycle</span>
                    <span className="font-medium text-white">
                      {plan.is_subscription.interval_count} {plan.is_subscription.interval}
                      {plan.is_subscription.interval_count > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <span>Usage Type</span>
                    <span className="font-medium text-white capitalize">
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