import { useContext, useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import moment from "moment";
import { toast } from "react-toastify";
import { AuthContext } from "context";
import useRequest from "hooks/useRequest";
import getRoutes from "requests/getRoutes";
import getRoutePairs from "requests/getRoutePairs";
import countryListAllIsoData from "utils/CountryList";
import { history } from "components/History";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

export function useBookingRoutes() {
  const { auth } = useContext(AuthContext);
  const [cookies, setCookie] = useCookies(["originCountry", "allRoutes"]);
  const [destinationCountry, setDestinationCountry] = useState("GE");
  const [sourceCountry, setSourceCountry] = useState("UK");
  const [getRoutesData] = useRequest(getRoutes);
  const [getRoutePairsData] = useRequest(getRoutePairs);
  const [allRoutesData, setAllRoutesData] = useState("");
  const [routePairs, setRoutePairs] = useState([]);

  useEffect(() => {
    if (auth.user) {
      setSourceCountry(cookies.sourceCountry ?? cookies.originCountry ?? "UK");
    }
  }, [auth.user, cookies.originCountry, cookies.sourceCountry]);

  useEffect(() => {
    if (cookies.allRoutes === undefined || cookies.allRoutes === "undefined") {
      getRoutesData().then((r) => {
        const routes = r?.data?.routes;
        if (Array.isArray(routes) && routes.length > 0) {
          setCookie("allRoutes", JSON.stringify(routes), { path: "/", expires: moment().add(1, "days").toDate() });
          setAllRoutesData(countryListAllIsoData.filter((obj) => routes.map((a) => a.code).includes(obj.value)));
        }
      });
    } else {
      try {
        const cached = typeof cookies.allRoutes === "string" ? JSON.parse(cookies.allRoutes) : cookies.allRoutes;
        if (Array.isArray(cached)) {
          setAllRoutesData(countryListAllIsoData.filter((obj) => cached.map((a) => a.code).includes(obj.value)));
        }
      } catch (e) {
        // stale cookie
      }
    }
    getRoutePairsData().then((r) => {
      if (Array.isArray(r?.data?.pairs)) setRoutePairs(r.data.pairs);
    });
  }, []);

  // override = { from, to, weight } from the price calculator; a click event is ignored
  const redirectToBooking = (arg) => {
    const override = arg && arg.nativeEvent === undefined ? arg : null;
    if (auth?.accountType === "ADMIN") {
      toast.error("To book please log out from staff account.", toastOptions);
      return;
    }
    const from = override?.from || (auth?.isLoggedIn ? (auth?.sourceCountry?.toUpperCase() || sourceCountry) : sourceCountry);
    const to = override?.to || destinationCountry;
    const weight = parseFloat(override?.weight) > 0 ? `?weight=${parseFloat(override.weight)}` : "";
    history.push(`${history.location.pathname.replace(/\/$/, "")}/book-a-courier/${from}/${to}${weight}`);
  };

  const validDestinations = routePairs.length > 0
    ? allRoutesData.filter((c) => routePairs.some(
      (p) => p.source_country_code === sourceCountry && p.destination_country_code === c.value
    ))
    : allRoutesData;

  return {
    auth,
    sourceCountry,
    setSourceCountry,
    destinationCountry,
    setDestinationCountry,
    allRoutesData,
    routePairs,
    validDestinations,
    redirectToBooking,
  };
}
