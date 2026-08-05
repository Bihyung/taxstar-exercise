"use client";

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Invoice } from '@/types';

const invoiceStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'overdue']),
});

type InvoiceStatusFormData = z.infer<typeof invoiceStatusSchema>;

export default function EntityInvoicesPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  
  // Get entity ID from route params
  const entityId = params.id;
  
  // Form for status update
  const { 
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<InvoiceStatusFormData>({
    resolver: zodResolver(invoiceStatusSchema)
  });

// Fetch invoices
  const { data: invoices, isLoading: isInvoicesLoading } = useQuery({
    queryKey: ['invoices', entityId, statusFilter],
    queryFn: () => apiClient.getInvoices(entityId, statusFilter),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update invoice status mutation
  const updateInvoiceStatusMutation = useMutation({
    mutationFn: ({ invoiceId, status }: { invoiceId: string; status: string }) => 
      apiClient.updateInvoiceStatus(invoiceId, status),
    onSuccess: () => {
      // Invalidate and refetch invoices
      queryClient.invalidateQueries({ queryKey: ['invoices', entityId, statusFilter] });
      toast.success('Invoice status updated successfully!');
      reset();
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update invoice status');
    }
  });

  // Handle status update
  const handleStatusUpdate = async (invoiceId: string, newStatus: string) => {
    try {
      await updateInvoiceStatusMutation.mutateAsync({ invoiceId, status: newStatus });
    } catch (error) {
      console.error('Error updating invoice status:', error);
    }
  };

  // Handle filter change
  const handleFilterChange = (status: string) => {
    setStatusFilter(status);
    router.push(`/entities/${entityId}/invoices?status=${status}`);
  };

  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

// Filter invoices based on status
  const filteredInvoices = statusFilter 
    ? invoices?.invoices.filter((invoice: Invoice) => invoice.status === statusFilter)
    : invoices?.invoices;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Entity Invoices</h1>
            <p className="mt-1 text-sm text-gray-500">Manage invoices for this entity</p>
          </div>
          
          <div className="px-4 py-5 sm:p-6">
            {/* Status Filter */}
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-3">Filter by Status</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleFilterChange('')}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    statusFilter === '' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => handleFilterChange('pending')}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    statusFilter === 'pending' 
                      ? 'bg-yellow-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Pending
                </button>
                <button
                  onClick={() => handleFilterChange('paid')}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    statusFilter === 'paid' 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Paid
                </button>
                <button
                  onClick={() => handleFilterChange('overdue')}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    statusFilter === 'overdue' 
                      ? 'bg-red-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Overdue
                </button>
              </div>
            </div>

            {/* Invoice List */}
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-3">Invoices</h2>
              
              {isInvoicesLoading ? (
                <div className="mt-4">
                  <div className="animate-pulse flex space-x-4">
                    <div className="flex-1 space-y-4 py-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Invoice Number
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Created At
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
{filteredInvoices && filteredInvoices.length > 0 ? (
                        filteredInvoices.map((invoice: Invoice) => (
                          <tr key={invoice.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {invoice.invoice_number}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              ${invoice.amount.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                invoice.status === 'paid' 
                                  ? 'bg-green-100 text-green-800' 
                                  : invoice.status === 'overdue'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(invoice.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              {invoice.status !== 'paid' && (
                                <button
                                  onClick={() => handleStatusUpdate(invoice.id, 'paid')}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  Mark as Paid
                                </button>
                              )}
                              {invoice.status === 'paid' && (
                                <span className="text-gray-500">Paid</span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                            No invoices found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Create Invoice Button */}
            <div className="mt-6">
              <button
                onClick={() => router.push(`/entities/${entityId}/invoices/create`)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Create New Invoice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}