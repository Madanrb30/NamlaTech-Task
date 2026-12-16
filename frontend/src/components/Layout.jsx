import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { resetFilters, setFilters } from '../store/hotelSlice';

export default function Layout({ title = 'Hotels', breadcrumbs = [{ label: 'Home', to: '/' }], children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const storeSearchTitle = useSelector((state) => state.hotels.filters.title);
  const [searchInput, setSearchInput] = useState(storeSearchTitle);

  useEffect(() => {
    setSearchInput(storeSearchTitle);
  }, [storeSearchTitle]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(setFilters({ title: searchInput }));
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleBrandClick = () => {
    dispatch(resetFilters());
  };

  return (
    <div className="app-shell">
      <header className="top-navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand-logo" onClick={handleBrandClick}>
            <span className="brand-text">List Hotels</span>
          </Link>

          <form className="navbar-search" onSubmit={handleSearchSubmit} role="search" aria-label="Search hotels by title">
            <input
              type="search"
              className="navbar-search-input"
              placeholder="Search hotels by title..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search hotels by title"
            />
            <button type="submit" className="navbar-search-btn" aria-label="Search">
              Search
            </button>
          </form>

          <nav className="navbar-actions" aria-label="Primary actions">
            <Link to="/" className="nav-link-btn">
              All Hotels
            </Link>
            <Link to="/hotels/new" className="btn btn-primary btn-sm">
              + Add Hotel
            </Link>
          </nav>
        </div>
      </header>

      <section className="page-banner">
        <div className="container banner-inner">
          <h1 className="banner-title">{title}</h1>
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, idx) => (
              <span key={`${crumb.label}-${idx}`} className="breadcrumb-item">
                {idx > 0 && <span className="breadcrumb-sep">/</span>}
                {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span>{crumb.label}</span>}
              </span>
            ))}
          </nav>
        </div>
      </section>

      <main className="main-content container">{children}</main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <strong>List Hotels</strong>
            <p>Hotel Management</p>
          </div>
          <div className="footer-links">
            <div>
              <h4>Navigation</h4>
              <ul>
                <li><Link to="/">Hotel Directory</Link></li>
                <li><Link to="/hotels/new">Add New Hotel</Link></li>
              </ul>
            </div>
            <div>
              <h4>Features</h4>
              <ul>
                <li><span>Search &amp; Price Filters</span></li>
                <li><span>Interactive Geolocation Map</span></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
