import { useQuery } from '@tanstack/react-query';
import { getRegions } from '@/api/reference';

export const useRegions = () => {
  return useQuery({
    queryKey: ['regions'],
    queryFn: getRegions,
    staleTime: 1000 * 60 * 60, // 1 hour - regions don't change often
  });
};
