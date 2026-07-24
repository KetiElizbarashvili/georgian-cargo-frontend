import useRequest from "../../hooks/useRequest";
import { GetItemRequest, updateItemRequest } from "../../routes/GetRoutesRequest";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import { RouteEditForm2 } from "./RouteEditForm2";
import { normalizeRoutePayload } from "./normalizeRoutePolicies";

export const emptyPolicy = {
  "id": "",
  "weight_bounds": {
    "lowerBound": 0,
    "upperBound": 0
  },
  "parcel_type": "PARCEL",
  "collection_option": "HOME",
  "packaging_price": 0,
  "customer_type": "INDIVIDUAL",
  "freight": {
    "rate": 6,
    "min": 0,
    "cap": 5000,
    "fixed": false
  },
  "delivery": {
    "rate": 6,
    "min": 0,
    "cap": 5000,
    "fixed": false
  }
};
const defaultRoute = {
  "source": "",
  "destination": "",
  "policies": [emptyPolicy]
};
export function PoliciesEditDialog({ route, show, onHide }) {
  const [fetchRoute,] = useRequest(GetItemRequest);
  const [updateRoute,] = useRequest(updateItemRequest);
  const [actionsLoading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [routeItem, setRouteItem] = useState(defaultRoute);
  const toastOptions = {
    position: toast.POSITION.TOP_RIGHT,
    autoClose: 5000,
    closeOnClick: true,
    pauseOnHover: true,
  };
  useEffect(() => {
    if (route) {
      const routes = route.split('-');
      setLoading(true);
      setRouteItem(defaultRoute);
      fetchRoute({ source: routes[0], destination: routes[1] }).then(({ data }) => {
        setRouteItem(data.route);
      }).catch((e) => {
        const status = e?.response?.status;
        if (status === 403) {
          toast.error("Your account cannot edit route pricing. Ask an admin to enable EDIT_ROUTES.", toastOptions);
        } else if (status === 404) {
          toast.error("Route pricing not found. Check that this route exists.", toastOptions);
        } else {
          toast.error("Could not load route pricing", toastOptions);
        }
      }).finally(() => {
        setLoading(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  const saveRoute = (routeData) => {
    if (!routeData.source || !routeData.destination) {
      toast.error("Route not loaded. Close this dialog and open it again.", toastOptions);
      return;
    }
    if (!routeData.policies?.length) {
      toast.error("Add at least one pricing row before saving.", toastOptions);
      return;
    }
    setSaving(true);
    updateRoute(normalizeRoutePayload(routeData)).then(({ data }) => {
      if (data.message === "success") {
        onHide();
        toast.success("Saved!", toastOptions);
      } else {
        toast.error(data.message || "Failed to save pricing", toastOptions);
      }
    }).catch((e) => {
      const status = e?.response?.status;
      const errors = e?.response?.data?.data?.errors;
      if (status === 403) {
        toast.error("Your account cannot save route pricing. Ask an admin to enable EDIT_ROUTES.", toastOptions);
      } else if (Array.isArray(errors) && errors.length > 0) {
        toast.error(errors.join(', '), toastOptions);
      } else {
        toast.error(e?.response?.data?.message || "Failed to save pricing", toastOptions);
      }
    }).finally(() => {
      setSaving(false);
    });
  };

  return (
    <Modal
      size="xl"
      dialogClassName="w-90 mw-100"
      show={show}
      onHide={onHide}
      aria-labelledby="edit-policies-title"
    >
      <Modal.Header closeButton>
        <Modal.Title id="edit-policies-title">Edit Route {routeItem.source} -> {routeItem.destination} Policies</Modal.Title>
      </Modal.Header>
      <RouteEditForm2
        saveRoute={saveRoute}
        actionsLoading={actionsLoading || saving}
        route={routeItem}
        routeItem={routeItem}
        setRouteItem={setRouteItem}
        onHide={onHide}
      />
    </Modal>
  );
}
