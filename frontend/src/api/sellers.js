import api from '@/lib/api';

export const getSellers = async (params) => {
  return api.get('/sellers', { params });
};

export const getSeller = async (id) => {
  return api.get(`/sellers/${id}`);
};
