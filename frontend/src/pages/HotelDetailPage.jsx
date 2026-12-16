import L from 'leaflet';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatPriceINR, resolveImageUrl } from '../api/hotelApi';
import Layout from '../components/Layout';
import PopupModal from '../components/PopupModal';
import {
  clearCurrentHotel,
  clearDeleteSuccess,
  deleteHotel,
  fetchHotelById,
} from '../store/hotelSlice';

const hotelMarkerIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#2b2b2b;border:3px solid #ffffff;transform:rotate(-45deg);box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

const userMarkerIcon = L.divIcon({
  className: 'custom-user-pin',
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#ffffff;border:4px solid #2b2b2b;box-shadow:0 0 0 4px rgba(0,0,0,0.18);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -10],
});

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function MapViewportController({ hotelCoords, userCoords }) {
  const map = useMap();

  useEffect(() => {
    if (hotelCoords && userCoords) {
      const bounds = L.latLngBounds([hotelCoords, userCoords]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    } else if (hotelCoords) {
      map.setView(hotelCoords, 13);
    }
  }, [map, hotelCoords, userCoords]);

  return null;
}

export default function HotelDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentHotel, loadingDetail, deletingId, error, deleteSuccessMessage } = useSelector(
    (state) => state.hotels
  );

  const [userLocation, setUserLocation] = useState(null);
  const [geoMessage, setGeoMessage] = useState('Detecting your current location via Geolocation API...');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearCurrentHotel());
    };
  }, [dispatch, id]);

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Browser Geolocation API is not supported on this device.');
      return;
    }

    setGeoMessage('Requesting your current location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGeoMessage('Your current location is shown on the map.');
      },
      (err) => {
        setUserLocation(null);
        setGeoMessage(
          err.code === 1
            ? 'Location permission declined. Showing hotel location coordinates only.'
            : 'Unable to detect your location right now. Showing hotel location coordinates.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    requestUserLocation();
  }, [id]);

  const handleConfirmDelete = async () => {
    if (!currentHotel) return;
    const result = await dispatch(deleteHotel({ id: currentHotel.id, deleteImage: true }));
    setConfirmDelete(false);
    if (deleteHotel.fulfilled.match(result)) {
      // Success modal will show; navigating back on close
    }
  };

  if (loadingDetail) {
    return (
      <Layout
        title="Hotel Details"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Hotels', to: '/' }, { label: 'Loading...' }]}
      >
        <div className="loading-state card-panel">
          <div className="spinner" aria-hidden="true" />
          <p>Loading hotel details...</p>
        </div>
      </Layout>
    );
  }

  if (error || !currentHotel) {
    return (
      <Layout
        title="Hotel Not Found"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Hotels', to: '/' }, { label: 'Not Found' }]}
      >
        <Helmet>
          <title>Hotel Not Found | Namlatech Hotels</title>
        </Helmet>
        <div className="empty-state card-panel">
          <h2>{error || 'We could not find that hotel.'}</h2>
          <Link to="/" className="btn btn-primary">
            Back to Hotel List
          </Link>
        </div>
      </Layout>
    );
  }

  const hotelCoords = [Number(currentHotel.latitude), Number(currentHotel.longitude)];
  const userCoords = userLocation ? [userLocation.latitude, userLocation.longitude] : null;
  const distanceKm = userLocation
    ? calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        Number(currentHotel.latitude),
        Number(currentHotel.longitude)
      )
    : null;

  const formattedPrice = formatPriceINR(currentHotel.price);

  return (
    <Layout
      title={currentHotel.title}
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Hotels', to: '/' },
        { label: currentHotel.title },
      ]}
    >
      <Helmet>
        <title>{currentHotel.title} | Namlatech Hotels</title>
        <meta name="description" content={currentHotel.description.slice(0, 155)} />
      </Helmet>

      <div className="detail-top-bar">
        <Link to="/" className="btn btn-outline btn-sm">
          &larr; Back to Hotels
        </Link>
        <div className="detail-top-actions">
          <Link to={`/hotels/${currentHotel.id}/edit`} className="btn btn-outline btn-sm">
            Edit Hotel
          </Link>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmDelete(true)}
            disabled={deletingId === currentHotel.id}
          >
            Delete Hotel
          </button>
        </div>
      </div>

      <article className="detail-card card-panel">
        <div className="detail-media">
          <img
            src={resolveImageUrl(currentHotel.image_path)}
            alt={`${currentHotel.title} full property view`}
            className="detail-image"
          />
        </div>

        <div className="detail-info">
          <div className="detail-header-row">
            <div>
              <h2 className="detail-title">{currentHotel.title}</h2>
              <p className="detail-coords">
                Coordinates: <strong>{Number(currentHotel.latitude).toFixed(5)}</strong>,{' '}
                <strong>{Number(currentHotel.longitude).toFixed(5)}</strong>
              </p>
            </div>
            <div className="detail-price-box">
              <span className="detail-price">{formattedPrice}</span>
              <span className="hotel-price-unit">per night</span>
            </div>
          </div>

          <div className="detail-description-block">
            <h3>About This Hotel</h3>
            <p>{currentHotel.description}</p>
          </div>

          <div className="detail-meta-grid">
            <div className="meta-box">
              <span className="meta-label">Latitude</span>
              <strong>{Number(currentHotel.latitude).toFixed(6)}</strong>
            </div>
            <div className="meta-box">
              <span className="meta-label">Longitude</span>
              <strong>{Number(currentHotel.longitude).toFixed(6)}</strong>
            </div>
            <div className="meta-box">
              <span className="meta-label">Distance From You</span>
              <strong>{distanceKm !== null ? `${distanceKm.toFixed(1)} km` : 'Unavailable'}</strong>
            </div>
          </div>
        </div>
      </article>

      <section className="map-section card-panel" aria-label="Hotel Location Map">
        <div className="map-header">
          <div>
            <h3>Location Map (Geolocation API &amp; OpenStreetMap)</h3>
            <p className="field-hint">{geoMessage}</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={requestUserLocation}>
            Refresh My Location
          </button>
        </div>

        <div className="map-container-wrap">
          <MapContainer center={hotelCoords} zoom={13} className="leaflet-map" scrollWheelZoom>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapViewportController hotelCoords={hotelCoords} userCoords={userCoords} />

            <Marker position={hotelCoords} icon={hotelMarkerIcon}>
              <Popup>
                <strong>{currentHotel.title}</strong>
                <br />
                {formattedPrice} / night
                <br />
                {hotelCoords[0].toFixed(4)}, {hotelCoords[1].toFixed(4)}
              </Popup>
            </Marker>

            {userCoords && (
              <Marker position={userCoords} icon={userMarkerIcon}>
                <Popup>
                  <strong>Your Current Location</strong>
                  <br />
                  {distanceKm !== null && `${distanceKm.toFixed(1)} km from hotel`}
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>
      </section>

      <PopupModal
        isOpen={confirmDelete}
        variant="danger"
        title="Delete Hotel"
        message={`Are you sure you want to delete "${currentHotel.title}"? This will also remove its stored image from the server.`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        showCancel
        busy={deletingId === currentHotel.id}
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmDelete(false)}
      />

      <PopupModal
        isOpen={Boolean(deleteSuccessMessage)}
        variant="success"
        title="Deleted Successfully"
        message={deleteSuccessMessage || 'Hotel deleted successfully.'}
        confirmLabel="Back to Hotels"
        onConfirm={() => {
          dispatch(clearDeleteSuccess());
          navigate('/');
        }}
        onClose={() => {
          dispatch(clearDeleteSuccess());
          navigate('/');
        }}
      />
    </Layout>
  );
}
