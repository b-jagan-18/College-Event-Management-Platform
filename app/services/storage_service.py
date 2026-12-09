import os
import shutil
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status


class StorageService:
    """
    Handles all file storage operations.
    """

    UPLOAD_ROOT = "uploads"

    ALLOWED_IMAGE_TYPES = {
        "image/jpeg",
        "image/jpg",
        "image/png"
    }

    ALLOWED_EXTENSIONS = {
        ".jpg",
        ".jpeg",
        ".png"
    }

    MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB

    # =====================================================
    # Generate Unique Filename
    # =====================================================

    @staticmethod
    def generate_filename(filename: str) -> str:

        extension = Path(filename).suffix.lower()

        return f"{uuid.uuid4().hex}{extension}"

    # =====================================================
    # Validate Image
    # =====================================================

    @staticmethod
    async def validate_image(file: UploadFile):

        if file.filename is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid filename."
            )

        extension = Path(file.filename).suffix.lower()

        if extension not in StorageService.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only JPG, JPEG and PNG images are allowed."
            )

        if file.content_type not in StorageService.ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid image content type."
            )

        contents = await file.read()

        if len(contents) > StorageService.MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Image size should not exceed 5 MB."
            )

        await file.seek(0)

    # =====================================================
    # Save Image
    # =====================================================

    @staticmethod
    async def save_image(
        file: UploadFile,
        folder: str
    ) -> str:

        await StorageService.validate_image(file)

        upload_folder = os.path.join(
            StorageService.UPLOAD_ROOT,
            folder
        )

        os.makedirs(
            upload_folder,
            exist_ok=True
        )

        filename = StorageService.generate_filename(
            file.filename
        )

        save_path = os.path.join(
            upload_folder,
            filename
        )

        try:

            with open(save_path, "wb") as buffer:
                shutil.copyfileobj(
                    file.file,
                    buffer
                )

        except Exception:

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save uploaded file."
            )

        return save_path.replace("\\", "/")

    # =====================================================
    # Delete File
    # =====================================================

    @staticmethod
    def delete_file(file_path: str):

        if not file_path:
            return

        try:

            absolute_path = os.path.abspath(file_path)
            upload_root = os.path.abspath(
                StorageService.UPLOAD_ROOT
            )

            # Prevent deleting files outside uploads/
            if not absolute_path.startswith(upload_root):
                return

            if os.path.isfile(absolute_path):
                os.remove(absolute_path)

        except Exception:
            # Ignore deletion errors
            pass