
import { randomUUID } from "node:crypto";
import { badRequest, forbidden, notFound } from "../utils/http-error.js";

export class AvatarService {
  constructor({
    imageService,
    storage,
    usersService,
    config,
  }) {
    this.imageService = imageService;
    this.storage = storage;
    this.usersService = usersService;
    this.config = config;
  }

  async upload(userId, file) {
    if (!file?.buffer) {
      throw badRequest("An image file is required");
    }

    const processed = await this.imageService.process(file.buffer);
    const avatarId = randomUUID();

    const variants = {};

    for (const [size, buffer] of Object.entries(processed.variants)) {
      const key = `avatars/${userId}/${avatarId}-${size}.webp`;

      variants[size] = await this.storage.put(
        key,
        buffer,
        processed.contentType,
      );
    }

    const avatar = {
      id: avatarId,
      variants,
      updatedAt: new Date().toISOString(),
    };

    await this.usersService.setAvatar(userId, avatar);

    return avatar;
  }

  async remove(userId) {
    const user = await this.usersService.getById(userId);

    if (!user.avatar) {
      throw notFound("Avatar not found");
    }

    // Preserve the avatar before clearing it.
    const avatar = user.avatar;

    await this.usersService.setAvatar(userId, null);

    const keys = Object.values(avatar.variants ?? {})
      .map((variant) => variant.key)
      .filter(Boolean);

    await Promise.all(keys.map((key) => this.storage.delete(key)));

    return { message: "Avatar removed" };
  }

  async getUploadUrl(userId, contentType) {
    if (this.config.uploads.driver !== "s3") {
      throw badRequest("Direct uploads require S3 storage");
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
      throw badRequest("Unsupported image format");
    }

    const key = `incoming/${userId}/${randomUUID()}`;

    return this.storage.createPresignedUpload({
      key,
      contentType,
      expiresIn: 300,
    });
  }

  async completeUpload(userId, key) {
    if (!key.startsWith(`incoming/${userId}/`)) {
      throw forbidden("You cannot complete this upload");
    }

    const buffer = await this.storage.get(key);

    const avatar = await this.upload(userId, {
      buffer,
      mimetype: "application/octet-stream",
    });

    await this.storage.delete(key);

    return avatar;
  }
}
