import { useState } from "react";
import { Link } from "react-router-dom";
import { countries, SingleSelect } from "utils";

const ClientFeedbackForm = () => {
  const [feedback, setFeedback] = useState({
    firstName: "",
    lastName: "",
    email: "",
    country: "",
    company: "",
    jobTitle: "",
    description: "",
    termsCheckbox: false,
    newsletterCheckbox: false,
  });

  const onChange = ({ target: { name, value } }) =>
    setFeedback((prev) => ({ ...prev, [name]: value }));

  const onSubmit = (e) => {
    e.preventDefault();
  };

  const countryCallback = (country, i) => (
    <option key={i} value={country.value}>{country.name}</option>
  );

  return (
    <form className="gc-form" onSubmit={onSubmit}>
      <h3 style={{ fontSize: "1.15rem", fontWeight: 800, marginBottom: "1.25rem", color: "#0f172a" }}>
        Drop us a message
      </h3>

      <div className="gc-auth-form__grid">
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="fb-firstName">First name</label>
          <input type="text" id="fb-firstName" name="firstName" value={feedback.firstName}
            placeholder="First name" className="gc-form__input" onChange={onChange} />
        </div>
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="fb-lastName">Last name</label>
          <input type="text" id="fb-lastName" name="lastName" value={feedback.lastName}
            placeholder="Last name" className="gc-form__input" onChange={onChange} />
        </div>
      </div>

      <div className="gc-auth-form__grid">
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="fb-country">Country</label>
          <SingleSelect
            className="gc-form__input"
            name="country"
            placeholder="Select country"
            options={countries}
            onChange={onChange}
            value={feedback.country}
            callback={countryCallback}
          />
        </div>
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="fb-email">Email address</label>
          <input type="email" id="fb-email" name="email" value={feedback.email}
            placeholder="you@example.com" className="gc-form__input" onChange={onChange} />
        </div>
      </div>

      <div className="gc-auth-form__grid">
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="fb-company">Company</label>
          <input type="text" id="fb-company" name="company" value={feedback.company}
            placeholder="Company name" className="gc-form__input" onChange={onChange} />
        </div>
        <div className="gc-form__field">
          <label className="gc-form__label" htmlFor="fb-job">Job title</label>
          <input type="text" id="fb-job" name="jobTitle" value={feedback.jobTitle}
            placeholder="Your role" className="gc-form__input" onChange={onChange} />
        </div>
      </div>

      <div className="gc-form__field">
        <label className="gc-form__label" htmlFor="fb-desc">How can we help?</label>
        <textarea id="fb-desc" name="description" rows={4} value={feedback.description}
          placeholder="Hi there, I would like to…"
          className="gc-form__input gc-form__textarea"
          onChange={onChange}
        />
      </div>

      <div className="gc-form__field">
        <label className="gc-book-checkbox">
          <input type="checkbox" className="gc-book-checkbox__input"
            checked={feedback.termsCheckbox}
            onChange={() => setFeedback((p) => ({ ...p, termsCheckbox: !p.termsCheckbox }))}
          />
          <span className="gc-book-checkbox__box"></span>
          <span className="gc-book-checkbox__label">
            <a href="https://drive.google.com/file/d/11QGFmVGK__noTfeE9N61cSATQIydt7hR/view" target="_blank" rel="noreferrer" className="gc-auth-form__link">I agree to the Terms and Conditions</a>
          </span>
        </label>
      </div>

      <div className="gc-form__field">
        <label className="gc-book-checkbox">
          <input type="checkbox" className="gc-book-checkbox__input"
            checked={feedback.newsletterCheckbox}
            onChange={() => setFeedback((p) => ({ ...p, newsletterCheckbox: !p.newsletterCheckbox }))}
          />
          <span className="gc-book-checkbox__box"></span>
          <span className="gc-book-checkbox__label">I want to receive Georgian Cargo newsletters</span>
        </label>
      </div>

      <button type="submit" className="gc-btn gc-btn--primary" style={{ width: "100%" }}>
        Submit
      </button>
    </form>
  );
};

export default ClientFeedbackForm;
