import api from '@/lib/api';

export const getRegions = async () => {
  return api.get('/reference/regions');
};
