export class AvatarController {
  constructor(avatarService) {
    this.avatars = avatarService;
  }

  upload = async (req, res) => {
    const avatar = await this.avatars.upload(req.user.id, req.file);

    res.status(200).json({
      data: { avatar },
    });
  };

  remove = async (req, res) => {
    const result = await this.avatars.remove(req.user.id);

    res.status(200).json({
      data: result,
    });
  };

  createUploadUrl = async (req, res) => {
    const result = await this.avatars.getUploadUrl(
      req.user.id,
      req.body.contentType,
    );

    res.status(200).json({
      data: result,
    });
  };

  completeUpload = async (req, res) => {
    const avatar = await this.avatars.completeUpload(
      req.user.id,
      req.body.key,
    );

    res.status(200).json({
      data: { avatar },
    });
  };
}