/**
 * Validates hotel payload fields for POST and PUT requests.
 * @param {object} body - Request body fields
 * @param {object} options - { requireImage: boolean, hasFile: boolean }
 * @returns {{ errors: object, values: object }}
 */
function validateHotelInput(body, { requireImage = false, hasFile = false } = {}) {
  const errors = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const latRaw = body.latitude;
  const lngRaw = body.longitude;
  const priceRaw = body.price;

  if (!title) {
    errors.title = 'Hotel title is required.';
  } else if (title.length < 3 || title.length > 255) {
    errors.title = 'Hotel title must be between 3 and 255 characters.';
  }

  if (!description) {
    errors.description = 'Hotel description is required.';
  } else if (description.length < 10) {
    errors.description = 'Hotel description must be at least 10 characters.';
  }

  const latitude = Number(latRaw);
  if (latRaw === undefined || latRaw === null || String(latRaw).trim() === '' || Number.isNaN(latitude)) {
    errors.latitude = 'Valid latitude is required.';
  } else if (latitude < -90 || latitude > 90) {
    errors.latitude = 'Latitude must be between -90 and 90.';
  }

  const longitude = Number(lngRaw);
  if (lngRaw === undefined || lngRaw === null || String(lngRaw).trim() === '' || Number.isNaN(longitude)) {
    errors.longitude = 'Valid longitude is required.';
  } else if (longitude < -180 || longitude > 180) {
    errors.longitude = 'Longitude must be between -180 and 180.';
  }

  const price = Number(priceRaw);
  if (priceRaw === undefined || priceRaw === null || String(priceRaw).trim() === '' || Number.isNaN(price)) {
    errors.price = 'Valid hotel price is required.';
  } else if (price <= 0) {
    errors.price = 'Price must be greater than 0.';
  } else if (price > 1000000) {
    errors.price = 'Price cannot exceed 1,000,000.';
  }

  if (requireImage && !hasFile) {
    errors.image = 'Hotel image is required.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
    values: {
      title,
      description,
      latitude,
      longitude,
      price: Number(price.toFixed(2)),
    },
  };
}

module.exports = {
  validateHotelInput,
};
