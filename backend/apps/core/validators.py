import os

from django.conf import settings
from django.core.exceptions import ValidationError

ALLOWED_IMAGE_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "avif", "gif"}
ALLOWED_IMAGE_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
}


def validate_image_upload(file):
    """Validate uploaded images by extension, content type and size."""
    extension = os.path.splitext(getattr(file, "name", ""))[1].lower().lstrip(".")
    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            f"Unsupported image type '.{extension or 'unknown'}'. "
            "Use JPG, PNG, WebP, AVIF or GIF."
        )
    content_type = getattr(file, "content_type", None)
    if content_type and content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise ValidationError("Unsupported image content type.")
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if getattr(file, "size", 0) > max_bytes:
        raise ValidationError(
            f"Image is larger than {settings.MAX_UPLOAD_SIZE_MB} MB."
        )
    return file
