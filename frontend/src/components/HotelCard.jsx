import { Link, useNavigate } from 'react-router-dom';
import { formatPriceINR, resolveImageUrl } from '../api/hotelApi';

function truncateText(text = '', maxLength = 155) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

export default function HotelCard({ hotel, onDeleteClick, isDeleting = false }) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/hotels/${hotel.id}`);
  };

  const handleCardKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigate(`/hotels/${hotel.id}`);
    }
  };

  const stopPropagation = (e) => {
    e.stopPropagation();
  };

  const formattedPrice = formatPriceINR(hotel.price);

  return (
    <article
      className="hotel-card"
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${hotel.title}`}
    >
      <div className="hotel-card-media">
        <img
          src={resolveImageUrl(hotel.image_path)}
          alt={`${hotel.title} exterior and property preview`}
          className="hotel-card-img"
          loading="lazy"
        />
      </div>

      <div className="hotel-card-body">
        <div className="hotel-card-header">
          <h2 className="hotel-card-title">{hotel.title}</h2>
          <span className="hotel-coord-badge">
            Lat {Number(hotel.latitude).toFixed(4)}, Lng {Number(hotel.longitude).toFixed(4)}
          </span>
        </div>
        <p className="hotel-card-desc">{truncateText(hotel.description)}</p>
      </div>

      <div className="hotel-card-aside" onClick={stopPropagation}>
        <div className="hotel-price-block">
          <span className="hotel-price">{formattedPrice}</span>
          <span className="hotel-price-unit">per night</span>
        </div>

        <div className="hotel-card-actions">
          <Link to={`/hotels/${hotel.id}`} className="btn btn-primary btn-block">
            View Details
          </Link>
          <div className="hotel-card-action-row">
            <Link to={`/hotels/${hotel.id}/edit`} className="btn btn-outline btn-sm">
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onDeleteClick(hotel)}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
