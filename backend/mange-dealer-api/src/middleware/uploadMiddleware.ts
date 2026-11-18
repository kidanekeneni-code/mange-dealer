import multer from "multer";
import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";
import { ApiError } from "../utils/apiError";

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

const allowedVideoTypes = ["video/mp4", "video/webm", "video/quicktime"];

const storage: multer.StorageEngine = {
  _handleFile(_req, file, callback) {
    const isImage = allowedImageTypes.includes(file.mimetype);
    const maxSizeMb = isImage ? env.maxImageSizeMb : env.maxVideoSizeMb;

    const maxSizeBytes = maxSizeMb * 1024 * 1024;

    let size = 0;
    let tooLarge = false;
    let callbackCalled = false;

    const chunks: Buffer[] = [];

    file.stream.on("data", (chunk: Buffer) => {
      if (tooLarge) return;

      size += chunk.length;

      if (size > maxSizeBytes) {
        tooLarge = true;
        chunks.length = 0;
        callbackCalled = true;

        callback(new multer.MulterError("LIMIT_FILE_SIZE"));

        return;
      }

      chunks.push(chunk);
    });

    file.stream.on("error", (error: Error) => {
      if (!callbackCalled) {
        callbackCalled = true;
        callback(error);
      }
    });

    file.stream.on("end", () => {
      if (tooLarge || callbackCalled) return;

      callbackCalled = true;

      callback(null, {
        buffer: Buffer.concat(chunks),
        size,
      });
    });
  },

  _removeFile(_req, file, callback) {
    const uploadedFile = file as Express.Multer.File & {
      buffer: Buffer;
    };

    uploadedFile.buffer = Buffer.alloc(0);

    callback(null);
  },
};

const fileFilter: multer.Options["fileFilter"] = (
  _req: Request,
  file,
  callback,
) => {
  const isImage = allowedImageTypes.includes(file.mimetype);
  const isVideo = allowedVideoTypes.includes(file.mimetype);

  if (!isImage && !isVideo) {
    return callback(
      new ApiError(
        400,
        "Unsupported file type. Upload JPEG, PNG, WebP, MP4, WebM, or MOV files.",
      ),
    );
  }

  callback(null, true);
};

const multerUpload = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
  },
});

export const uploadListingMedia = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  multerUpload.single("file")(req, res, (error: unknown) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(
          new ApiError(
            400,
            "File exceeds the allowed size limit for its type.",
          ),
        );
      }

      if (error.code === "LIMIT_FILE_COUNT") {
        return next(new ApiError(400, "Upload one file per request."));
      }

      return next(
        new ApiError(400, "File upload failed. Check your uploaded file."),
      );
    }

    next(error);
  });
};
