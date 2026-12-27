import api from "./api";

export const chatService = {
  async getMessages(matchId, limit = 50) {
    const response = await api.get(`/matches/${matchId}/chat`, {
      params: { limit },
    });

    return response.data.messages;
  },

  async sendMessage(matchId, text) {
    const response = await api.post(`/matches/${matchId}/chat`, { text });

    return response.data;
  },
};
