"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { EntityFormData } from '@/types';

const entitySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  trn: z.string().min(1, 'TRN is required'),
  address: z.string().min(1, 'Address is required'),
});

type EntityFormData = z.infer<typeof entitySchema>;

export default function EntitiesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  
  const { 
    register, 
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<EntityFormData>({
    resolver: zodResolver(entitySchema)
  });

  // Fetch entities
  const { data: entities, isLoading: isEntitiesLoading } = useQuery({
    queryKey: ['entities'],
    queryFn: apiClient.getEntities,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create entity mutation
  const createEntityMutation = useMutation({
    mutationFn: apiClient.createEntity,
    onSuccess: () => {
      // Invalidate and refetch entities
      queryClient.invalidateQueries({ queryKey: ['entities'] });
      toast.success('Entity created successfully!');
      reset();
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create entity');
    }
  });

  const onSubmit = async (data: EntityFormData) => {
    setIsLoading(true);
    
    try {
      await createEntityMutation.mutateAsync(data);
    } catch (error) {
      console.error('Error creating entity:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Entities</h1>
            <p className="mt-1 text-sm text-gray-500">Manage your company entities and their tax registration numbers</p>
          </div>
          
          <div className="px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
              <div className="sm:col-span-6">
                <h2 className="text-lg font-medium text-gray-900">Create New Entity</h2>
                <p className="mt-1 text-sm text-gray-500">Add a new company entity to the system</p>
                
                <form className="mt-4 space-y-4" onSubmit={handleSubmit(onSubmit)}>
                  <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                    <div className="sm:col-span-3">
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Entity Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        {...register('name')}
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                      )}
                    </div>
                    
                    <div className="sm:col-span-3">
                      <label htmlFor="trn" className="block text-sm font-medium text-gray-700">
                        Tax Registration Number
                      </label>
                      <input
                        type="text"
                        id="trn"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        {...register('trn')}
                      />
                      {errors.trn && (
                        <p className="mt-1 text-sm text-red-600">{errors.trn.message}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isLoading || createEntityMutation.isLoading}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                      {isLoading || createEntityMutation.isLoading ? 'Creating...' : 'Create Entity'}
                    </button>
                  </div>
                </form>
              </div>
              
              <div className="sm:col-span-6">
                <h2 className="text-lg font-medium text-gray-900">Existing Entities</h2>
                <p className="mt-1 text-sm text-gray-500">List of all company entities</p>
                
                {isEntitiesLoading ? (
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
                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Name
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            TRN
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Created At
                          </th>
                          <th scope="col" className="relative px-6 py-3">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {entities?.entities.map((entity) => (
                          <tr key={entity.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {entity.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {entity.trn}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(entity.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() => router.push(`/entities/${entity.id}/invoices`)}
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                View Invoices
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}