import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import HotelCard from '../components/HotelCard';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';
import PopupModal from '../components/PopupModal';
import {
  clearDeleteSuccess,
  clearError,
  deleteHotel,
  fetchHotels,
  resetFilters,
  setFilters,
  setOffset,
} from '../store/hotelSlice';

const PRICE_PRESETS = [
  { label: 'Under ₹3,500', min: '', max: '3500' },
  { label: '₹3,500 – ₹7,000', min: '3500', max: '7000' },
  { label: '₹7,000+', min: '7000', max: '' },
];

export default function HotelListPage() {
  const dispatch = useDispatch();
  const {
    items,
    total,
    limit,
    offset,
    filters,
    loadingList,
    deletingId,
    error,
    deleteSuccessMessage,
  } = useSelector((state) => state.hotels);

  const [minInput, setMinInput] = useState(filters.minPrice);
  const [maxInput, setMaxInput] = useState(filters.maxPrice);
  const [priceError, setPriceError] = useState('');
  const [hotelToDelete, setHotelToDelete] = useState(null);

  useEffect(() => {
    setMinInput(filters.minPrice);
    setMaxInput(filters.maxPrice);
  }, [filters.minPrice, filters.maxPrice]);

  useEffect(() => {
    dispatch(fetchHotels());
  }, [dispatch, filters.title, filters.minPrice, filters.maxPrice, filters.sort, offset, limit]);

  const handleApplyPriceFilter = (e) => {
    e.preventDefault();
    const minVal = minInput !== '' ? Number(minInput) : null;
    const maxVal = maxInput !== '' ? Number(maxInput) : null;

    if (minVal !== null && (Number.isNaN(minVal) || minVal < 0)) {
      setPriceError('Minimum price must be 0 or greater.');
      return;
    }
    if (maxVal !== null && (Number.isNaN(maxVal) || maxVal < 0)) {
      setPriceError('Maximum price must be 0 or greater.');
      return;
    }
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      setPriceError('Minimum price cannot exceed maximum price.');
      return;
    }

    setPriceError('');
    dispatch(setFilters({ minPrice: minInput, maxPrice: maxInput }));
  };

  const handlePresetClick = (min, max) => {
    setPriceError('');
    setMinInput(min);
    setMaxInput(max);
    dispatch(setFilters({ minPrice: min, maxPrice: max }));
  };

  const handleResetAll = () => {
    setPriceError('');
    setMinInput('');
    setMaxInput('');
    dispatch(resetFilters());
  };

  const handleConfirmDelete = async () => {
    if (!hotelToDelete) return;
    const result = await dispatch(deleteHotel({ id: hotelToDelete.id, deleteImage: true }));
    setHotelToDelete(null);

    if (deleteHotel.fulfilled.match(result)) {
      const nextOffset = items.length === 1 && offset > 0 ? Math.max(0, offset - limit) : offset;
      if (nextOffset !== offset) {
        dispatch(setOffset(nextOffset));
      } else {
        dispatch(fetchHotels());
      }
    }
  };

  const hasActiveFilters = Boolean(filters.title || filters.minPrice || filters.maxPrice);

  return (
    <Layout
      title="Hotel Directory"
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Hotels' }]}
    >
      <Helmet>
        <title>
          {filters.title ? `Search "${filters.title}" | Namlatech Hotels` : 'Hotel Directory | Namlatech Hotels'}
        </title>
        <meta
          name="description"
          content={`Browse ${total} curated hotel listings, filter by price range, search by title, and explore locations on an interactive map.`}
        />
      </Helmet>

      <div className="list-layout">
        <aside className="filter-sidebar card-panel" aria-label="Hotel Filters">
          <div className="sidebar-section">
            <div className="sidebar-header">
              <h2>Filter by Price</h2>
              {hasActiveFilters && (
                <button type="button" className="link-reset-btn" onClick={handleResetAll}>
                  Reset All
                </button>
              )}
            </div>

            <form className="price-filter-form" onSubmit={handleApplyPriceFilter}>
              <div className="price-inputs-row">
                <div className="price-input-group">
                  <label htmlFor="min-price">Min (₹)</label>
                  <input
                    id="min-price"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={minInput}
                    onChange={(e) => setMinInput(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="price-input-group">
                  <label htmlFor="max-price">Max (₹)</label>
                  <input
                    id="max-price"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="20000"
                    value={maxInput}
                    onChange={(e) => setMaxInput(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>
              {priceError && <p className="field-error">{priceError}</p>}
              <button type="submit" className="btn btn-primary btn-block">
                Apply Price Filter
              </button>
            </form>
          </div>

          <div className="sidebar-section">
            <h3>Quick Ranges</h3>
            <div className="preset-list">
              {PRICE_PRESETS.map((preset) => {
                const isActive = filters.minPrice === preset.min && filters.maxPrice === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`preset-btn ${isActive ? 'active' : ''}`}
                    onClick={() => handlePresetClick(preset.min, preset.max)}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <section className="results-column" aria-label="Hotel Results">
          <div className="results-toolbar card-panel">
            <div className="results-count">
              <strong>{total}</strong> {total === 1 ? 'hotel' : 'hotels'} found
              {filters.title && <span className="filter-chip">Title: &ldquo;{filters.title}&rdquo;</span>}
              {(filters.minPrice || filters.maxPrice) && (
                <span className="filter-chip">
                  Price: ₹{filters.minPrice || '0'} – {filters.maxPrice ? `₹${filters.maxPrice}` : 'Any'}
                </span>
              )}
            </div>

            <div className="toolbar-controls">
              <label htmlFor="sort-hotels" className="sort-label">
                Sort:
              </label>
              <select
                id="sort-hotels"
                className="form-control sort-select"
                value={filters.sort}
                onChange={(e) => dispatch(setFilters({ sort: e.target.value }))}
              >
                <option value="newest">Newest Added</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="title_asc">Title: A to Z</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
              <button type="button" className="link-reset-btn" onClick={() => dispatch(clearError())}>
                Dismiss
              </button>
            </div>
          )}

          {loadingList ? (
            <div className="loading-state card-panel">
              <div className="spinner" aria-hidden="true" />
              <p>Loading hotels...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state card-panel">
              <h3>No hotels match your criteria</h3>
              <p>Try clearing your search or price range filters, or add a new hotel listing.</p>
              <div className="empty-actions">
                {hasActiveFilters && (
                  <button type="button" className="btn btn-outline" onClick={handleResetAll}>
                    Clear Filters
                  </button>
                )}
                <Link to="/hotels/new" className="btn btn-primary">
                  + Add Hotel
                </Link>
              </div>
            </div>
          ) : (
            <div className="hotel-card-list">
              {items.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  onDeleteClick={(selected) => setHotelToDelete(selected)}
                  isDeleting={deletingId === hotel.id}
                />
              ))}
            </div>
          )}

          <Pagination
            total={total}
            limit={limit}
            offset={offset}
            onPageChange={(newOffset) => dispatch(setOffset(newOffset))}
          />
        </section>
      </div>

      <PopupModal
        isOpen={Boolean(hotelToDelete)}
        variant="danger"
        title="Delete Hotel"
        message={
          hotelToDelete
            ? `Are you sure you want to delete "${hotelToDelete.title}"? This will also remove its stored image from the server.`
            : ''
        }
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        showCancel
        busy={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onClose={() => setHotelToDelete(null)}
      />

      <PopupModal
        isOpen={Boolean(deleteSuccessMessage)}
        variant="success"
        title="Deleted Successfully"
        message={deleteSuccessMessage || 'Hotel deleted successfully.'}
        confirmLabel="Done"
        onConfirm={() => dispatch(clearDeleteSuccess())}
        onClose={() => dispatch(clearDeleteSuccess())}
      />
    </Layout>
  );
}
