import api from "./api";

export const matchService = {
  async getMatches() {
    const response = await api.get("/matches");
    return response.data;
  },

  async getBalls(matchId, since = 0) {
    const response = await api.get(`/matches/${matchId}/balls`, {
      params: { since },
    });

    return response.data.balls;
  },

  async simulateBall(matchId) {
    const response = await api.post(`/matches/${matchId}/simulate`);

    return response.data;
  },
};
