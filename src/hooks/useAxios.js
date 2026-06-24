import { useContext, useRef } from "react";
import Axios from "axios";
import { AuthContext } from "context";

export default function useAxios() {
  const { auth } = useContext(AuthContext);
  const accessToken = auth?.accessToken ?? null;
  const baseURL = process.env.REACT_APP_API;

  // Keep a stable axios instance — recreate only when accessToken changes.
  const instanceRef = useRef(null);
  const tokenRef = useRef(undefined);

  if (instanceRef.current === null || tokenRef.current !== accessToken) {
    tokenRef.current = accessToken;
    instanceRef.current = Axios.create({
      baseURL,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  return instanceRef.current;
}
