import nibabel as nib
import numpy as np
from fastapi import UploadFile

async def validate_nifti(file: UploadFile, modality: str):
    # Read file bytes
    data = await file.read()

    try:
        img = nib.Nifti1Image.from_bytes(data)
    except Exception:
        return {
            "valid": False,
            "message": "Invalid NIfTI header or corrupted file"
        }

    shape = img.shape
    affine = img.affine
    voxel_size = img.header.get_zooms()

    # Dimensionality checks
    if modality == "sMRI" and len(shape) != 3:
        return {
            "valid": False,
            "message": "Structural MRI must be a 3D volume"
        }

    if modality == "fMRI" and len(shape) != 4:
        return {
            "valid": False,
            "message": "Functional MRI must be a 4D volume (time series)"
        }

    # Intensity sanity check
    data_np = img.get_fdata()
    if np.std(data_np) < 1e-3:
        return {
            "valid": False,
            "message": "File does not appear to contain valid MRI signal"
        }

    return {
        "valid": True,
        "modality": modality,
        "dimensions": list(shape),
        "voxelSize": list(voxel_size[:3]),
        "message": "Valid MRI scan detected. Ready for processing."
    }
