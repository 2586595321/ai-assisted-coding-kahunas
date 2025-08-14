'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui/badge';
import { Calendar, CreditCard, Users, Zap, AlertCircle, CheckCircle, Clock, DollarSign, TrendingUp, RefreshCw, Star } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import ModernSidebar from '@/components/ui/modern-sidebar';

// Simple toast implementation
const useToast = () => {
  return {
    toast: ({ title, description, variant }: { title: string; description: string; variant?: string }) => {
      console.log(`${title}: ${description}`);
      if (variant === 'destructive') {
        console.error(`${title}: ${description}`);
      }
    }
  };
};

const getStatusColor = (status: string) => {
  switch (status?.toUpperCase()) {
    case 'ACTIVE':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'TRIAL':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'PAST_DUE':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'CANCELED':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusIcon = (status: string) => {
  switch (status?.toUpperCase()) {
    case 'ACTIVE':
      return <CheckCircle className="w-4 h-4" />;
    case 'TRIAL':
      return <Clock className="w-4 h-4" />;
    case 'PAST_DUE':
      return <AlertCircle className="w-4 h-4" />;
    case 'CANCELED':
      return <AlertCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

export default function CoachBillingPage() {
  const { data: session } = useSession();
  const { subscription, isLoading, refreshSubscription } = useSubscription();
  const { toast } = useToast();
  const [openingPortal, setOpeningPortal] = useState(false);

  const handleOpenBillingPortal = async () => {
    try {
      setOpeningPortal(true);
      
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const { url } = await response.json();
        if (url) {
          window.location.href = url;
        }
      } else {
        throw new Error('Failed to create billing portal session');
      }
    } catch (error) {
      console.error('Error opening billing portal:', error);
      toast({
        title: 'Error',
        description: 'Failed to open billing portal. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setOpeningPortal(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <ModernSidebar />
        <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
              <p className="text-slate-600">Loading billing information...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <ModernSidebar />
        <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-slate-900 mb-4">
              Please sign in to view your billing information
            </h1>
            <p className="text-slate-600">
              You need to be authenticated to access this page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <ModernSidebar />
      
      {/* Main Content */}
      <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">
              Coach Billing & Subscription
            </h1>
            <p className="text-xl text-slate-600">
              Manage your coaching practice subscription and billing preferences
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Current Plan Card */}
            <div className="lg:col-span-2">
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Zap className="w-6 h-6 mr-3 text-blue-500" />
                    Current Plan
                  </CardTitle>
                  <CardDescription>
                    Your active subscription details and billing information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {subscription ? (
                    <>
                      {/* Plan Info */}
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div>
                            <h3 className="font-semibold text-slate-900 mb-2">Plan Details</h3>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-slate-600">Plan Name:</span>
                                <span className="font-medium text-slate-900">{subscription.plan.name}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-600">Price:</span>
                                <span className="font-medium text-slate-900">
                                  ${(subscription.plan.priceCents / 100).toFixed(2)}/month
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-600">Max Clients:</span>
                                <span className="font-medium text-slate-900">{subscription.plan.maxClients}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <h3 className="font-semibold text-slate-900 mb-2">Subscription Status</h3>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-slate-600">Status:</span>
                                <Badge className={`${getStatusColor(subscription.status)} border`}>
                                  <span className="flex items-center">
                                    {getStatusIcon(subscription.status)}
                                    <span className="ml-1">{subscription.status}</span>
                                  </span>
                                </Badge>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-600">Current Period End:</span>
                                <span className="font-medium text-slate-900">
                                  {formatDate(subscription.currentPeriodEnd)}
                                </span>
                              </div>
                              {subscription.cancelAtPeriodEnd && (
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Renews:</span>
                                  <span className="font-medium text-red-600">No - Cancels at period end</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Button
                          onClick={handleOpenBillingPortal}
                          disabled={openingPortal}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {openingPortal ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                              Opening Portal...
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4 mr-2" />
                              Manage Billing
                            </>
                          )}
                        </Button>
                        
                        <Button
                          onClick={refreshSubscription}
                          variant="secondary"
                          className="flex-1"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Refresh
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Zap className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        No Active Subscription
                      </h3>
                      <p className="text-slate-600 mb-6">
                        You don't have an active subscription. Choose a plan to get started with your coaching practice.
                      </p>
                      <Link href="/pricing">
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                          <Star className="w-4 h-4 mr-2" />
                          View Plans
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions Sidebar */}
            <div className="space-y-6">
              {/* Billing Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-green-500" />
                    Billing Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Current Plan:</span>
                      <span className="font-medium text-slate-900">
                        {subscription?.plan.name || 'No Plan'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Next Billing:</span>
                      <span className="font-medium text-slate-900">
                        {subscription ? formatDate(subscription.currentPeriodEnd) : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Status:</span>
                      <Badge className={`${subscription ? getStatusColor(subscription.status) : 'bg-gray-100 text-gray-800 border-gray-200'} border`}>
                        {subscription?.status || 'No Subscription'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Links */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/pricing">
                    <Button variant="secondary" className="w-full justify-start">
                      <Star className="w-4 h-4 mr-2" />
                      View Plans
                    </Button>
                  </Link>
                  <Link href="/billing">
                    <Button variant="secondary" className="w-full justify-start">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Full Billing Page
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    className="w-full justify-start"
                    onClick={handleOpenBillingPortal}
                    disabled={!subscription}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Manage Subscription
                  </Button>
                </CardContent>
              </Card>

              {/* Support */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="w-5 h-5 mr-2 text-purple-500" />
                    Need Help?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 mb-3">
                    Having issues with your subscription or billing?
                  </p>
                  <Button variant="secondary" className="w-full">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Contact Support
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 