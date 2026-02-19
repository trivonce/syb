import { useQuery } from '@tanstack/react-query';
import { getSellers, getSeller } from '@/api/sellers';

export const useSellers = (regionId, districtId) => {
  return useQuery({
    queryKey: ['sellers', { regionId, districtId }],
    queryFn: () => getSellers({ regionId, districtId }),
    enabled: !!regionId, // Only fetch if regionId is present
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useSeller = (id) => {
  return useQuery({
    queryKey: ['seller', id],
    queryFn: () => getSeller(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
