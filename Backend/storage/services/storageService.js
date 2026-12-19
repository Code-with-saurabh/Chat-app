const {
    PutObjectCommand,
    DeleteObjectCommand,
    GetObjectCommand,
    HeadObjectCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const ApiError = require("../../Utilities/ApiError");
const { getS3Client, storageConfig } = require("../config/storageClient");
const { isManagedKey, classifyReference, FILES_PREFIX } = require("../utils/storageHelpers");

const DEFAULT_CACHE_CONTROL = "public, max-age=31536000, immutable";
const SIGNED_URL_TTL_SECONDS = 300;

const isMissing = (error) =>
    ["NoSuchKey", "NotFound", "NoSuchKeyVersion"].includes(error?.name) || error?.$metadata?.httpStatusCode === 404;

// Never leak credentials or stack traces into API responses.
const toStorageError = (action, error) => {
    if (error instanceof ApiError) return error;
    console.error(`[storage] ${action} failed:`, error?.message || error);
    return new ApiError(502, `File ${action} failed`);
};

const getFileUrl = async (key, options = {}) => {
    if (!key || !isManagedKey(key)) return null;

    if (options.signed) {
        if (!storageConfig.configured) throw new ApiError(503, "Object storage is not configured");
        return getSignedUrl(
            getS3Client(),
            new GetObjectCommand({ Bucket: storageConfig.bucket, Key: key }),
            { expiresIn: options.expiresIn || SIGNED_URL_TTL_SECONDS }
        );
    }

    if (storageConfig.delivery === "cdn" && storageConfig.publicBase) {
        return `${storageConfig.publicBase}/${key}`;
    }

    return `${storageConfig.filesPrefix}${key}`;
};

const uploadFile = async (body, key, contentType, options = {}) => {
    if (!isManagedKey(key)) throw new ApiError(400, "Invalid file key");

    try {
        const response = await getS3Client().send(
            new PutObjectCommand({
                Bucket: storageConfig.bucket,
                Key: key,
                Body: body,
                ContentType: contentType || "application/octet-stream",
                CacheControl: options.cacheControl || DEFAULT_CACHE_CONTROL,
            })
        );

        return {
            key,
            contentType: contentType || "application/octet-stream",
            contentLength: Buffer.isBuffer(body) ? body.length : null,
            etag: response.ETag || null,
            url: await getFileUrl(key),
        };
    } catch (error) {
        throw toStorageError("upload", error);
    }
};

const deleteFile = async (key) => {
    if (!key || !isManagedKey(key)) return false;

    try {
        await getS3Client().send(new DeleteObjectCommand({ Bucket: storageConfig.bucket, Key: key }));
        return true;
    } catch (error) {
        if (isMissing(error)) return false;
        throw toStorageError("delete", error);
    }
};

const headFile = async (key) => {
    if (!isManagedKey(key)) return null;

    try {
        const response = await getS3Client().send(
            new HeadObjectCommand({ Bucket: storageConfig.bucket, Key: key })
        );

        return {
            key,
            contentType: response.ContentType || null,
            contentLength: response.ContentLength ?? null,
            etag: response.ETag || null,
            lastModified: response.LastModified || null,
        };
    } catch (error) {
        if (isMissing(error)) return null;
        throw toStorageError("read", error);
    }
};

// Streams the object instead of buffering it, and passes byte ranges through
// so large video/audio messages stay seekable.
const getFile = async (key, range) => {
    if (!isManagedKey(key)) return null;

    try {
        const response = await getS3Client().send(
            new GetObjectCommand({
                Bucket: storageConfig.bucket,
                Key: key,
                ...(range ? { Range: range } : {}),
            })
        );

        return {
            stream: response.Body,
            contentType: response.ContentType || "application/octet-stream",
            contentLength: response.ContentLength ?? null,
            contentRange: response.ContentRange || null,
            etag: response.ETag || null,
            cacheControl: response.CacheControl || DEFAULT_CACHE_CONTROL,
        };
    } catch (error) {
        if (isMissing(error)) return null;
        throw toStorageError("read", error);
    }
};

// Turns a value already stored in MongoDB back into an object key of this provider.
const resolveKey = (reference) => {
    const classified = classifyReference(reference, {
        filesPrefix: FILES_PREFIX,
        publicBase: storageConfig.publicBase,
    });

    if (classified?.type !== "storage" || !isManagedKey(classified.key)) return null;
    return classified.key;
};

const isStorageReference = (reference) => Boolean(resolveKey(reference));

module.exports = {
    uploadFile,
    deleteFile,
    getFileUrl,
    getFile,
    headFile,
    resolveKey,
    isStorageReference,
};
