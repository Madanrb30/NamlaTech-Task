import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import HotelForm from '../components/HotelForm';
import Layout from '../components/Layout';
import {
  clearCurrentHotel,
  clearFormError,
  createHotel,
  fetchHotelById,
  updateHotel,
} from '../store/hotelSlice';

export default function HotelFormPage({ mode = 'add' }) {
  const { id } = useParams();
  const isEdit = mode === 'edit';
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentHotel, loadingDetail, submitting, formError, error } = useSelector(
    (state) => state.hotels
  );

  useEffect(() => {
    dispatch(clearFormError());
    if (isEdit && id) {
      dispatch(fetchHotelById(id));
    }
    return () => {
      dispatch(clearCurrentHotel());
      dispatch(clearFormError());
    };
  }, [dispatch, isEdit, id]);

  const handleSubmit = async (formData) => {
    if (isEdit) {
      const result = await dispatch(updateHotel({ id, formData }));
      if (updateHotel.fulfilled.match(result)) {
        navigate(`/hotels/${id}`);
      }
    } else {
      const result = await dispatch(createHotel(formData));
      if (createHotel.fulfilled.match(result)) {
        navigate(`/hotels/${result.payload.id}`);
      }
    }
  };

  return (
    <Layout
      title={isEdit ? 'Edit Hotel' : 'Add New Hotel'}
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Hotels', to: '/' },
        { label: isEdit ? 'Edit Hotel' : 'Add Hotel' },
      ]}
    >
      <Helmet>
        <title>
          {isEdit
            ? `Edit ${currentHotel?.title || 'Hotel'} | Namlatech Hotels`
            : 'Add New Hotel | Namlatech Hotels'}
        </title>
        <meta
          name="description"
          content={
            isEdit
              ? 'Update hotel title, description, coordinates, price, and photo.'
              : 'Add a new hotel listing with photo upload, coordinates, and pricing.'
          }
        />
      </Helmet>

      <div className="form-page-container">
        {isEdit && loadingDetail ? (
          <div className="loading-state card-panel">
            <div className="spinner" aria-hidden="true" />
            <p>Loading hotel details for editing...</p>
          </div>
        ) : isEdit && error && !currentHotel ? (
          <div className="empty-state card-panel">
            <h2>{error}</h2>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
              Back to Hotels
            </button>
          </div>
        ) : (
          <HotelForm
            mode={mode}
            initialValues={isEdit ? currentHotel : null}
            onSubmit={handleSubmit}
            onCancel={() => navigate(isEdit && id ? `/hotels/${id}` : '/')}
            submitting={submitting}
            serverError={formError}
          />
        )}
      </div>
    </Layout>
  );
}
