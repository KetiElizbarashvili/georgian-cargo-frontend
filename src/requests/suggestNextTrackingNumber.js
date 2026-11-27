export default function suggestNextTrackingNumber(axios, { source_country_code, destination_country_code }) {
  return axios.get("/cargo/tracking-number/suggest", {
    params: { source_country_code, destination_country_code },
  });
}
