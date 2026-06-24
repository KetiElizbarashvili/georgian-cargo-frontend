import { ClientFooter } from "components/Footer";

const PrivacyPolicy = () => (
  <>
    <main className="gc-legal-page">
      <div className="gc-legal-page__inner">
        <h1 className="gc-legal-page__title">Privacy Policy</h1>
        <p className="gc-legal-page__lead">
          At Georgian Cargo, accessible from{" "}
          <a href="https://georgiancargo.co.uk" className="gc-legal-page__link">
            georgiancargo.co.uk
          </a>
          , one of our main priorities is the privacy of our visitors. This
          Privacy Policy explains what information we collect and how we use it.
        </p>
        <p>
          If you have additional questions or require more information about our
          Privacy Policy, do not hesitate to{" "}
          <a href="/contact-us" className="gc-legal-page__link">contact us</a>.
        </p>
        <p>
          This Privacy Policy applies only to our online activities and is valid
          for visitors to our website with regards to information shared and/or
          collected. It does not apply to information collected offline or via
          other channels.
        </p>

        <h2>Consent</h2>
        <p>By using our website, you consent to our Privacy Policy and agree to its terms.</p>

        <h2>Information we collect</h2>
        <p>
          The personal information you are asked to provide, and the reasons why,
          will be made clear at the point we ask for it. If you contact us
          directly we may receive additional information such as your name, email,
          phone number, and message contents. When you register for an account we
          may ask for contact information including name, address, email, and
          telephone number.
        </p>

        <h2>How we use your information</h2>
        <p>We use the information we collect to:</p>
        <ul>
          <li>Provide, operate, and maintain our website</li>
          <li>Improve, personalise, and expand our services</li>
          <li>Understand and analyse how you use our website</li>
          <li>Develop new products, services, features, and functionality</li>
          <li>Communicate with you, including for customer service and marketing purposes</li>
          <li>Send you emails</li>
          <li>Find and prevent fraud</li>
        </ul>

        <h2>Log Files</h2>
        <p>
          Georgian Cargo follows a standard procedure of using log files. These
          log visitors when they visit our website. Information collected includes
          IP addresses, browser type, ISP, date/time stamps, and referring/exit
          pages. This data is not linked to personally identifiable information
          and is used for analysing trends and administering the site.
        </p>

        <h2>Cookies and Web Beacons</h2>
        <p>
          Like any other website, Georgian Cargo uses cookies to store
          information about visitors' preferences and pages visited. This
          information is used to optimise users' experience by customising page
          content based on browser type and other information.
        </p>

        <h2>Third Party Privacy Policies</h2>
        <p>
          Our Privacy Policy does not apply to other advertisers or websites. We
          advise you to consult the respective Privacy Policies of any
          third-party services for more information. You can choose to disable
          cookies through your individual browser options.
        </p>

        <h2>GDPR Data Protection Rights</h2>
        <p>Every user is entitled to the following rights:</p>
        <ul>
          <li><strong>Right to access</strong> — Request copies of your personal data.</li>
          <li><strong>Right to rectification</strong> — Request correction of inaccurate information.</li>
          <li><strong>Right to erasure</strong> — Request deletion of your personal data under certain conditions.</li>
          <li><strong>Right to restrict processing</strong> — Request restriction of processing under certain conditions.</li>
          <li><strong>Right to object</strong> — Object to our processing of your personal data under certain conditions.</li>
          <li><strong>Right to data portability</strong> — Request transfer of your data to another organisation or directly to you.</li>
        </ul>
        <p>If you make a request, we have one month to respond. Contact us to exercise any of these rights.</p>

        <h2>Children's Information</h2>
        <p>
          Georgian Cargo does not knowingly collect Personal Identifiable
          Information from children under the age of 13. If you believe your
          child has provided such information, please contact us immediately and
          we will remove it promptly.
        </p>
      </div>
    </main>
    <ClientFooter />
  </>
);

export default PrivacyPolicy;
