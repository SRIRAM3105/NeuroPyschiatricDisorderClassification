from typing import List, Optional
from pydantic import BaseModel

class MRIValidationResponse(BaseModel):
    valid: bool
    modality: Optional[str] = None
    dimensions: Optional[List[int]] = None
    voxelSize: Optional[List[float]] = None
    message: str
