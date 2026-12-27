import api from "./api";

export const predictionService = {
  async submitPrediction(matchId, data) {
    const response = await api.post(`/matches/${matchId}/predictions`, data);

    return response.data;
  },

  async getLeaderboard(matchId) {
    const response = await api.get(`/matches/${matchId}/leaderboard`);

    return response.data.leaderboard;
  },
};
