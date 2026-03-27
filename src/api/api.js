import axios from "axios";

const api = axios.create({
  baseURL: "https://api.team3nas.online",
});

export default api;
