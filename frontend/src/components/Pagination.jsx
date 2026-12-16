export default function Pagination({ total, limit, offset, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.floor(offset / limit) + 1;

  if (total <= 0) return null;

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) pages.push('...');
    for (let p = start; p <= end; p += 1) pages.push(p);
    if (end < totalPages - 1) pages.push('...');
    pages.push(totalPages);

    return pages;
  };

  const handleGoToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange((page - 1) * limit);
  };

  const startItem = offset + 1;
  const endItem = Math.min(offset + limit, total);

  return (
    <div className="pagination-wrapper">
      <span className="pagination-summary">
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of <strong>{total}</strong> hotels
      </span>

      <nav className="pagination-nav" aria-label="Hotel pagination">
        <button
          type="button"
          className="page-btn"
          onClick={() => handleGoToPage(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
        >
          &laquo;
        </button>

        {getPageNumbers().map((item, index) =>
          item === '...' ? (
            <span key={`ellipsis-${index}`} className="page-ellipsis">
              &hellip;
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`page-btn ${item === currentPage ? 'active' : ''}`}
              onClick={() => handleGoToPage(item)}
              aria-current={item === currentPage ? 'page' : undefined}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className="page-btn"
          onClick={() => handleGoToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
        >
          &raquo;
        </button>
      </nav>
    </div>
  );
}
