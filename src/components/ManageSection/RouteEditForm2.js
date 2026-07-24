import React, { useEffect, useState } from "react";
import { Modal, Table } from "react-bootstrap";
import { emptyPolicy } from "./PoliciesEditModal";

const collect_options = ['HOME', 'OFFICE'];

const sortPolicies = (a, b) =>
  (a.id === '') - (b.id === '') || +(a.id > b.id) || -(a.id < b.id);

export function RouteEditForm2({ routeItem, setRouteItem, saveRoute, actionsLoading, onHide }) {
  const [routeData, setRouteData] = useState(null);
  const [activeType, setActiveType] = useState('INDIVIDUAL');

  const policiesForActiveType = (routeItem.policies || [])
    .filter(item => item.customer_type === activeType)
    .sort(sortPolicies);

  const handleChangeText = (index, name, value) => {
    const targetPolicy = policiesForActiveType[index];
    const tempObj = routeItem.policies.map((policy) => {
      if (policy !== targetPolicy) return policy;
      if (name.includes('.')) {
        const [group, field] = name.split('.');
        return {
          ...policy,
          [group]: {
            ...policy[group],
            [field]: value,
          },
        };
      }
      return { ...policy, [name]: value };
    });
    setRouteItem({ ...routeItem, policies: tempObj });
  };

  const remove = (index) => {
    const targetPolicy = policiesForActiveType[index];
    setRouteItem({
      ...routeItem,
      policies: routeItem.policies.filter(item => item !== targetPolicy),
    });
  };

  const push = () => {
    const tempEmptyPolicy = JSON.parse(JSON.stringify(emptyPolicy));
    tempEmptyPolicy.customer_type = activeType;
    setRouteItem({
      ...routeItem,
      policies: [...(routeItem.policies || []), tempEmptyPolicy],
    });
  };

  useEffect(() => {
    setRouteData(routeItem);
  }, [routeItem]);

  const renderPolicyTable = () => (
    <Modal.Body className="overlay overlay-block cursor-default">
      <div className="form form-label-right">
        <Table striped>
          <thead>
            <tr>
              <th rowSpan={2}>Collection option</th>
              <th rowSpan={2}>Packaging Price</th>
              <th colSpan={2}>Weight</th>
              <th colSpan={3} className="text-center">Freight</th>
              <th colSpan={3} className="text-center">Delivery</th>
              <th rowSpan={2}></th>
            </tr>
            <tr>
              <th>min(&gt;)</th>
              <th>max(&lt; or =)</th>
              <th>rate</th>
              <th>min</th>
              <th>cap</th>
              {/* <th>fixed</th> */}
              <th>rate</th>
              <th>min</th>
              <th>cap</th>
              {/* <th>fixed</th> */}
            </tr>
          </thead>
          <tbody>
            {policiesForActiveType.map((policy, index) => (
              <tr key={policy.id || `${activeType}-${index}`}>
                <td>
                  <select
                    className="form-control"
                    name="collection_option"
                    value={policy.collection_option}
                    onChange={(e) => handleChangeText(index, e.target.name, e.target.value)}
                  >
                    {collect_options.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    type="text"
                    name="packaging_price"
                    className="form-control"
                    onChange={(e) => handleChangeText(index, e.target.name, e.target.value)}
                    value={policy.packaging_price}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="weight_bounds.lowerBound"
                    className="form-control"
                    onChange={(e) => handleChangeText(index, e.target.name, e.target.value)}
                    value={policy.weight_bounds.lowerBound}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="weight_bounds.upperBound"
                    className="form-control"
                    onChange={(e) => handleChangeText(index, e.target.name, e.target.value)}
                    value={policy.weight_bounds.upperBound}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="freight.rate"
                    className="form-control"
                    readOnly
                    value={6}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="freight.min"
                    className="form-control"
                    onChange={(e) => handleChangeText(index, e.target.name, e.target.value)}
                    value={policy.freight.min}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="freight.cap"
                    className="form-control"
                    readOnly
                    value={5000}
                  />
                </td>
                {/* <td>
                  <input
                    className="form-check-input"
                    name="freight.fixed"
                    onChange={() => handleChangeText(index, 'freight.fixed', !policy.freight.fixed)}
                    checked={policy.freight.fixed}
                    type="checkbox"
                  />
                </td> */}
                <td>
                  <input
                    type="text"
                    name="delivery.rate"
                    className="form-control"
                    readOnly
                    value={6}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="delivery.min"
                    className="form-control"
                    onChange={(e) => handleChangeText(index, e.target.name, e.target.value)}
                    value={policy.delivery.min}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="delivery.cap"
                    className="form-control"
                    readOnly
                    value={5000}
                  />
                </td>
                {/* <td>
                  <input
                    className="form-check-input"
                    name="delivery.fixed"
                    onChange={() => handleChangeText(index, 'delivery.fixed', !policy.delivery.fixed)}
                    checked={policy.delivery.fixed}
                    type="checkbox"
                  />
                </td> */}
                <td className="align-middle">
                  <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => remove(index)}>
                    <i className="fa fa-trash" />
                  </button>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan="11" className="text-end">
                <button type="button" className="btn btn-outline-success btn-sm" onClick={push}>
                  <i className="fa fa-plus" />
                </button>
              </td>
            </tr>
          </tbody>
        </Table>
      </div>
    </Modal.Body>
  );

  return (
    <>
      {routeData && (
        <>
          <ul className="nav nav-pills mb-3 ms-4" role="tablist">
            <li className="nav-item" role="presentation">
              <button
                type="button"
                onClick={() => setActiveType('INDIVIDUAL')}
                className={`btn ${activeType === 'INDIVIDUAL' ? 'btn-primary' : 'btn-outline-primary'}`}
              >
                Individual
              </button>
            </li>
            <li className="nav-item ms-2" role="presentation">
              <button
                type="button"
                onClick={() => setActiveType('CORPORATE')}
                className={`btn ${activeType === 'CORPORATE' ? 'btn-primary' : 'btn-outline-primary'}`}
              >
                Corporate
              </button>
            </li>
          </ul>

          {renderPolicyTable()}

          <Modal.Footer>
            <button type="button" className="btn btn-light btn-elevate" onClick={onHide}>
              Cancel
            </button>
            <button
              disabled={actionsLoading}
              type="button"
              onClick={() => {
                const normalized = {
                  ...routeItem,
                  policies: (routeItem.policies || []).map(p => ({
                    ...p,
                    freight: { ...p.freight, rate: 6, cap: 5000 },
                    delivery: { ...p.delivery, rate: 6, cap: 5000 },
                  })),
                };
                saveRoute(normalized);
              }}
              className="btn btn-secondary btn-elevate"
            >
              Save
            </button>
          </Modal.Footer>
        </>
      )}
    </>
  );
}
