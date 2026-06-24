import { AuthContext } from "context";
import copy from "copy-to-clipboard";
import { useRequest } from "hooks";
import { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import shareFbPost from "requests/shareFbPost";
import getLoyaltyPoints from "requests/getLoyaltyPoibts";
import clientSaveCoupon from "requests/clientSaveCoupon";
import { useForm } from "react-hook-form";

const toastOptions = {
  position: toast.POSITION.TOP_RIGHT,
  autoClose: 5000,
  closeOnClick: true,
  pauseOnHover: true,
};

const ClientLoyaltyTable = ({ user }) => {
  const [couponPoints, setCouponPoints] = useState("");
  const [points, setPoints] = useState([]);
  const [rates, setRates] = useState([]);
  const [shareFbPostReq] = useRequest(shareFbPost);
  const [getLoyaltyPointsReq] = useRequest(getLoyaltyPoints);
  const [clientSaveCouponReq] = useRequest(clientSaveCoupon);
  const { register, setValue, handleSubmit, formState: { errors } } = useForm();
  const { auth } = useContext(AuthContext);

  useEffect(() => {
    loadPoints();
    loadFbSdk();
  }, []);

  const handleConvertPoints = () => {
    clientSaveCouponReq({ points: couponPoints }).then((response) => {
      if (response.data.error) {
        toast.error(response.data.message, toastOptions);
      } else {
        toast.success(
          "Coupon generated! Visit the coupons page to see it.",
          toastOptions
        );
      }
    });
  };

  const loadPoints = () => {
    getLoyaltyPointsReq().then((response) => {
      setPoints(response?.data?.points ?? 0);
      setRates(response?.data?.rates ?? []);
    }).catch(() => {});
  };

  const loadFbSdk = () => {
    window.fbAsyncInit = function () {
      window.FB?.init({
        appId: process.env.REACT_APP_FACEBOOK_APP_ID,
        cookie: true,
        xfbml: true,
        version: "v2.5",
      });
    };
    (function (d, s, id) {
      if (d.getElementById(id)) return;
      const js = d.createElement(s);
      js.id = id;
      js.src = "//connect.facebook.net/en_US/sdk.js";
      d.getElementsByTagName(s)[0].parentNode.insertBefore(js, d.getElementsByTagName(s)[0]);
    })(document, "script", "facebook-jssdk");
  };

  const openFbShareDialog = () => {
    window.FB?.ui(
      {
        method: "feed",
        name: "Georgian Cargo",
        link: "https://georgiancargo.co.uk",
        picture: "georgiancargo.co.uk/logo2.png",
        caption: "Georgian Cargo",
        description: "Global shipments to GEORGIA",
        title: "Global shipments to GEORGIA",
      },
      (response) => {
        if (response) {
          shareFbPostReq().then((r) => {
            if (r.data.inserted) {
              toast.success("Thanks for sharing! Points added.", toastOptions);
            } else {
              toast.error(
                "You can earn points for sharing only once a month.",
                toastOptions
              );
            }
          });
        }
      }
    );
  };

  const inviteLink = `${window.location.origin}/home/register?invite=${auth.staff?.loyalty_code}`;

  const getPoints = (type) =>
    points.find((x) => x.type === type)?.value ?? "—";

  return (
    <div className="gc-loyalty">
      {points && points.length > 0 && (
        <div className="gc-dashboard-section">
          <div className="gc-dashboard-section__header">
            <h2 className="gc-dashboard-section__title">Referral Program</h2>
            <p className="gc-dashboard-section__sub">
              You have <strong>{user?.points ?? 0}</strong> points. Convert them to coupons or earn more below.
            </p>
          </div>

          <div className="gc-loyalty__ways">
            <div className="gc-loyalty__way">
              <div className="gc-loyalty__way-number">1</div>
              <div className="gc-loyalty__way-body">
                <p className="gc-loyalty__way-title">Share on Facebook</p>
                <p className="gc-loyalty__way-desc">
                  Share our website publicly on Facebook and earn{" "}
                  <strong>{getPoints("SHARE_LINK")}</strong> points (once per month).
                </p>
                <button
                  type="button"
                  className="gc-btn gc-btn--primary"
                  onClick={openFbShareDialog}
                >
                  <i className="bi bi-facebook" aria-hidden="true"></i>
                  Share on Facebook
                </button>
              </div>
            </div>

            <div className="gc-loyalty__way">
              <div className="gc-loyalty__way-number">2</div>
              <div className="gc-loyalty__way-body">
                <p className="gc-loyalty__way-title">Invite a friend</p>
                <p className="gc-loyalty__way-desc">
                  Invite someone to register with your link and earn{" "}
                  <strong>{getPoints("INVITE_CUSTOMER")}</strong> points.
                  At least one invitee must use our service from your last 10.
                </p>
                <div className="gc-loyalty__invite">
                  <input
                    type="text"
                    readOnly
                    value={inviteLink}
                    className="gc-form__input"
                    aria-label="Your referral link"
                  />
                  <button
                    type="button"
                    className="gc-btn-outline"
                    onClick={() => {
                      copy(inviteLink);
                      toast.success("Copied to clipboard!", toastOptions);
                    }}
                  >
                    <i className="bi bi-clipboard" aria-hidden="true"></i>
                    Copy
                  </button>
                </div>
              </div>
            </div>

            <div className="gc-loyalty__way">
              <div className="gc-loyalty__way-number">3</div>
              <div className="gc-loyalty__way-body">
                <p className="gc-loyalty__way-title">When your invitee ships</p>
                <p className="gc-loyalty__way-desc">
                  Earn <strong>{getPoints("INVITED_CUSTOMER_USED_SERVICE")}</strong> points each time an
                  invited friend uses our service.
                </p>
              </div>
            </div>

            <div className="gc-loyalty__way">
              <div className="gc-loyalty__way-number">4</div>
              <div className="gc-loyalty__way-body">
                <p className="gc-loyalty__way-title">Ship with us</p>
                <p className="gc-loyalty__way-desc">
                  Earn <strong>{rates.percentage}%</strong> of the freight price in points every
                  time you ship.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {user && (
        <div className="gc-dashboard-section">
          <div className="gc-dashboard-section__header">
            <h2 className="gc-dashboard-section__title">Convert points to coupon</h2>
            <p className="gc-dashboard-section__sub">Minimum 10 points required.</p>
          </div>
          <form
            className="gc-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(handleConvertPoints)();
            }}
          >
            <div className="gc-form__field">
              <label className="gc-form__label" htmlFor="loyalty-points">
                Points to convert
              </label>
              <input
                type="number"
                id="loyalty-points"
                className={`gc-form__input${errors.points ? " gc-form__input--error" : ""}`}
                placeholder="Enter points"
                value={couponPoints}
                {...register("points", {
                  required: "This field is required",
                  valueAsNumber: true,
                  validate: (val) => val > 9.99 || "Minimum 10 points required",
                })}
                onChange={(e) => {
                  setCouponPoints(e.target.value);
                  setValue("points", e.target.value);
                }}
              />
              {errors.points && (
                <p className="gc-form__error">{errors.points.message}</p>
              )}
            </div>
            <div className="gc-form__actions">
              <button type="submit" className="gc-btn gc-btn--primary">
                Convert to coupon
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ClientLoyaltyTable;
