function toNum(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function toBool(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

export function normalizePolicy(policy) {
  const normalized = {
    customer_type: policy.customer_type === 'CORPORATE' ? 'CORPORATE' : 'INDIVIDUAL',
    collection_option: ['HOME', 'OFFICE'].includes(policy.collection_option)
      ? policy.collection_option
      : 'HOME',
    packaging_price: toNum(policy.packaging_price),
    weight_bounds: {
      lowerBound: toNum(policy.weight_bounds?.lowerBound),
      upperBound: toNum(policy.weight_bounds?.upperBound),
    },
    freight: {
      rate: toNum(policy.freight?.rate),
      min: toNum(policy.freight?.min),
      cap: toNum(policy.freight?.cap),
      fixed: toBool(policy.freight?.fixed),
    },
    delivery: {
      rate: toNum(policy.delivery?.rate),
      min: toNum(policy.delivery?.min),
      cap: toNum(policy.delivery?.cap),
      fixed: toBool(policy.delivery?.fixed),
    },
  };

  if (policy.id) {
    normalized.id = policy.id;
  }

  return normalized;
}

export function normalizeRoutePayload(routeData) {
  return {
    source: routeData.source,
    destination: routeData.destination,
    policies: (routeData.policies || []).map(normalizePolicy),
  };
}
