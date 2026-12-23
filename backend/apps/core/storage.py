import os

import cloudinary
import cloudinary.uploader
from django.conf import settings
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


@deconstructible
class CloudinaryMediaStorage(Storage):
    """Minimal Cloudinary storage used when CLOUDINARY_URL is configured.

    ImageField names are stored as ``<public_id>.<format>`` and resolved back to
    a delivery URL on read. Local development keeps using FileSystemStorage.
    """

    def __init__(self):
        cloudinary.config(url=settings.CLOUDINARY_URL, secure=True)

    def _save(self, name, content):
        result = cloudinary.uploader.upload(
            content,
            folder="portfolio",
            use_filename=True,
            unique_filename=True,
            overwrite=False,
            resource_type="image",
        )
        return f"{result['public_id']}.{result['format']}"

    def _public_id(self, name):
        return os.path.splitext(name)[0]

    def url(self, name):
        if not name:
            return ""
        return cloudinary.CloudinaryImage(self._public_id(name)).build_url(
            secure=True, resource_type="image"
        )

    def exists(self, name):
        return False

    def delete(self, name):
        try:
            cloudinary.uploader.destroy(self._public_id(name), resource_type="image")
        except Exception:  # pragma: no cover - network failures shouldn't break deletes
            pass

    def size(self, name):
        return 0

    def get_available_name(self, name, max_length=None):
        return name
