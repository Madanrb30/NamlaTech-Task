import { useEffect, useState } from 'react';
import { resolveImageUrl } from '../api/hotelApi';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']);
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function HotelForm({
  mode = 'add',
  initialValues = null,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = null,
}) {
  const isEdit = mode === 'edit';

  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [latitude, setLatitude] = useState(
    initialValues?.latitude !== undefined && initialValues?.latitude !== null ? String(initialValues.latitude) : ''
  );
  const [longitude, setLongitude] = useState(
    initialValues?.longitude !== undefined && initialValues?.longitude !== null ? String(initialValues.longitude) : ''
  );
  const [price, setPrice] = useState(
    initialValues?.price !== undefined && initialValues?.price !== null ? String(initialValues.price) : ''
  );
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialValues?.image_path ? resolveImageUrl(initialValues.image_path) : '');
  const [errors, setErrors] = useState({});
  const [geoStatus, setGeoStatus] = useState('');

  useEffect(() => {
    if (initialValues) {
      setTitle(initialValues.title || '');
      setDescription(initialValues.description || '');
      setLatitude(initialValues.latitude !== undefined ? String(initialValues.latitude) : '');
      setLongitude(initialValues.longitude !== undefined ? String(initialValues.longitude) : '');
      setPrice(initialValues.price !== undefined ? String(initialValues.price) : '');
      setImageFile(null);
      setPreviewUrl(initialValues.image_path ? resolveImageUrl(initialValues.image_path) : '');
      setErrors({});
    }
  }, [initialValues]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (serverError?.errors) {
      setErrors((prev) => ({ ...prev, ...serverError.errors }));
    }
  }, [serverError]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please choose a valid image file (JPG, PNG, WEBP, or GIF).',
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image file size must be 5 MB or less.',
      }));
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }
    setGeoStatus('Detecting current coordinates...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setErrors((prev) => ({ ...prev, latitude: undefined, longitude: undefined }));
        setGeoStatus('Coordinates populated from your current location.');
      },
      (err) => {
        setGeoStatus(err.message || 'Unable to retrieve your location.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    const priceNum = Number(price);

    if (!isEdit && !imageFile) {
      nextErrors.image = 'Please upload a hotel image.';
    }

    if (!trimmedTitle) {
      nextErrors.title = 'Hotel title is required.';
    } else if (trimmedTitle.length < 3 || trimmedTitle.length > 255) {
      nextErrors.title = 'Title must be between 3 and 255 characters.';
    }

    if (!trimmedDesc) {
      nextErrors.description = 'Hotel description is required.';
    } else if (trimmedDesc.length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }

    if (latitude.trim() === '' || Number.isNaN(latNum)) {
      nextErrors.latitude = 'Valid latitude is required.';
    } else if (latNum < -90 || latNum > 90) {
      nextErrors.latitude = 'Latitude must be between -90 and 90.';
    }

    if (longitude.trim() === '' || Number.isNaN(lngNum)) {
      nextErrors.longitude = 'Valid longitude is required.';
    } else if (lngNum < -180 || lngNum > 180) {
      nextErrors.longitude = 'Longitude must be between -180 and 180.';
    }

    if (price.trim() === '' || Number.isNaN(priceNum)) {
      nextErrors.price = 'Valid hotel price is required.';
    } else if (priceNum <= 0) {
      nextErrors.price = 'Price must be greater than 0.';
    } else if (priceNum > 1000000) {
      nextErrors.price = 'Price cannot exceed 1,000,000.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('latitude', String(Number(latitude)));
    formData.append('longitude', String(Number(longitude)));
    formData.append('price', String(Number(price)));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    onSubmit(formData);
  };

  return (
    <form className="hotel-form card-panel" onSubmit={handleSubmit} noValidate>
      <div className="form-header">
        <h2>{isEdit ? 'Edit Hotel Details' : 'Add New Hotel'}</h2>
        <p className="form-subtitle">
          {isEdit
            ? 'Update hotel information below. Leave the image unchanged to keep the current photo.'
            : 'Fill in the hotel details and upload a photo to publish a new listing.'}
        </p>
      </div>

      {serverError?.message && (
        <div className="alert alert-error" role="alert">
          {serverError.message}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group form-group-full">
          <label htmlFor="hotel-image" className="form-label">
            Hotel Image {!isEdit && <span className="required-star">*</span>}
          </label>
          <div className="image-upload-row">
            <div className="image-preview-box">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={title ? `${title} preview` : 'Selected hotel preview'}
                  className="image-preview"
                />
              ) : (
                <span className="image-placeholder">No image selected</span>
              )}
            </div>
            <div className="image-upload-controls">
              <input
                id="hotel-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="file-input"
              />
              <p className="field-hint">Supported formats: JPG, PNG, WEBP, GIF (max 5 MB).</p>
              {errors.image && <p className="field-error">{errors.image}</p>}
            </div>
          </div>
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="hotel-title" className="form-label">
            Hotel Title <span className="required-star">*</span>
          </label>
          <input
            id="hotel-title"
            type="text"
            className={`form-control ${errors.title ? 'is-invalid' : ''}`}
            placeholder="e.g., Marina Bay Coromandel Palace, Chennai"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
          />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="hotel-description" className="form-label">
            Description <span className="required-star">*</span>
          </label>
          <textarea
            id="hotel-description"
            rows={4}
            className={`form-control ${errors.description ? 'is-invalid' : ''}`}
            placeholder="Describe amenities, surroundings, room highlights, and dining..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
          />
          <div className="field-meta-row">
            {errors.description ? (
              <p className="field-error">{errors.description}</p>
            ) : (
              <span className="field-hint">Minimum 10 characters</span>
            )}
            <span className="field-hint">{description.trim().length} chars</span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="hotel-latitude" className="form-label">
            Latitude <span className="required-star">*</span>
          </label>
          <input
            id="hotel-latitude"
            type="number"
            step="any"
            min="-90"
            max="90"
            className={`form-control ${errors.latitude ? 'is-invalid' : ''}`}
            placeholder="e.g., 13.0827"
            value={latitude}
            onChange={(e) => {
              setLatitude(e.target.value);
              if (errors.latitude) setErrors((prev) => ({ ...prev, latitude: undefined }));
            }}
          />
          {errors.latitude && <p className="field-error">{errors.latitude}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-longitude" className="form-label">
            Longitude <span className="required-star">*</span>
          </label>
          <input
            id="hotel-longitude"
            type="number"
            step="any"
            min="-180"
            max="180"
            className={`form-control ${errors.longitude ? 'is-invalid' : ''}`}
            placeholder="e.g., 80.2707"
            value={longitude}
            onChange={(e) => {
              setLongitude(e.target.value);
              if (errors.longitude) setErrors((prev) => ({ ...prev, longitude: undefined }));
            }}
          />
          {errors.longitude && <p className="field-error">{errors.longitude}</p>}
        </div>

        <div className="form-group form-group-full geo-helper-row">
          <button type="button" className="btn btn-outline btn-sm" onClick={handleUseCurrentLocation}>
            Use Current Location
          </button>
          {geoStatus && <span className="field-hint">{geoStatus}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-price" className="form-label">
            Price per Night (INR ₹) <span className="required-star">*</span>
          </label>
          <input
            id="hotel-price"
            type="number"
            step="0.01"
            min="0.01"
            className={`form-control ${errors.price ? 'is-invalid' : ''}`}
            placeholder="e.g., 4500"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
            }}
          />
          {errors.price && <p className="field-error">{errors.price}</p>}
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? (isEdit ? 'Updating...' : 'Creating...') : isEdit ? 'Update Hotel' : 'Save Hotel'}
        </button>
      </div>
    </form>
  );
}
