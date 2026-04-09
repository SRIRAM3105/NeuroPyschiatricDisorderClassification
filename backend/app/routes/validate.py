from fastapi import APIRouter, UploadFile, Form
import tempfile
import os

from app.services.mri_validator import validate_mri_file

router = APIRouter()

@router.post("/validate_mri")
async def validate_mri(
    file: UploadFile,
    modality: str = Form(...)
):
    # File extension check
    if not file.filename.endswith((".nii", ".nii.gz")):
        return {
            "valid": False,
            "message": (
                "Invalid file type. Only NIfTI (.nii / .nii.gz) MRI files are allowed."
            ),
        }

    # Save temporarily
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    # Validate MRI
    result = validate_mri_file(tmp_path, modality)

    # Cleanup
    os.remove(tmp_path)

    return result
