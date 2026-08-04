import os
import uuid
import shutil

from fastapi import UploadFile, HTTPException


class StorageService:
    """
    Handles all file storage operations.
    """

    ALLOWED_IMAGE_TYPES = [
        "image/jpeg",
        "image/png",
        "image/jpg"
    ]

    MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB

    @staticmethod
    def generate_filename(filename: str) -> str:
        """
        Generate unique filename.
        """

        extension = filename.split(".")[-1]

        return f"{uuid.uuid4()}.{extension}"

    @staticmethod
    async def validate_image(file: UploadFile):

        if file.content_type not in StorageService.ALLOWED_IMAGE_TYPES:

            raise HTTPException(
                status_code=400,
                detail="Only JPG, JPEG and PNG images are allowed."
            )

        contents = await file.read()

        if len(contents) > StorageService.MAX_IMAGE_SIZE:

            raise HTTPException(
                status_code=400,
                detail="Image size should not exceed 5 MB."
            )

        await file.seek(0)

    @staticmethod
    async def save_image(
        file: UploadFile,
        folder: str
    ) -> str:

        await StorageService.validate_image(file)

        filename = StorageService.generate_filename(file.filename)

        save_path = os.path.join(
            "uploads",
            folder,
            filename
        )

        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(
                file.file,
                buffer
            )

        return save_path.replace("\\", "/")

    @staticmethod
    def delete_file(file_path: str):

        if os.path.exists(file_path):

            os.remove(file_path)