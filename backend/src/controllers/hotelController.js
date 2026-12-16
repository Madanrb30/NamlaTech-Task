const fs = require('fs');
const path = require('path');
const { uploadsDir } = require('../middleware/upload');
const { validateHotelInput } = require('../utils/validation');
const {
  insertHotel,
  findHotelById,
  findHotels,
  updateHotelById,
  deleteHotelById,
} = require('../models/hotelQueries');

function removeUploadedFile(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return;
  const filename = path.basename(imagePath);
  if (!filename) return;
  const fullPath = path.join(uploadsDir, filename);
  if (fullPath.startsWith(uploadsDir) && fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) console.error('Failed to remove file:', fullPath, err.message);
    });
  }
}

async function createHotel(req, res, next) {
  try {
    const { isValid, errors, values } = validateHotelInput(req.body, {
      requireImage: true,
      hasFile: Boolean(req.file),
    });

    if (!isValid) {
      if (req.file) {
        removeUploadedFile(`/uploads/${req.file.filename}`);
      }
      return res.status(400).json({
        message: 'Validation failed',
        errors,
      });
    }

    const imagePath = `/uploads/${req.file.filename}`;
    const hotel = await insertHotel({
      ...values,
      imagePath,
    });

    return res.status(201).json({
      message: 'Hotel created successfully',
      hotel,
    });
  } catch (err) {
    if (req.file) {
      removeUploadedFile(`/uploads/${req.file.filename}`);
    }
    return next(err);
  }
}

async function getHotels(req, res, next) {
  try {
    const title = typeof req.query.title === 'string'
      ? req.query.title
      : typeof req.query.search === 'string'
        ? req.query.search
        : '';

    const minPrice = req.query.minPrice !== undefined && req.query.minPrice !== ''
      ? Number(req.query.minPrice)
      : null;
    const maxPrice = req.query.maxPrice !== undefined && req.query.maxPrice !== ''
      ? Number(req.query.maxPrice)
      : null;

    if (minPrice !== null && Number.isNaN(minPrice)) {
      return res.status(400).json({ message: 'minPrice must be a valid number' });
    }
    if (maxPrice !== null && Number.isNaN(maxPrice)) {
      return res.status(400).json({ message: 'maxPrice must be a valid number' });
    }

    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const parsedOffset = Number.parseInt(req.query.offset, 10);

    const limit = Number.isNaN(parsedLimit) ? 5 : Math.min(Math.max(parsedLimit, 1), 100);
    const offset = Number.isNaN(parsedOffset) ? 0 : Math.max(parsedOffset, 0);
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';

    const result = await findHotels({
      title,
      minPrice,
      maxPrice,
      limit,
      offset,
      sort,
    });

    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getHotelById(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const hotel = await findHotelById(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    return res.status(200).json({ hotel });
  } catch (err) {
    return next(err);
  }
}

async function updateHotel(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id) || id <= 0) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const existing = await findHotelById(id);
    if (!existing) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const { isValid, errors, values } = validateHotelInput(req.body, {
      requireImage: false,
      hasFile: Boolean(req.file) || Boolean(existing.image_path),
    });

    if (!isValid) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        message: 'Validation failed',
        errors,
      });
    }

    const nextImagePath = req.file ? `/uploads/${req.file.filename}` : existing.image_path;
    const updated = await updateHotelById(id, {
      ...values,
      imagePath: nextImagePath,
    });

    if (req.file && existing.image_path && existing.image_path !== nextImagePath) {
      removeUploadedFile(existing.image_path);
    }

    return res.status(200).json({
      message: 'Hotel updated successfully',
      hotel: updated,
    });
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(err);
  }
}

async function deleteHotel(req, res, next) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid hotel ID' });
    }

    const deleted = await deleteHotelById(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Hotel not found' });
    }

    const shouldDeleteImage = req.query.deleteImage !== 'false';
    if (shouldDeleteImage && deleted.image_path) {
      removeUploadedFile(deleted.image_path);
    }

    return res.status(200).json({
      message: 'Hotel deleted successfully',
      id: deleted.id,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createHotel,
  getHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
};
