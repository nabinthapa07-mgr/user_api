import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { badRequest, notFound } from "../utils/http-error.js";

const SAFE_KEY = /^[\w-]+(\/[\w.-]+)*$/;

export class S3Storage {
  constructor({
    bucket,
    region,
    endpoint,
    publicUrl,
    accessKeyId,
    secretAccessKey,
  }) {
    this.bucket = bucket;
    this.publicUrl = publicUrl?.replace(/\/$/, "");

    this.client = new S3Client({
      region,
      ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
      ...(accessKeyId && secretAccessKey
        ? {
            credentials: {
              accessKeyId,
              secretAccessKey,
            },
          }
        : {}),
    });
  }

  validateKey(key) {
    if (
      typeof key !== "string" ||
      !SAFE_KEY.test(key) ||
      key.includes("..")
    ) {
      throw badRequest("Invalid storage key");
    }
  }

  async put(key, buffer, contentType) {
    this.validateKey(key);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }),
    );

    return {
      key,
      url: this.urlFor(key),
      contentType,
    };
  }

  async get(key) {
    this.validateKey(key);

    try {
      const result = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      return Buffer.from(await result.Body.transformToByteArray());
    } catch (error) {
      if (
        error.name === "NoSuchKey" ||
        error.$metadata?.httpStatusCode === 404
      ) {
        throw notFound("File not found");
      }

      throw error;
    }
  }

  async delete(key) {
    this.validateKey(key);

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }

  urlFor(key) {
    this.validateKey(key);

    if (this.publicUrl) {
      return `${this.publicUrl}/${key
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;
    }

    return `https://${this.bucket}.s3.amazonaws.com/${key
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`;
  }

  async createPresignedUpload({
    key,
    contentType,
    expiresIn = 300,
  }) {
    this.validateKey(key);

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(this.client, command, {
      expiresIn,
    });

    return {
      url,
      method: "PUT",
      headers: {
        "Content-Type": contentType,
      },
      key,
      expiresIn,
    };
  }
}