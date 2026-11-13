const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v2: cloudinary } = require('cloudinary');
const ApiError = require('../utils/apiError');
const env = require('../config/env');

const uploadDir = path.join(__dirname, '../uploads');
const hasCloudinaryConfig = Boolean(
  env.CLOUDINARY_URL ||
  (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET)
);

if (hasCloudinaryConfig) {
  if (env.CLOUDINARY_URL) {
    const cloudinaryUrl = new URL(env.CLOUDINARY_URL);
    cloudinary.config({
      cloud_name: cloudinaryUrl.hostname,
      api_key: decodeURIComponent(cloudinaryUrl.username),
      api_secret: decodeURIComponent(cloudinaryUrl.password),
      secure: true,
    });
  } else {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }
} else if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const localStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
    }[file.mimetype.toLowerCase()];
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `complaint-${uniqueSuffix}${ext}`);
  },
});

const storage = hasCloudinaryConfig ? multer.memoryStorage() : localStorage;

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/jpg',
  ];

  if (allowedMimeTypes.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        `Invalid file type: ${file.mimetype}. Only JPG, PNG, WEBP, and GIF images are allowed.`
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_FILE_SIZE,
    files: 1,
  },
});

const imageHeaderMatchesMimeType = (mimetype, header) => (
  (mimetype.startsWith('image/jpeg') && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) ||
  (mimetype === 'image/png' && header.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
  (mimetype === 'image/gif' && header.subarray(0, 3).toString() === 'GIF') ||
  (mimetype === 'image/webp' && header.subarray(0, 4).toString() === 'RIFF' && header.subarray(8, 12).toString() === 'WEBP')
);

const uploadBufferToCloudinary = (buffer) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream(
    {
      folder: 'campuspulse/complaints',
      resource_type: 'image',
    },
    (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    }
  );
  stream.end(buffer);
});

const validateUploadedImage = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const buffer = req.file.buffer || fs.readFileSync(req.file.path);
    const header = buffer.subarray(0, 12);
    if (!imageHeaderMatchesMimeType(req.file.mimetype.toLowerCase(), header)) {
      if (req.file.path) fs.rmSync(req.file.path, { force: true });
      return next(ApiError.badRequest('Uploaded file content does not match its image type'));
    }

    if (hasCloudinaryConfig) {
      const result = await uploadBufferToCloudinary(buffer);
      req.file.path = result.secure_url;
      req.file.filename = result.public_id;
      req.file.cloudinaryUrl = result.secure_url;
      req.file.cloudinaryPublicId = result.public_id;
    }

    return next();
  } catch (error) {
    if (req.file.path) fs.rmSync(req.file.path, { force: true });
    return next(ApiError.internal('Unable to store uploaded image'));
  }
};

const extractCloudinaryPublicId = (imageUrl) => {
  try {
    const pathname = new URL(imageUrl).pathname;
    const uploadIndex = pathname.indexOf('/upload/');
    if (uploadIndex === -1) return null;
    const segments = pathname.slice(uploadIndex + 8).split('/').filter(Boolean);
    if (segments[0]?.startsWith('v') && /^v\d+$/.test(segments[0])) segments.shift();
    const publicId = segments.join('/');
    return publicId.replace(/\.[^.]+$/, '');
  } catch (error) {
    return null;
  }
};

const removeUploadedImage = async (imageUrl, publicId) => {
  if (!imageUrl) return;

  if (imageUrl.startsWith('https://res.cloudinary.com/')) {
    if (!hasCloudinaryConfig) return;
    const cloudinaryPublicId = publicId || extractCloudinaryPublicId(imageUrl);
    if (cloudinaryPublicId) {
      await cloudinary.uploader.destroy(cloudinaryPublicId, { resource_type: 'image' });
    }
    return;
  }

  if (imageUrl.startsWith('/uploads/')) {
    fs.rmSync(path.join(__dirname, '..', imageUrl), { force: true });
  }
};

module.exports = upload;
module.exports.validateUploadedImage = validateUploadedImage;
module.exports.removeUploadedImage = removeUploadedImage;
