import { useEffect, useState, useContext } from "react";
import { useRequest } from "hooks";
import clientAddress from "requests/clientAddress";
import { flagEmoji } from "../../utils/FlagEmoji";
import { Spinner } from "react-bootstrap";
import Select from "react-select";
import getRoutes from "requests/getRoutes";
import countryListAllIsoData from "utils/CountryList";
import newAddress from "requests/newAddress";
import { useForm, Controller } from "react-hook-form";
import { AuthContext } from "context";
import { toast } from "react-toastify";
import EditAddressModal from "./EditAddressModal";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const ClientAddressTable = () => {
  const [getClientAddress] = useRequest(clientAddress);
  const [addresses, setAddresses] = useState(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [getRoutesData] = useRequest(getRoutes);
  const [filteredCountryList, setFilteredCountryList] = useState([]);
  const { auth, setAuth } = useContext(AuthContext);
  const [newAddressReq] = useRequest(newAddress);
  const [showEditAddressModal, setShowEditAddressModal] = useState(false);
  const [addressIsSaving, setAddressIsSaving] = useState(false);

  const onFieldChange = (field, value) =>
    setAddresses((prev) => ({ ...prev, [field]: value }));

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    getClientAddress()
      .then((response) => {
        const dat =
          response.data.addresses[0] === undefined
            ? {
                name: auth.staff.name,
                email: auth.staff.email,
                phone: auth.staff.phone,
                address_country_code: "UK",
                address_line_1: "",
                address_line_2: "",
                address_postal_code: "",
              }
            : response.data.addresses[0];
        setAddresses(dat);
        getRoutesData().then((r) => {
          setFilteredCountryList(
            countryListAllIsoData.filter((obj) =>
              r.data?.routes.map((a) => a.code).includes(obj.value)
            )
          );
          setLoadingAddresses(false);
        });
      })
      .catch(() => toast.error("An error occurred"));
  };

  const handleSaveAddress = () => {
    setAddressIsSaving(true);
    newAddressReq(addresses)
      .then((response) => {
        if (response.data.error) {
          toast.error(response.data.message, toastOptions);
        } else {
          setAuth({ ...auth, sourceCountry: response.data.address.AddressCountryCode });
          toast.success("Address saved!", toastOptions);
          setShowEditAddressModal(false);
        }
        setAddressIsSaving(false);
      })
      .catch(() => {
        toast.error("An error occurred");
        setAddressIsSaving(false);
      });
  };

  const countryLabel = addresses?.address_country_code
    ? filteredCountryList.find((c) => c.value === addresses.address_country_code)?.label
    : null;

  return (
    <>
      {loadingAddresses && (
        <div className="gc-dashboard-section__loading">
          <Spinner animation="border" size="sm" />
        </div>
      )}

      {!loadingAddresses && addresses && (
        <div className="gc-dashboard-section">
          <div className="gc-dashboard-section__header">
            <h2 className="gc-dashboard-section__title">Delivery address</h2>
            <p className="gc-dashboard-section__sub">Your default pickup address for bookings.</p>
          </div>

          {addresses.address_line_1 === "" && (
            <div className="gc-alert gc-alert--warning">
              No address on file. Please add one to enable booking.
            </div>
          )}

          {addresses.address_line_1 !== "" && countryLabel && (
            <div className="gc-address-card">
              <span className="gc-badge gc-badge--info">Default</span>
              <h3 className="gc-address-card__country">
                {flagEmoji(addresses.address_country_code)} {countryLabel}
              </h3>
              <dl className="gc-address-card__details">
                <div className="gc-address-card__row">
                  <dt>Address line 1</dt>
                  <dd>{addresses.address_line_1 || "—"}</dd>
                </div>
                <div className="gc-address-card__row">
                  <dt>Address line 2</dt>
                  <dd>{addresses.address_line_2 || "—"}</dd>
                </div>
                <div className="gc-address-card__row">
                  <dt>Postal code</dt>
                  <dd>{addresses.address_postal_code || "—"}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="gc-btn-outline"
                onClick={() => setShowEditAddressModal(true)}
              >
                <i className="bi bi-pencil" aria-hidden="true"></i>
                Edit address
              </button>
            </div>
          )}

          {addresses.address_line_1 === "" && (
            <button
              type="button"
              className="gc-btn gc-btn--primary"
              onClick={() => setShowEditAddressModal(true)}
            >
              Add address
            </button>
          )}
        </div>
      )}

      {addresses && (
        <EditAddressModal
          addresses={addresses}
          showEditAddressModal={showEditAddressModal}
          closeEditAddressModal={() => setShowEditAddressModal(false)}
          filteredCountryList={filteredCountryList}
          onTodoChange={onFieldChange}
          updateAddress={handleSaveAddress}
          openEditAddressModal={() => setShowEditAddressModal(true)}
          addressIsSaving={addressIsSaving}
        />
      )}
    </>
  );
};

export default ClientAddressTable;
