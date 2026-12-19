require("dotenv").config();

const { S3Client } = require("@aws-sdk/client-s3");
const ApiError = require("../../Utilities/ApiError");
const { FILES_PREFIX } = require("../utils/storageHelpers");

const PROVIDER_PREFIX = {
    dbbyte: "DBBYTE",
    s3: "AWS",
    r2: "R2",
    b2: "B2",
};

const provider = String(process.env.STORAGE_PROVIDER || "").trim().toLowerCase();
const prefix = PROVIDER_PREFIX[provider] || "STORAGE";

const read = (name) => {
    const scoped = process.env[`${prefix}_${name}`];
    if (scoped !== undefined && scoped !== "") return scoped.trim();

    const generic = process.env[`STORAGE_${name}`];
    return generic === undefined ? "" : generic.trim();
};

const endpoint = read("ENDPOINT");
const region = read("REGION") || "us-east-1";
const bucket = read("BUCKET");
const accessKeyId = read("ACCESS_KEY_ID");
const secretAccessKey = read("SECRET_ACCESS_KEY");
const publicBase = read("CDN_BASE").replace(/\/+$/, "");

const hasCredentials = Boolean(accessKeyId && secretAccessKey);

// "s3" can lean on the AWS default credential chain (IAM role), every other
// S3 compatible provider needs an explicit endpoint and key pair.
const isStorageConfigured = () => {
    if (!provider || !bucket) return false;
    if (provider === "s3") return true;
    return Boolean(endpoint) && hasCredentials;
};

const delivery = (process.env.STORAGE_DELIVERY || (publicBase ? "cdn" : "proxy")).toLowerCase();

const storageConfig = {
    provider,
    endpoint,
    region,
    bucket,
    publicBase,
    filesPrefix: FILES_PREFIX,
    delivery,
    configured: isStorageConfigured(),
};

// Failing loudly at boot is better than silently uploading to disk and
// wondering later why nothing reaches the bucket. Never logs credentials.
if (provider && !storageConfig.configured) {
    console.warn(
        `[storage] STORAGE_PROVIDER="${provider}" is incomplete, falling back to local uploads. ` +
            `Check ${prefix}_BUCKET${provider === "s3" ? "" : `, ${prefix}_ENDPOINT and ${prefix}_ACCESS_KEY_ID/${prefix}_SECRET_ACCESS_KEY`}.`
    );
}

if (storageConfig.configured && delivery === "cdn" && !publicBase) {
    console.warn(`[storage] STORAGE_DELIVERY=cdn but ${prefix}_CDN_BASE is empty, serving through the local delivery route instead.`);
}

let client = null;

const getS3Client = () => {
    if (!isStorageConfigured()) throw new ApiError(503, "Object storage is not configured");

    if (!client) {
        client = new S3Client({
            ...(endpoint ? { endpoint } : {}),
            region,
            forcePathStyle: Boolean(endpoint),
            ...(hasCredentials ? { credentials: { accessKeyId, secretAccessKey } } : {}),
        });
    }

    return client;
};

module.exports = { getS3Client, storageConfig, isStorageConfigured };
