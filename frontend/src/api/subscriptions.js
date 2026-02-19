import { MOCK_SUBS } from '../data/mockData';

// Simulate API call
export const fetchSubscriptions = async () => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  // In a real app, this would be:
  // const response = await fetch('/api/subscriptions');
  // if (!response.ok) throw new Error('Network response was not ok');
  // return response.json();

  return MOCK_SUBS;
};
