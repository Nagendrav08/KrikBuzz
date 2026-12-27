import api from "./api";

export const askService = {
  async askQuestion(matchId, question) {
    const response = await api.post(`/matches/${matchId}/ask`, { question });

    return response.data.answer;
  },
};
