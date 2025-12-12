const API_BASE_URL = 'https://your-api.com/api'; // Replace with your API

export const getCandidates = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/candidates`);
    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error('Failed to fetch candidates');
  }
};

export const submitVote = async (candidateId: number) => {
  try {
    const response = await fetch(`${API_BASE_URL}/votes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId }),
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: 'Failed to submit vote' };
  }
};
