import multer from "multer";
import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/apiError";

export const CHAT_MAX_IMAGE_MB = 5;
export const CHAT_MAX_VIDEO_MB = 15;
export const CHAT_MAX_VOICE_MB = 5;

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_MIME = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);
const ALLOWED_AUDIO_MIME = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/aac",
  "audio/x-m4a",
]);

export function normalizeBaseMime(mime: string): string {
  return (mime || "").split(";")[0].trim().toLowerCase();
}

export function classifyChatMime(
  rawMime: string,
): "image" | "video" | "voice" | null {
  const base = normalizeBaseMime(rawMime);
  if (ALLOWED_IMAGE_MIME.has(base)) return "image";
  if (ALLOWED_VIDEO_MIME.has(base)) return "video";
  if (ALLOWED_AUDIO_MIME.has(base)) return "voice";
  return null;
}

const storage: multer.StorageEngine = {
  _handleFile(_req, file, callback) {
    const kind = classifyChatMime(file.mimetype);
    const maxMb =
      kind === "video"
        ? CHAT_MAX_VIDEO_MB
        : kind === "voice"
          ? CHAT_MAX_VOICE_MB
          : CHAT_MAX_IMAGE_MB;
    const maxBytes = maxMb * 1024 * 1024;

    let size = 0;
    let tooLarge = false;
    let callbackCalled = false;
    const chunks: Buffer[] = [];

    file.stream.on("data", (chunk: Buffer) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > maxBytes) {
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
    const uploadedFile = file as Express.Multer.File & { buffer?: Buffer };
    uploadedFile.buffer = Buffer.alloc(0);
    callback(null);
  },
};

const fileFilter: multer.Options["fileFilter"] = (
  _req: Request,
  file,
  callback,
) => {
  if (!classifyChatMime(file.mimetype)) {
    return callback(
      new ApiError(
        400,
        "Unsupported chat media type. Send JPEG/PNG/WebP images, MP4/WebM/MOV videos, or WebM/OGG/MP4/MP3/WAV voice recordings.",
      ),
    );
  }
  callback(null, true);
};

const multerChatUpload = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
  },
});

export const uploadChatMediaMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  multerChatUpload.single("file")(req, res, (error: unknown) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(
          new ApiError(
            400,
            "File is too large (max 5 MB for images/voice, 15 MB for short videos).",
          ),
        );
      }
      if (error.code === "LIMIT_FILE_COUNT") {
        return next(new ApiError(400, "Upload one file per message."));
      }
      return next(
        new ApiError(400, "Media upload failed. Please check the file."),
      );
    }

    next(error);
  });
};
