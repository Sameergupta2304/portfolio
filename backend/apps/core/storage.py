import os

import cloudinary
import cloudinary.uploader
import cloudinary.utils
from django.conf import settings
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible

IMAGE_EXTENSIONS = {
    "jpg",
    "jpeg",
    "png",
    "webp",
    "avif",
    "gif",
    "svg",
    "bmp",
    "tif",
    "tiff",
    "ico",
}


def _extension(name: str) -> str:
    return os.path.splitext(name or "")[1].lower().lstrip(".")


def _resource_type(name: str) -> str:
    return "image" if _extension(name) in IMAGE_EXTENSIONS else "raw"


@deconstructible
class CloudinaryMediaStorage(Storage):
    """Cloudinary-backed media storage used when CLOUDINARY_URL is configured.

    Images are stored as ``<public_id>.<format>`` and resolved back to a delivery
    URL on read. Non-image files (for example the owner's resume PDF) are stored
    as Cloudinary ``raw`` assets so they keep their extension and download
    correctly. Local development keeps using FileSystemStorage.
    """

    def __init__(self):
        cloudinary.config(url=settings.CLOUDINARY_URL, secure=True)

    def _save(self, name, content):
        extension = _extension(getattr(content, "name", "") or name)
        resource_type = "image" if extension in IMAGE_EXTENSIONS else "raw"
        result = cloudinary.uploader.upload(
            content,
            folder="portfolio",
            use_filename=True,
            unique_filename=True,
            overwrite=False,
            resource_type=resource_type,
        )
        public_id = result["public_id"]
        stored_extension = result.get("format") or extension
        if stored_extension and not public_id.lower().endswith(
            f".{stored_extension.lower()}"
        ):
            return f"{public_id}.{stored_extension}"
        return public_id

    def _public_id(self, name):
        if _resource_type(name) == "image":
            return os.path.splitext(name)[0]
        return name

    def url(self, name):
        if not name:
            return ""
        resource_type = _resource_type(name)
        url, _ = cloudinary.utils.cloudinary_url(
            self._public_id(name),
            resource_type=resource_type,
            secure=True,
        )
        return url

    def exists(self, name):
        return False

    def delete(self, name):
        try:
            resource_type = _resource_type(name)
            cloudinary.uploader.destroy(
                self._public_id(name), resource_type=resource_type
            )
        except Exception:  # pragma: no cover - network failures shouldn't break deletes
            pass

    def size(self, name):
        return 0

    def get_available_name(self, name, max_length=None):
        return name
