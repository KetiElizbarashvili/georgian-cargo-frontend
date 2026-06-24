import React from "react";
import { useBookingRoutes } from "./useBookingRoutes";
import { BookingRouteBarView } from "./BookingRouteBarView";

const BookingRouteBar = (props) => {
  const booking = useBookingRoutes();
  return <BookingRouteBarView booking={booking} {...props} />;
};

export default BookingRouteBar;
