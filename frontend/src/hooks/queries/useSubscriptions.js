import { useQuery } from '@tanstack/react-query';
import { fetchSubscriptions } from '@/api/subscriptions';

export const useSubscriptions = () => {
  return useQuery({
    queryKey: ['subscriptions'],
    queryFn: fetchSubscriptions,
  });
};
