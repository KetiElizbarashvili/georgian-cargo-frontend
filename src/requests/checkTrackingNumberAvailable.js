export default function checkTrackingNumberAvailable(axios, data) {
  return axios.post("/cargo/tracking-number/check", data);
}
